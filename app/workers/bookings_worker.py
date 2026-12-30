import asyncio
import logging
from datetime import datetime, timedelta

from sqlalchemy import select

from db.database import SessionFactory
from models.bookings import Booking
from models.departures import Departure

logger = logging.getLogger(__name__)


async def expire_bookings_worker():
    while True:
        try:
            await asyncio.to_thread(expire_pending_bookings)
        except Exception:
            logger.exception("Failed to expire pending bookings")

        await asyncio.sleep(30)

def expire_pending_bookings():
    with SessionFactory.begin() as db:
        expiry_time = datetime.now() - timedelta(minutes=5)

        query = (
            select(Booking)
            .where(
                Booking.payment_status == "PENDING",
                Booking.created_at <= expiry_time
            )
            .with_for_update(skip_locked=True)
        )

        bookings = db.scalars(query).all()

        for booking in bookings:
            departure = db.scalar(
                select(Departure)
                .where(Departure.id == booking.departure_id)
                .with_for_update()
            )

            if departure:
                booking.payment_status = "FAILED"
                departure.available_seat += booking.total_passengers