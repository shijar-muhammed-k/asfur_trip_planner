import json

from pwdlib import PasswordHash
from sqlalchemy import select

from db.database import SessionFactory
from models.destinations import Destination

password_hash = PasswordHash.recommended()

def seed_destinations():
    with open("scripts/data/destinations_list.json", "r") as f:
        destination_data_list = json.load(f)

    for destination_data in destination_data_list:
        with SessionFactory.begin() as db:
            existing_destination = db.scalar(
                select(Destination).where(Destination.destination == destination_data["destination"])
            )

            if existing_destination:
                continue

            new_destination = Destination(
                id=destination_data["id"],
                destination=destination_data["destination"],
                country_code=destination_data["country_code"]
            )

            db.add(new_destination)
            db.commit()

    print(f"{len(destination_data_list)} destinations seeded successfully")