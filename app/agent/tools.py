from datetime import date
from langchain_core.tools import tool
from sqlalchemy import select, func

from db.database import SessionFactory
from models.packages import Package
from models.departures import Departure, Itinerary
from models.destinations import Destination
from models.travel_embedding import TravelEmbedding
from agent.embeddings import embeddings


@tool
def search_packages(destination: str, country_code: str | None = None):
    """
    Search available travel packages by destination or country.

    Instructions:
    - If the user specifies a city, use destination.
    - If the user specifies a country, use country_code.
    - If both are specified, use both parameters.
    - Use ISO 3166-1 alpha-2 country codes.
    - Examples: AE, SA, US, GB.
    - Do not invent destination names or country codes.
    """

    print("search_packages",destination, country_code)
    with SessionFactory() as db:

        query = (
            select(Package)
            .join(Package.destination)
            .where(
                Destination.destination.ilike(f"%{destination}%") if destination else True,
                Destination.country_code == country_code if country_code else True
            )
            .limit(10)
        )
        
        print(query)

        packages = db.scalars(query).all()

        return [
            {
                "id": package.id,
                "name": package.name,
                "description": package.description
            }
            for package in packages
        ]


@tool
def search_departures(
    package_id: int,
    passengers: int = 1,
    start_date: date | None = None,
    end_date: date | None = None
):
    """
    Search upcoming departures for a package.
    Filter by travel dates and required passenger seats.
    Use the package ID returned by search_packages.
    """
    print("search_departures",package_id, passengers, start_date, end_date)
    with SessionFactory() as db:

        query = select(Departure).where(
            Departure.package_id == package_id,
            Departure.available_seat >= passengers,
            Departure.start_date >= date.today()
        )

        if start_date:
            query = query.where(
                Departure.start_date >= start_date
            )

        if end_date:
            query = query.where(
                Departure.end_date <= end_date
            )

        query = query.order_by(
            Departure.start_date
        ).limit(5)

        departures = db.scalars(query).all()
        
        if not departures:
            return {
                "status": "no_results",
                "message": (
                    "No departures match the requested "
                    "package, dates and passenger count."
                ),
                "departures": []
            }

        return [
            {
                "id": departure.id,
                "package_id": departure.package_id,
                "price": departure.price,
                "start_date": departure.start_date.isoformat(),
                "end_date": departure.end_date.isoformat(),
                "start_from": departure.start_from,
                "end_from": departure.end_from,
                "total_seats": departure.total_seat,
                "available_seats": departure.available_seat,
                "stay_place": departure.stay_place,
                "travel_mode_to": departure.travel_mode_to,
                "travel_mode_from": departure.travel_mode_from,
            }
            for departure in departures
        ]
        

@tool
def get_itinerary(departure_id: int):
    """
    Retrieve the day-by-day itinerary for a specific
    travel package departure.

    Use this tool when the customer asks about included
    activities, daily schedules, sightseeing or trip plans.

    Args:
        departure_id: Departure ID obtained from
            the search_departures tool.

    Returns:
        An ordered list of daily itinerary activities.

    Do not invent departure IDs or activities.
    """

    with SessionFactory() as db:
        query = (
            select(Itinerary)
            .where(Itinerary.departure_id == departure_id)
            .order_by(Itinerary.day_sequence)
        )

        itineraries = db.scalars(query).all()

        if not itineraries:
            return {
                "status": "no_results",
                "message": "No itinerary found for this departure.",
                "itineraries": []
            }

        return {
            "status": "success",
            "departure_id": departure_id,
            "itineraries": [
                {
                    "day": itinerary.day_sequence,
                    "description": itinerary.description
                }
                for itinerary in itineraries
            ]
        }
        
        
@tool
def semantic_search(preference: str):
    """
    Search travel packages and itinerary activities based
    on customer interests using semantic similarity.

    Use this tool for preferences such as romantic holidays,
    nature, adventure, camping, stargazing, sightseeing
    and relaxation or anything similar.

    Returns matching package IDs, departure IDs, itinerary IDs,
    matched content and similarity scores.

    Use the returned IDs with other tools to retrieve actual
    package details, departure availability and itineraries.
    """

    query_vector = embeddings.embed_query(preference)

    distance = TravelEmbedding.embedding.cosine_distance(
        query_vector
    ).label("distance")

    with SessionFactory() as db:

        query = (
            select(TravelEmbedding, distance)
            .order_by(distance)
            .limit(10)
        )

        results = db.execute(query).all()

        return {
        "status": "success" if results else "no_results",
        "matches": [
            {
                **record.source_metadata,
                "source_type": record.source_type,
                "content": record.content,
                "similarity": round(1 - score, 4)
            }
            for record, score in results
        ]
    }
        
    
@tool
def get_package(package_id: int):
    """
    Retrieve package details using its package ID.

    Use this tool after semantic_search when a matching
    package ID is returned.

    Do not invent package IDs.
    """

    with SessionFactory() as db:

        package = db.get(Package, package_id)

        if package is None:
            return {
                "status": "no_results",
                "message": "Package not found."
            }

        return {
            "status": "success",
            "package": {
                "id": package.id,
                "name": package.name,
                "description": package.description
            }
        }