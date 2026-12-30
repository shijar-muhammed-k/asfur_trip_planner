import json

from sqlalchemy import select
from db.database import SessionFactory
from models.countries import Country

def seed_countries():
    with open("scripts/data/country_list.json", "r") as f:
        country_data_list = json.load(f)



    for country_data in country_data_list:
        with SessionFactory.begin() as db:
            existing_country = db.scalar(
                select(Country).where(Country.name == country_data["name"])
            )

            if existing_country:
                continue

            new_country = Country(
                name=country_data["name"],
                code=country_data["code"],
            )
            db.add(new_country)
            db.commit()

    print(f"{len(country_data_list)} countries seeded successfully")