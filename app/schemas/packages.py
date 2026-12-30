from pydantic import BaseModel, Json
from fastapi import UploadFile
from uuid import UUID

from schemas.departures import DepartureGetSchema, DeparturePostSchema

class DestinationSchema(BaseModel):
    id: UUID
    destination: str
    country_code: str


class PackageGetSchema(BaseModel):
    id: int
    name: str
    description: str
    images: list[str]
    destination_id: UUID
    destination: DestinationSchema
    departures: list[DepartureGetSchema]

class PackagePostSchema(BaseModel):
    name: str
    description: str
    images: list[UploadFile]
    destination_id: UUID
    departures: Json[list[DeparturePostSchema]]

class PackageEditSchema(BaseModel):
    name: str
    description: str
    destination_id: str
    

class PaginatedPackagesSchema(BaseModel):
    data: list[PackageGetSchema]
    total: int
    page: int
    per_page: int
    pages: int
