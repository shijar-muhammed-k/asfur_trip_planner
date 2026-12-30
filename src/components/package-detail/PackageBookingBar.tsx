import { useState } from 'react';
import { CalendarCheck2, Heart, ShieldCheck, Users, Zap } from 'lucide-react';
import { DirhamIcon } from '../ui/DirhamIcon';
import './PackageBookingBar.css';

interface PackageBookingBarProps {
  pricePerPerson?: number;
  metaLabel?: string;
  availableSeats?: number;
  totalSeats?: number;
  dateRangeLabel?: string;
  onBook?: () => void;
}

export function PackageBookingBar({
  pricePerPerson,
  metaLabel,
  availableSeats,
  totalSeats,
  dateRangeLabel,
  onBook,
}: PackageBookingBarProps) {
  const [saved, setSaved] = useState(false);
  const [booked, setBooked] = useState(false);

  const isSoldOut =
    typeof availableSeats === 'number' && availableSeats <= 0;

  const handleBook = () => {
    if (isSoldOut) return;
    if (onBook) {
      onBook();
      return;
    }
    setBooked(true);
    window.setTimeout(() => setBooked(false), 2200);
  };

  return (
    <div className="pkg-booking">
      <div className="pkg-booking__card">
        <div className="pkg-booking__price-block">
          {typeof pricePerPerson === 'number' ? (
            <div className="pkg-booking__price-row">
              <span className="pkg-booking__price">
                <DirhamIcon className="pkg-booking__currency" />
                <span>{pricePerPerson}/</span>
              </span>
              <span className="pkg-booking__unit">Per Person</span>
            </div>
          ) : typeof availableSeats === 'number' ? (
            <div className="pkg-booking__price-row">
              <span className="pkg-booking__unit">
                {availableSeats}
                {typeof totalSeats === 'number' ? ` / ${totalSeats}` : ''} Seats Left
              </span>
            </div>
          ) : (
            <div className="pkg-booking__price-row">
              <span className="pkg-booking__unit">Package Details</span>
            </div>
          )}

          {metaLabel && <p className="pkg-booking__meta">{metaLabel}</p>}
        </div>

        <ul className="pkg-booking__perks">
          {dateRangeLabel && (
            <li>
              <CalendarCheck2 size={16} />
              <span>{dateRangeLabel}</span>
            </li>
          )}
          {typeof availableSeats === 'number' && (
            <li>
              <Users size={16} />
              <span>
                {availableSeats} available of {totalSeats ?? availableSeats}{' '}
                seats
              </span>
            </li>
          )}
          <li>
            <Zap size={16} />
            <span>Instant booking request</span>
          </li>
          <li>
            <ShieldCheck size={16} />
            <span>Verified travel package</span>
          </li>
        </ul>

        <div className="pkg-booking__actions">
          <button
            type="button"
            className={`pkg-booking__heart-btn ${
              saved ? 'pkg-booking__heart-btn--active' : ''
            }`}
            onClick={() => setSaved((prev) => !prev)}
            aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
            aria-pressed={saved}
          >
            <Heart
              size={20}
              strokeWidth={1.9}
              fill={saved ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            className="pkg-booking__cta"
            onClick={handleBook}
            disabled={isSoldOut}
          >
            {isSoldOut ? 'Sold Out' : booked ? 'Request Sent!' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
