import { useState } from 'react';
import {
  Building2,
  CarFront,
  ChevronDown,
  ChevronUp,
  ConciergeBell,
  List,
  Plane,
  Send,
} from 'lucide-react';
import type { PackageDetail } from '../../types/travel';
import './PackageIncludes.css';

interface PackageIncludesProps {
  detail: PackageDetail;
}

export function PackageIncludes({ detail }: PackageIncludesProps) {
  const [programOpen, setProgramOpen] = useState(true);

  return (
    <section className="pkg-includes">
      <h2 className="pkg-includes__heading">This Package includes</h2>

      <div className="pkg-includes__list">
        {/* Flight */}
        <div className="pkg-includes__item">
          <span className="pkg-includes__icon" aria-hidden="true">
            <Plane size={21} strokeWidth={1.85} />
          </span>
          <div className="pkg-includes__content">
            <span className="pkg-includes__label">Flight</span>
            {detail.flights.map((flight, idx) => (
              <p key={idx} className="pkg-includes__value">
                {flight}
              </p>
            ))}
          </div>
        </div>

        {/* Transportation */}
        <div className="pkg-includes__item">
          <span className="pkg-includes__icon" aria-hidden="true">
            <CarFront size={21} strokeWidth={1.85} />
          </span>
          <div className="pkg-includes__content">
            <span className="pkg-includes__label">Transportation</span>
            <p className="pkg-includes__value">{detail.transportation}</p>
          </div>
        </div>

        {/* Accommodation */}
        <div className="pkg-includes__item">
          <span className="pkg-includes__icon" aria-hidden="true">
            <Building2 size={21} strokeWidth={1.85} />
          </span>
          <div className="pkg-includes__content">
            <span className="pkg-includes__label">Accommodation</span>
            <div className="pkg-includes__hotels">
              {detail.accommodations.map((stay, idx) => {
                const mapQuery = encodeURIComponent(stay.hotelName);
                return (
                  <div key={idx} className="pkg-includes__hotel-row">
                    <p className="pkg-includes__value">
                      {stay.nightsLabel}{' '}
                      <a
                        href={
                          stay.mapUrl ??
                          `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="pkg-includes__hotel-link"
                      >
                        {stay.hotelName}
                      </a>
                      , {stay.roomType}
                    </p>
                    <a
                      href={
                        stay.mapUrl ??
                        `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="pkg-includes__direction-btn"
                      aria-label={`View ${stay.hotelName} on map`}
                    >
                      <Send size={17} strokeWidth={1.85} />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Meals */}
        <div className="pkg-includes__item">
          <span className="pkg-includes__icon" aria-hidden="true">
            <ConciergeBell size={21} strokeWidth={1.85} />
          </span>
          <div className="pkg-includes__content">
            <span className="pkg-includes__label">Meals</span>
            <p className="pkg-includes__value">{detail.meals}</p>
          </div>
        </div>

        {/* Program */}
        <div className="pkg-includes__item">
          <span className="pkg-includes__icon" aria-hidden="true">
            <List size={21} strokeWidth={1.95} />
          </span>
          <div className="pkg-includes__content">
            <span className="pkg-includes__label">Program</span>
            <button
              type="button"
              className="pkg-includes__program-toggle"
              aria-expanded={programOpen}
              onClick={() => setProgramOpen((prev) => !prev)}
            >
              <span>Check Full Program</span>
              {programOpen ? (
                <ChevronUp size={17} strokeWidth={2.2} />
              ) : (
                <ChevronDown size={17} strokeWidth={2.2} />
              )}
            </button>

            {programOpen && (
              <div className="pkg-includes__program-days">
                {detail.program.map((dayItem, idx) => (
                  <div key={idx} className="pkg-includes__day">
                    <p className="pkg-includes__day-title">
                      <span className="pkg-includes__bullet" aria-hidden="true">
                        •
                      </span>
                      {dayItem.day}
                    </p>
                    <ul className="pkg-includes__day-list">
                      {dayItem.activities.map((activity, actIdx) => (
                        <li key={actIdx}>{activity}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
