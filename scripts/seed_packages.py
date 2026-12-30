import json
from datetime import date
from uuid import UUID
from itertools import batched

from sqlalchemy.dialects.postgresql import insert

from db.database import SessionFactory
from models.packages import Package
from models.departures import Departure, Itinerary


def seed_packages():
    with open("scripts/data/packages_list.json", "r") as f:
        package_data_list = json.load(f)

    with SessionFactory.begin() as db:
        for batch in batched(package_data_list, 1000):
            packages = [
                {
                    "id": package["id"],
                    "name": package["name"],
                    "description": package["description"],
                    "images": package["images"],
                    "user_id": UUID(package["provider_id"]),
                    "destination_id": UUID(package["destination_id"]),
                }
                for package in batch
            ]

            query = (
                insert(Package)
                .values(packages)
                .on_conflict_do_nothing(index_elements=["id"])
            )

            db.execute(query)

    print("Packages seeded successfully")
    
    
def seed_departures():
    with open("scripts/data/departures_list.json", "r") as f:
        departures_list = json.load(f)

    with SessionFactory.begin() as db:
        for batch in batched(departures_list, 1000):
            departures = [
                {
                    "id": departure["id"],
                    "price": departure["price"],
                    "package_id": departure["package_id"],
                    "destination_id": UUID(departure["destination_id"]),
                    "start_date": date.fromisoformat(departure["start_date"]),
                    "end_date": date.fromisoformat(departure["end_date"]),
                    "start_from": departure["start_from"],
                    "end_from": departure["end_from"],
                    "total_seat": departure["total_seat"],
                    "available_seat": departure["available_seat"],
                    "stay_place": departure["stay_place"],
                    "travel_mode_to": departure["travel_mode_to"],
                    "travel_mode_from": departure["travel_mode_from"],
                }
                for departure in batch
            ]

            query = (
                insert(Departure)
                .values(departures)
                .on_conflict_do_nothing(index_elements=["id"])
            )

            db.execute(query)

    print("Departures seeded successfully")
    

def seed_itineraries():
    with open("scripts/data/itineraries_list.json", "r") as f:
        itineraries_list = json.load(f)

    with SessionFactory.begin() as db:
        for batch in batched(itineraries_list, 1000):
            itineraries = [
                {
                    "id": itinerary["id"],
                    "departure_id": itinerary["departure_id"],
                    "day_sequence": itinerary["day_sequence"],
                    "description": itinerary["description"],
                }
                for itinerary in batch
            ]

            query = (
                insert(Itinerary)
                .values(itineraries)
                .on_conflict_do_nothing(index_elements=["id"])
            )

            db.execute(query)

    print("Itineraries seeded successfully")