from datetime import date
from typing import List
from fastapi import HTTPException, status
from schemas.departures import ItineraryPostSchema

def check_dates_compatibility(start_date: str, end_date: str):
    if (start_date > end_date):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Start date cannot be after end date"
        )
    
    if (end_date < start_date):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End date cannot be before start date"
        )
    
    return True


def check_itinerary_days_consistency(start_date: date, end_date: date, itineraries: List[ItineraryPostSchema]):
    itinerary_days = [itinerary.get('day_sequence') for itinerary in itineraries]
    no_of_days = (end_date - start_date).days + 1
    
    if (len(itinerary_days) != no_of_days):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Itinerary days should be equal to the number of days in the package"
        )
        
    if (sorted(itinerary_days) != [x for x in range(1, no_of_days + 1)]):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Itinerary days should be in sequence"
        )
            
    return True