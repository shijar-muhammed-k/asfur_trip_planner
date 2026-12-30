from typing import TYPE_CHECKING

from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID

from db.database import Base

if TYPE_CHECKING:
    from models.departures import Departure


class Package(Base):
    __tablename__ = "packages"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    images: Mapped[ARRAY] = mapped_column(ARRAY(String), nullable=False, default=list)
    user_id: Mapped[UUID] = mapped_column(UUID, ForeignKey("users.id"))
    destination_id: Mapped[UUID] = mapped_column(UUID, ForeignKey("destinations.id"), nullable=False, index=True)
    destination = relationship("Destination")
    provider = relationship("User")
    departures: Mapped[list["Departure"]] = relationship(
        back_populates="package",
        order_by="Departure.start_date",
        cascade="all, delete-orphan"
    )