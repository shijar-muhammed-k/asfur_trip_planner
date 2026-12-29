import { useState } from 'react';
import { CalendarCheck2, Heart, ShieldCheck, Zap } from 'lucide-react';
import { DirhamIcon } from '../ui/DirhamIcon';
import './PackageBookingBar.css';

interface PackageBookingBarProps {
  pricePerPerson: number;
  metaLabel?: string;
  onBook?: () => void;
}

export function PackageBookingBar({
  pricePerPerson,
  metaLabel,
  onBook,
}: PackageBookingBarProps) {
  const [saved, setSaved] = useState(false);
  const [booked, setBooked] = useState(false);

  const handleBook = () => {
    setBooked(true);
    onBook?.();
    window.setTimeout(() => setBooked(false), 2200);
  };

  return (
    <div className="pkg-booking">
      <div className="pkg-booking__card">
        <div className="pkg-booking__price-block">
          <div className="pkg-booking__price-row">
            <span className="pkg-booking__price">
              <DirhamIcon className="pkg-booking__currency" />
              <span>{pricePerPerson}/</span>
            </span>
            <span className="pkg-booking__unit">Per Person</span>
          </div>
          {metaLabel && <p className="pkg-booking__meta">{metaLabel}</p>}
        </div>

        <ul className="pkg-booking__perks">
          <li>
            <Zap size={16} />
            <span>Instant booking confirmation</span>
          </li>
          <li>
            <CalendarCheck2 size={16} />
            <span>Free cancellation up to 7 days prior</span>
          </li>
          <li>
            <ShieldCheck size={16} />
            <span>Verified host &amp; secure checkout</span>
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
          >
            {booked ? 'Request Sent!' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
