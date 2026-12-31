import json
from typing_extensions import Annotated
from uuid import UUID
import math

from fastapi import APIRouter, Depends, Form, status, HTTPException
from sqlalchemy import select, func
from sqlalchemy.orm import Session, joinedload, selectinload
from redis_fastapi import AsyncRedisDep
from fastapi.encoders import jsonable_encoder

from core.identity import get_current_user
from schemas.user import UserSchema
from db.database import get_db
from models.packages import Package
from models.departures import Departure, Itinerary
from models.destinations import Destination
from schemas.packages import PackageGetSchema, PackagePostSchema, PackageEditSchema, PaginatedPackagesSchema
from common.uploads import save_image
from utils.package_details_validation import check_itinerary_days_consistency, check_dates_compatibility

router = APIRouter()

@router.get("/")
async def get_packages(
    redis: AsyncRedisDep,
    page: int = 1,
    limit: int = 24,
    search: str | None = None,
    destination_id: UUID | None = None,
    db: Session = Depends(get_db)
) -> PaginatedPackagesSchema:
    filters = []
    if search is not None:
        filters.append(Package.name.ilike(f"%{search}%"))
    if destination_id is not None:
        filters.append(Package.destination_id == destination_id)
        
    offset = (page - 1) * limit
    if search is None or destination_id is None:
        query = select(Package).options(
            joinedload(Package.destination)
            .joinedload(Destination.country),
            
            selectinload(Package.departures)
            .selectinload(Departure.itineraries)
        )
    else:
        query = select(Package).options(
            joinedload(Package.destination)
            .joinedload(Destination.country),
            
            selectinload(Package.departures)
            .selectinload(Departure.itineraries)
        ).where(*filters)

    cache_key = f"packages:{page}:{limit}"
    packages_cached = await redis.get(cache_key)
    
    if packages_cached:
        print("Returning packages from cache")
        return json.loads(packages_cached)
    
    count_query = select(func.count(Package.id)).where(*filters)
    total_count = db.scalar(count_query)

    query = query.order_by(Package.id.asc())

    packages = db.scalars(query.limit(limit).offset(offset)).all()
    
    data = [
        PackageGetSchema.model_validate(package, from_attributes=True)
        for package in packages
    ]
    
    response = PaginatedPackagesSchema(
        data = data,
        total = total_count,
        page = page,
        per_page = limit,
        pages = math.ceil(total_count/limit),
    )
    
    await redis.set(cache_key, json.dumps(jsonable_encoder(response)), ex=60)

    return response


@router.get("/my-packages")
async def get_user_packages(
    redis: AsyncRedisDep,
    page: int = 1,
    limit: int = 24,
    search: str | None = None,
    destination_id: UUID | None = None,
    db: Session = Depends(get_db),
    user: Depends = Depends(get_current_user)
) -> PaginatedPackagesSchema:
    filters = [Package.user_id == user.id]
    if search is not None:
        filters.append(Package.name.ilike(f"%{search}%"))
    if destination_id is not None:
        filters.append(Package.destination_id == destination_id)
        
    offset = (page - 1) * limit
    
    cache_key = f"packages:mine:{user.id}:{page}:{limit}"
    use_cache = search is None and destination_id is None
    
    if use_cache:
        packages_cached = await redis.get(cache_key)

        if packages_cached:
            print("Returning packages from cache")
            return PaginatedPackagesSchema.model_validate_json(
                packages_cached
            )

    query = select(Package).options(
        joinedload(Package.destination)
        .joinedload(Destination.country),
        
        selectinload(Package.departures)
        .selectinload(Departure.itineraries)
    ).where(*filters)
    
    count_query = select(func.count(Package.id)).where(*filters)
    total_count = db.scalar(count_query)

    query = query.order_by(Package.id.asc())

    packages = db.scalars(query.limit(limit).offset(offset)).all()

    data = [
        PackageGetSchema.model_validate(package, from_attributes=True)
        for package in packages
    ]
    
    response = PaginatedPackagesSchema(
        data= data,
        total= total_count,
        page= page,
        per_page= limit,
        pages= math.ceil(total_count/limit),
    )
    
    await redis.set(cache_key, json.dumps(jsonable_encoder(response)), ex=60)

    return response


@router.post("/")
async def create_package(
    data: Annotated[PackagePostSchema, Form(media_type="application/json")],
    redis: AsyncRedisDep,
    db: Session = Depends(get_db),
    user: UserSchema = Depends(get_current_user)
):
    departures_details = data.model_dump(exclude={"images"}).get("departures")
    
    for departure in departures_details:
        date_check = check_dates_compatibility(
            departure.get('start_date'),
            departure.get('end_date')
        )

        res = check_itinerary_days_consistency(
            departure.get('start_date'),
            departure.get('end_date'),
            departure.get('itineraries')
        )
        
        if res is not True:
            raise res
        if date_check is not True:
            raise date_check
  
    images = [save_image(image) for image in data.images]
    
    package = Package(
        **data.model_dump(exclude={"images", "departures"}),
        images=images,
        user_id = user.id,
        departures=[
        Departure(
            **departure.model_dump(exclude={"itineraries"}),
                itineraries=[
                    Itinerary(**itinerary.model_dump())
                    for itinerary in departure.itineraries
                ]
            )
            for departure in data.departures
        ]
    )

    db.add(package)
    db.commit()

    await clear_packages_cache(redis)

    response = PackageGetSchema.model_validate(package, from_attributes=True)
    return response


@router.get("/{package_id}")
def get_package_details(
    package_id,
    db: Depends = Depends(get_db)
):
    query = select(Package).where(Package.id == package_id)
    package = db.scalar(query)
    if package is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Package not found",
        )
    
    response = PackageGetSchema.model_validate(package, from_attributes=True)

    return response


@router.post("/{package_id}")
async def update_package_details(
    package_id,
    data: Annotated[PackageEditSchema, Form(media_type="application/json")],
    redis: AsyncRedisDep,
    db: Depends = Depends(get_db),
    user: Depends = Depends(get_current_user)
):
    query = select(Package).where(Package.id == package_id, Package.user_id == user.id)
    package = db.scalar(query)
    if package is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden",
        )
    
    update_data = data.model_dump(
        exclude_unset=True,
        include={"name", "description", "destination_id"}
    )

    for key, value in update_data.items():
        setattr(package, key, value)

    db.commit()
    db.refresh(package)

    response = PackageGetSchema.model_validate(
        package, from_attributes=True
    )

    await clear_packages_cache(redis)

    return response


async def clear_packages_cache(redis: AsyncRedisDep):
    keys = []

    async for key in redis.scan_iter(match="packages:*", count=100):
        keys.append(key)

        if len(keys) >= 100:
            await redis.unlink(*keys)
            keys.clear()

    if keys:
        await redis.unlink(*keys)