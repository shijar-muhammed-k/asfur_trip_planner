
import os

from scripts.seed_packages import seed_packages, seed_departures, seed_itineraries
from scripts.seed_users import seed_users
from scripts.seed_countries import seed_countries
from scripts.seed_destination import seed_destinations

from datetime import datetime


if __name__ == "__main__":
    print(os.getenv("SEED_DATA", "false").lower(), "Seed data status")
    print(f"Seed starting time: {datetime.now()}")
    if os.getenv("SEED_DATA", "false").lower() == "true":
        seed_countries()
        seed_users()
        seed_destinations()
        seed_packages()
        seed_departures()
        seed_itineraries()
        print(f"Seed ending time: {datetime.now()}")
        