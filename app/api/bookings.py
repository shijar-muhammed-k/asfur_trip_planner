from uuid import UUID
import math
import json
from fastapi import APIRouter, Depends, status, HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy import select, func
from datetime import datetime, timedelta
from redis_fastapi import AsyncRedisDep

from core.identity import get_current_user
from db.database import get_db
from schemas.bookings import (
    BookingRequestSchema,
    BookingResponseSchema,
    BookingPaginationSchema,
    BookingGetSchema,
)
from models.bookings import Booking
from models.departures import Departure

router = APIRouter()

@router.post("/book/{departure_id}/")
async def book_package(
    departure_id: int,
    data: BookingRequestSchema,
    redis: AsyncRedisDep,
    user: Depends = Depends(get_current_user),
    db: Depends = Depends(get_db)
) -> BookingResponseSchema:
    query = (
        select(Booking)
        .where(
            Booking.passenger_id == user.id,
            Booking.departure_id == departure_id,
            Booking.payment_status == "PENDING",
            Booking.created_at > (datetime.now() - timedelta(minutes=5))
        )
        .order_by(Booking.created_at.desc())
        .limit(1)
    )

    booking = db.scalar(query)
    if booking:
        retry_at = booking.created_at + timedelta(minutes=5)
        remaining = math.ceil(
            (retry_at - datetime.now()).total_seconds()
        )

        if remaining > 0:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Booking already initiated. Please try again in {remaining} seconds.",
                headers={"Retry-After": str(remaining)},
            )
    
    departure_query = (
        select(Departure)
        .where(Departure.id == departure_id)
        .with_for_update()
    )

    departure = db.scalar(departure_query)  
    
    if not departure:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Departure not found"
        )
    
    if departure.available_seat <= 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No seats available"
        )
        
    if departure.available_seat < data.total_passengers:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only {departure.available_seat} seats available"
        )
    
    total_amount = departure.price * data.total_passengers
    
    if (data.payment_provider == 'stripe'):
        payment_url = f"http://localhost:5173/payment/stripe/{total_amount}/{new_booking.id}"
    else:
        payment_url = f"http://localhost:5173/payment/razorpay/{total_amount}/{new_booking.id}"
        
    new_booking = Booking(
        departure_id=departure_id,
        passenger_id=user.id,
        total_passengers=data.total_passengers,
        amount=total_amount,
        payment_status="PENDING",
        payment_url=payment_url,
        payment_provider=data.payment_provider
    )
    
    departure.available_seat -= data.total_passengers

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
        
    await clear_my_bookings_cache(redis, user.id)
        
    return BookingResponseSchema(
        id=new_booking.id,
        payment_url=new_booking.payment_url,
        created_at=new_booking.created_at
    )
    

@router.post('/payment/success/')
async def payment_success(
    booking_id: int,
    redis: AsyncRedisDep,
    db: Depends = Depends(get_db)
):
    booking_query = select(Booking).where(Booking.id == booking_id)
    booking = db.execute(booking_query).scalar_one_or_none()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )
        
    booking.payment_status = "PAID"
    db.add(booking)
    db.commit()
    await clear_my_bookings_cache(redis, booking.passenger_id)
    return {
        "message": "Payment successful"
    }
    

@router.get('/my-bookings/')
async def get_my_bookings(
    redis: AsyncRedisDep,
    limit: int = 24,
    page: int = 1,
    user: Depends = Depends(get_current_user),
    db: Depends = Depends(get_db)
) -> BookingPaginationSchema:
    offset = (page - 1) * limit
    
    cache_key = f"my-bookings:{user.id}:{limit}:{offset}"
    cache_bookings = await redis.get(cache_key)
    if cache_bookings:
        return json.loads(cache_bookings)
    
    count_query = select(func.count(Booking.id)).where(Booking.passenger_id == user.id)
    total_count = db.scalar(count_query)
    
    query = (
        select(Booking).where(Booking.passenger_id == user.id)
        .limit(limit).offset(offset)
        .order_by(Booking.created_at.desc())
    )
    
    bookings = db.scalars(query).all()
    
    data = [
        BookingGetSchema.model_validate(booking, from_attributes=True)
        for booking in bookings
    ]
    
    response = BookingPaginationSchema(
        data = data,
        total = total_count,
        page = page,
        per_page = limit,
        pages = math.ceil(total_count/limit),
    )
    
    await redis.set(cache_key, json.dumps(jsonable_encoder(response)), ex=300)
    return response


async def clear_my_bookings_cache(redis: AsyncRedisDep, user_id: UUID = None):
    keys = []

    async for key in redis.scan_iter(match=f"my-bookings:{user_id}:*", count=100):
        keys.append(key)

        if len(keys) >= 100:
            await redis.unlink(*keys)
            keys.clear()

    if keys:
        await redis.unlink(*keys)