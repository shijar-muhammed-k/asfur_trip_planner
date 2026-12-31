from datetime import datetime
from uuid import UUID
from decimal import Decimal

from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy import ForeignKey

from db.database import Base
from models.users import User
from models.departures import Departure

class Booking(Base):
    __tablename__ = "bookings"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    departure_id: Mapped[int] = mapped_column(ForeignKey("departures.id"))
    passenger_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))
    total_passengers: Mapped[int]
    amount: Mapped[Decimal]
    payment_status: Mapped[str] = mapped_column(default="pending")
    payment_url: Mapped[str]
    payment_provider: Mapped[str]
    
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now())

    passenger: Mapped["User"] = relationship()
    departure: Mapped["Departure"] = relationship()