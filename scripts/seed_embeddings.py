import json
from pathlib import Path
from collections import defaultdict

from sqlalchemy.dialects.postgresql import insert

from db.database import SessionFactory
from models.travel_embedding import TravelEmbedding

from agent.embeddings import embeddings
from agent.content_builder import build_package_content, build_itinerary_content


BATCH_SIZE = 100
DATA_DIR = Path(__file__).parent / "data"


def load_json(filename):
    with open(DATA_DIR / filename, encoding="utf-8") as file:
        return json.load(file)


def seed_travel_embeddings():

    packages = load_json("packages_list.json")
    departures = load_json("departures_list.json")
    itineraries = load_json("itineraries_list.json")

    # Map departure IDs to package IDs
    departure_map = {
        departure["id"]: departure["package_id"]
        for departure in departures
    }

    text_groups = defaultdict(list)

    # Prepare package embeddings
    for package in packages:

        content = build_package_content(
            package["name"],
            package["description"]
        )

        text_groups[content].append({
            "source_type": "package",
            "source_metadata": {
                "package_id": package["id"]
            }
        })

    # Prepare itinerary embeddings
    for itinerary in itineraries:

        departure_id = itinerary["departure_id"]
        package_id = departure_map[departure_id]

        content = build_itinerary_content(
            itinerary["description"]
        )

        text_groups[content].append({
            "source_type": "itinerary",
            "source_metadata": {
                "package_id": package_id,
                "departure_id": departure_id,
                "itinerary_id": itinerary["id"]
            }
        })

    unique_texts = list(text_groups.keys())
    total = len(unique_texts)

    print(f"Total packages: {len(packages)}")
    print(f"Total itineraries: {len(itineraries)}")
    print(f"Unique texts: {total}")

    # Generate embeddings in batches
    for i in range(0, total, BATCH_SIZE):

        batch = unique_texts[i:i + BATCH_SIZE]

        vectors = embeddings.embed_documents(batch)

        records = [
            {
                **metadata,
                "content": content,
                "embedding": vector
            }
            for content, vector in zip(batch, vectors)
            for metadata in text_groups[content]
        ]

        # Bulk insert embeddings
        with SessionFactory.begin() as db:

            stmt = insert(TravelEmbedding)
            stmt = stmt.on_conflict_do_nothing()

            db.execute(stmt, records)

        print(
            f"Embeddings: "
            f"{min(i + BATCH_SIZE, total)}/{total}",
            flush=True
        )

    print("Travel embeddings completed")