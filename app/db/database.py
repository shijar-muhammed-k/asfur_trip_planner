import os
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

PG_URI = os.getenv("DATABASE_URL")
engine = create_engine(PG_URI, pool_pre_ping=True)
SessionFactory = sessionmaker(bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    with SessionFactory() as db:
        yield db