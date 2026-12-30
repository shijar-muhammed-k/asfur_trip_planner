from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from db.database import Base

class Country(Base):
    __tablename__ = "countries"

    id: Mapped[Integer] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    name: Mapped[String] = mapped_column(String, unique=True, index=True)
    code: Mapped[String] = mapped_column(String, unique=True, index=True)