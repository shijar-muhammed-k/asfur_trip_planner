import json
from typing_extensions import Annotated

from fastapi import APIRouter, Depends, Form, status, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from redis_fastapi import AsyncRedisDep
from fastapi.encoders import jsonable_encoder

from core.identity import get_current_user
from schemas.user import UserSchema
from db.database import get_db
from models.packages import Package
from models.destinations import Destination
from schemas.packages import PackageGetSchema, PackagePostSchema, PackageEditSchema
from common.uploads import save_image

router = APIRouter()

@router.get("/")
async def read_packages(redis: AsyncRedisDep, db: Session = Depends(get_db)):
    packages_cached = await redis.get("packages")
    if packages_cached:
        print("Returning packages from cache")
        return json.loads(packages_cached)
    query = select(Package).options(joinedload(Package.destination).joinedload(Destination.country))
    packages = db.scalars(query).all()
    
    response = [
        PackageGetSchema.model_validate(package, from_attributes=True)
        for package in packages
    ]

    return response


@router.get("/my-packages")
async def read_packages(
    redis: AsyncRedisDep,
    db: Session = Depends(get_db),
    user: Depends = Depends(get_current_user)
):
    packages_cached = await redis.get(f"packages{user.id}")
    if packages_cached:
        print("Returning packages from cache")
        return json.loads(packages_cached)
    
    query = select(Package).options(joinedload(Package.destination).joinedload(Destination.country)).where(Package.user_id==user.id)
    packages = db.scalars(query).all()

    await redis.set(f"packages{user.id}", json.dumps(jsonable_encoder(packages)))
    
    response = [
        PackageGetSchema.model_validate(package, from_attributes=True)
        for package in packages
    ]

    return response


@router.post("/")
async def create_package(
    data: Annotated[PackagePostSchema, Form(media_type="application/json")],
    redis: AsyncRedisDep,
    db: Session = Depends(get_db),
    user: UserSchema = Depends(get_current_user)
):
    images = [save_image(image) for image in data.images]

    package = Package(
        **data.model_dump(exclude={"images"}),
        images=images,
        user_id = user.id
    )

    db.add(package)
    db.commit()

    if await redis.exists("packages"):
        await redis.delete("packages")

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
    query = select(Package).where(Package.id == package_id and Package.user_id == user.id)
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

    await redis.delete(f"packages{user.id}")

    return response