from db.database import Base
from sqlalchemy import String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, Mapped, mapped_column

class Destination(Base):
    __tablename__ = "destinations"

    id: Mapped[UUID] = mapped_column(UUID, primary_key=True, index=True)
    destination: Mapped[String] = mapped_column(String, nullable=False, unique=True)
    country_code: Mapped[String] = mapped_column(String, ForeignKey("countries.code"), nullable=False)

    country = relationship("Country")