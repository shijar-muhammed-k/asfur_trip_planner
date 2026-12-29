import { Link } from 'react-router-dom';
import { ChevronRight, Globe, Star } from 'lucide-react';
import type { TravelHost } from '../../types/travel';
import { VerifiedBadge } from '../ui/VerifiedBadge';
import './PackageHostCard.css';

interface PackageHostCardProps {
  host: TravelHost;
}

export function PackageHostCard({ host }: PackageHostCardProps) {
  const hostSlug = encodeURIComponent(
    host.name.toLowerCase().replace(/\s+/g, '-')
  );

  return (
    <section className="pkg-host">
      <h2 className="pkg-host__heading">Package Brought to you by</h2>

      <div className="pkg-host__bar">
        <div className="pkg-host__profile">
          <div className="pkg-host__avatar-wrap">
            {host.avatarUrl ? (
              <img
                src={host.avatarUrl}
                alt={host.name}
                className="pkg-host__avatar"
              />
            ) : (
              <div className="pkg-host__agency-avatar" aria-hidden="true">
                <Globe size={22} strokeWidth={1.8} />
              </div>
            )}
            {host.verified && (
              <VerifiedBadge size={16} className="pkg-host__verified" />
            )}
          </div>

          <div className="pkg-host__meta">
            <span className="pkg-host__name">{host.name}</span>
            <span className="pkg-host__rating">
              <Star size={13} fill="currentColor" strokeWidth={1.5} />
              <span>{host.rating}</span>
            </span>
          </div>
        </div>

        <Link to={`/hosts/${hostSlug}`} className="pkg-host__link">
          <span>Details</span>
          <ChevronRight size={17} strokeWidth={2.4} />
        </Link>
      </div>
    </section>
  );
}
