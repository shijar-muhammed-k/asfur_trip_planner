from typing import TYPE_CHECKING
from uuid import UUID
from datetime import date

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db.database import Base

if TYPE_CHECKING:
    from models.packages import Package

class Departure(Base):
    __tablename__ = "departures"

    id: Mapped[int] = mapped_column(primary_key=True)
    price: Mapped[float]
    start_date: Mapped[date]
    end_date: Mapped[date]
    start_from: Mapped[str]
    end_from: Mapped[str]
    total_seat: Mapped[int]
    available_seat: Mapped[int]
    stay_place: Mapped[str]
    travel_mode_to: Mapped[str]
    travel_mode_from: Mapped[str]
    destination_id: Mapped[UUID] = mapped_column(ForeignKey("destinations.id"))
    package_id: Mapped[int] = mapped_column(ForeignKey("packages.id"))
    package: Mapped["Package"] = relationship(back_populates="departures")
    destination = relationship("Destination")
    itineraries: Mapped[list["Itinerary"]] = relationship(
        back_populates="departure",
        order_by="Itinerary.day_sequence",
        cascade="all, delete-orphan"
    )



class Itinerary(Base):
    __tablename__ = "itineraries"

    id: Mapped[int] = mapped_column(primary_key=True)
    day_sequence: Mapped[int]
    description: Mapped[str]
    departure_id: Mapped[int] = mapped_column(ForeignKey("departures.id"))

    departure: Mapped["Departure"] = relationship(back_populates="itineraries")