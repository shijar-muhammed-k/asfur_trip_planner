from sqlalchemy import Integer, String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID

from db.database import Base


class Package(Base):
    __tablename__ = "packages"

    id: Mapped[Integer] = mapped_column(Integer, primary_key=True)
    name: Mapped[String] = mapped_column(String(255), nullable=False)
    description: Mapped[Text] = mapped_column(Text, nullable=False)
    images: Mapped[ARRAY] = mapped_column(ARRAY(String), nullable=False, default=list)
    user_id: Mapped[UUID] = mapped_column(UUID, ForeignKey("users.id"))
    destination_id: Mapped[UUID] = mapped_column(UUID, ForeignKey("destinations.id"), nullable=False, index=True)
    destination = relationship("Destination")
    provider = relationship("User")