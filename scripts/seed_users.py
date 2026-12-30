import json

from pwdlib import PasswordHash
from sqlalchemy import select

from db.database import SessionFactory
from models.users import User

password_hash = PasswordHash.recommended()

def seed_users():
    with open("scripts/data/users_list.json", "r") as f:
        user_data_list = json.load(f)



    for user_data in user_data_list:
        with SessionFactory.begin() as db:
            existing_user = db.scalar(
                select(User).where(User.email == user_data["email"])
            )

            if existing_user:
                continue

            user_data["password"] = password_hash.hash(user_data["password"])
            new_user = User(
                name=user_data["name"],
                email=user_data["email"],
                password=user_data["password"],
                phone_number=user_data["phone_number"],
                role=user_data["role"],
                id=user_data["id"]
            )

            db.add(new_user)
            db.commit()

    print(f"{len(user_data_list)} users seeded successfully")