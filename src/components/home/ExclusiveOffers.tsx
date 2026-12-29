import { Link } from 'react-router-dom';
import type { ExclusiveOffer } from '../../types/travel';
import { SectionHeader } from '../ui/SectionHeader';
import './ExclusiveOffers.css';

interface ExclusiveOffersProps {
  offer: ExclusiveOffer;
}

export function ExclusiveOffers({ offer }: ExclusiveOffersProps) {
  return (
    <section className="exclusive-offers">
      <SectionHeader title="Exclusive Offers" />

      <div className="exclusive-offers__wrap">
        <div className="exclusive-offers__banner">
          <img
            src={offer.imageUrl}
            alt={offer.imageAlt}
            className="exclusive-offers__image"
          />
          <div className="exclusive-offers__overlay" aria-hidden="true" />

          <div className="exclusive-offers__content">
            <h3 className="exclusive-offers__headline">
              <span className="exclusive-offers__highlight">
                {offer.headlineTopStart}
              </span>{' '}
              {offer.headlineTopEnd}
              <br />
              {offer.headlineBottomStart}{' '}
              <span className="exclusive-offers__highlight">
                {offer.headlineBottomEnd}
              </span>
            </h3>

            <p className="exclusive-offers__subtitle">
              <span className="exclusive-offers__highlight">
                {offer.subtitleHighlight}
              </span>{' '}
              {offer.subtitleText}
            </p>

            <Link to={offer.to} className="exclusive-offers__cta">
              {offer.ctaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
