import { Link } from 'react-router-dom';
import { Rocket } from 'lucide-react';
import './CustomTripBanner.css';

export function CustomTripBanner() {
  return (
    <section className="custom-trip">
      <div className="custom-trip__card">
        <div className="custom-trip__content">
          <div className="custom-trip__icon-box" aria-hidden="true">
            <Rocket size={20} strokeWidth={2} />
          </div>

          <div>
            <h2 className="custom-trip__title">
              Design your own
              <br className="custom-trip__mobile-br" /> perfect trip!
            </h2>

            <p className="custom-trip__desc">
              Choose your destinations, timings, and accommodations. Your
              adventure, your way.
            </p>
          </div>
        </div>

        <Link to="/custom-trip" className="custom-trip__btn">
          Explore Now
        </Link>
      </div>
    </section>
  );
}
