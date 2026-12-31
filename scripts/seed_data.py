
import os

from scripts.seed_packages import seed_packages, seed_departures, seed_itineraries
from scripts.seed_users import seed_users
from scripts.seed_countries import seed_countries
from scripts.seed_destination import seed_destinations
from scripts.seed_embeddings import seed_travel_embeddings

from datetime import datetime


if __name__ == "__main__":
    if os.getenv("SEED_DATA", "false").lower() == "true":
        print(f"Seed starting time: {datetime.now()}")
        seed_countries()
        seed_users()
        seed_destinations()
        seed_packages()
        seed_departures()
        seed_itineraries()
        print(f"Seed ending time: {datetime.now()}")
        
    if os.getenv("SEED_EMBEDDINGS", "false").lower() == "true":
        print(f"Embeddings starting time: {datetime.now()}")
        seed_travel_embeddings()
        print(f"Embeddings ending time: {datetime.now()}")
        