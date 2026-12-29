import { Link } from 'react-router-dom';
import type { GetawayPanoramaItem } from '../../types/travel';
import { FlagIcon } from '../ui/FlagIcon';
import { SectionHeader } from '../ui/SectionHeader';
import './GetawaysPanorama.css';

interface GetawaysPanoramaProps {
  items: GetawayPanoramaItem[];
}

export function GetawaysPanorama({ items }: GetawaysPanoramaProps) {
  return (
    <section className="panorama">
      <SectionHeader title="Getaways Panorama" />

      <div className="panorama__row hide-scrollbar">
        {items.map((item) => (
          <Link
            key={item.id}
            to={`/destinations/${item.id}`}
            className="panorama__card"
          >
            <img
              src={item.imageUrl}
              alt={item.imageAlt}
              className="panorama__image"
            />
            <div className="panorama__overlay" aria-hidden="true" />

            <span className="panorama__badge">
              {item.packageCount} Packages
            </span>

            <div className="panorama__meta">
              <div className="panorama__country-row">
                <FlagIcon code={item.countryCode} width={15} height={10} />
                <span className="panorama__country">{item.country}</span>
              </div>
              <span className="panorama__city">{item.city}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
