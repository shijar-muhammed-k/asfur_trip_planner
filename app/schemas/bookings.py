from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime
from uuid import UUID

class BookingResponseSchema(BaseModel):
    id: int
    payment_url: str
    created_at: datetime
    
    
class BookingGetSchema(BaseModel):
    id: int
    passenger_id: UUID
    departure_id: int
    total_passengers: int
    amount: int
    payment_provider: Literal['stripe', 'razorpay']
    payment_status: Literal['PENDING', 'PAID', 'FAILED']
    created_at: datetime
    updated_at: datetime
    

class BookingRequestSchema(BaseModel):
    total_passengers: int = Field(gt=0)
    coupon_code: str | None = None
    payment_provider: Literal['stripe', 'razorpay']
    

class BookingPaginationSchema(BaseModel):
    data: list[BookingGetSchema]
    total: int
    page: int
    per_page: int
    pages: int