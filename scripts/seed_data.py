
import os

from scripts.seed_packages import seed_packages
from scripts.seed_users import seed_users
from scripts.seed_countries import seed_countries
from scripts.seed_destination import seed_destinations

if __name__ == "__main__":
    if os.getenv("SEED_DATA", "false").lower() == "true":
        seed_countries()
        seed_users()
        seed_destinations()
        seed_packages()