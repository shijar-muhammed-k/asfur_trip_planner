import json

from pwdlib import PasswordHash
from sqlalchemy import select

from db.database import SessionFactory
from models.packages import Package

password_hash = PasswordHash.recommended()

def seed_packages():
    with open("scripts/data/packages_list.json", "r") as f:
        package_data_list = json.load(f)

    for package_data in package_data_list:
        with SessionFactory.begin() as db:
            existing_package = db.scalar(
                select(Package).where(Package.name == package_data["name"])
            )

            if existing_package:
                continue

            new_package = Package(
                id=package_data["id"],
                name=package_data["name"],
                description=package_data["description"],
                images=package_data["images"],
                user_id=package_data["provider_id"],
                destination_id=package_data["destination_id"]
            )

            db.add(new_package)
            db.commit()

    print(f"{len(package_data_list)} packages seeded successfully")