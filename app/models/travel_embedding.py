from datetime import datetime

from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy import Text, String, func
from sqlalchemy.orm import Mapped, mapped_column
from pgvector.sqlalchemy import Vector

from db.database import Base


class TravelEmbedding(Base):
    __tablename__ = "travel_embeddings"

    id: Mapped[int] = mapped_column(primary_key=True)
    source_type: Mapped[str] = mapped_column(String(20))
    source_metadata: Mapped[dict] = mapped_column(JSONB)
    content: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list[float]] = mapped_column(Vector(1536))
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now())