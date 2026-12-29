import { Link } from 'react-router-dom';
import { Globe, Star } from 'lucide-react';
import type { TravelPackage } from '../../types/travel';
import { DirhamIcon } from './DirhamIcon';
import { FlagIcon } from './FlagIcon';
import { VerifiedBadge } from './VerifiedBadge';
import './PackageCard.css';

interface PackageCardProps {
  pkg: TravelPackage;
  variant?: 'carousel' | 'featured';
}

export function PackageCard({ pkg, variant = 'carousel' }: PackageCardProps) {
  const detailsUrl = `/packages/${pkg.id}`;

  if (variant === 'featured') {
    return (
      <Link to={detailsUrl} className="pkg-card pkg-card--featured">
        <div className="pkg-card__image-wrap pkg-card__image-wrap--featured">
          <img src={pkg.imageUrl} alt={pkg.imageAlt} className="pkg-card__image" />
        </div>
        <div className="pkg-card__featured-body">
          <h3 className="pkg-card__title pkg-card__title--featured">{pkg.title}</h3>
          <div className="pkg-card__featured-meta">
            <span className="pkg-card__location">
              <FlagIcon code={pkg.countryCode} />
              <span>{pkg.location}</span>
            </span>
            {pkg.duration && <span className="pkg-card__duration">{pkg.duration}</span>}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={detailsUrl} className="pkg-card pkg-card--carousel">
      <div className="pkg-card__image-wrap">
        <img src={pkg.imageUrl} alt={pkg.imageAlt} className="pkg-card__image" />
      </div>

      <div className="pkg-card__body">
        <h3 className="pkg-card__title">{pkg.title}</h3>

        <div className="pkg-card__location">
          <FlagIcon code={pkg.countryCode} />
          <span>{pkg.location}</span>
        </div>

        {(pkg.duration || pkg.eventDate) && (
          <p className="pkg-card__subtitle">{pkg.duration ?? pkg.eventDate}</p>
        )}

        <div className="pkg-card__price-row">
          <span className="pkg-card__price-value">
            <DirhamIcon className="pkg-card__currency-icon" />
            <span>{pkg.pricePerPerson}/</span>
          </span>
          <span className="pkg-card__price-unit">Per Person</span>
        </div>
      </div>

      {pkg.host && (
        <div className="pkg-card__footer">
          <div className="pkg-card__host">
            <div className="pkg-card__avatar-wrap">
              {pkg.host.avatarUrl ? (
                <img
                  src={pkg.host.avatarUrl}
                  alt={pkg.host.name}
                  className="pkg-card__avatar"
                />
              ) : (
                <div className="pkg-card__agency-avatar" aria-hidden="true">
                  <Globe size={15} strokeWidth={1.8} />
                </div>
              )}
              {pkg.host.verified && (
                <VerifiedBadge size={13} className="pkg-card__verified" />
              )}
            </div>
            <span className="pkg-card__host-name">{pkg.host.name}</span>
          </div>

          <div className="pkg-card__rating">
            <Star size={12} fill="currentColor" strokeWidth={1.5} />
            <span>{pkg.host.rating}</span>
          </div>
        </div>
      )}
    </Link>
  );
}
