from pydantic import BaseModel
from datetime import date


class ItineraryGetSchema(BaseModel):
    id: int
    day_sequence: int
    description: str

class DepartureGetSchema(BaseModel):
    id: int
    start_date: date
    end_date: date
    start_from: str
    end_from: str
    total_seat: int
    available_seat: int
    stay_place: str
    travel_mode_to: str
    travel_mode_from: str
    itineraries: list[ItineraryGetSchema]