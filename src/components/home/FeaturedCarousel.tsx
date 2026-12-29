import { useState } from 'react';
import type { TravelPackage } from '../../types/travel';
import { PackageCard } from '../ui/PackageCard';
import './FeaturedCarousel.css';

interface FeaturedCarouselProps {
  packages: TravelPackage[];
}

export function FeaturedCarousel({ packages }: FeaturedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (packages.length === 0) return null;

  const safeIndex = activeIndex < packages.length ? activeIndex : 0;

  return (
    <section className="featured-carousel" aria-label="Featured Packages">
      <div className="featured-carousel__viewport">
        <div
          className="featured-carousel__track"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {packages.map((pkg) => (
            <div key={pkg.id} className="featured-carousel__slide">
              <PackageCard pkg={pkg} variant="featured" />
            </div>
          ))}
        </div>
      </div>

      {packages.length > 1 && (
        <div className="featured-carousel__dots" role="tablist" aria-label="Carousel slides">
          {packages.map((pkg, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={pkg.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${pkg.title}`}
                className={`featured-carousel__dot ${
                  isActive ? 'featured-carousel__dot--active' : ''
                }`}
                onClick={() => setActiveIndex(index)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
