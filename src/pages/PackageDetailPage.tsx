import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { AppHeader } from '../components/layout/AppHeader';
import { PackageBookingBar } from '../components/package-detail/PackageBookingBar';
import { PackageGallery } from '../components/package-detail/PackageGallery';
import { PackageHostCard } from '../components/package-detail/PackageHostCard';
import { PackageIncludes } from '../components/package-detail/PackageIncludes';
import { FlagIcon } from '../components/ui/FlagIcon';
import { getPackageWithDetails } from '../data/packageDetails';
import './PackageDetailPage.css';

export function PackageDetailPage() {
  const { id } = useParams();
  const [termsOpen, setTermsOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const data = getPackageWithDetails(id);

  if (!data) {
    return (
      <div className="pkg-detail-page">
        <div className="pkg-detail-page__header">
          <AppHeader hasUnreadNotifications />
        </div>
        <div className="pkg-detail-page__not-found">
          <h1>Package not found</h1>
          <p>We couldn&apos;t find the travel package you&apos;re looking for.</p>
          <Link to="/" className="pkg-detail-page__back-home">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const { pkg, detail } = data;
  const metaLabel = pkg.duration ?? pkg.eventDate;

  return (
    <div className="pkg-detail-page">
      <div className="pkg-detail-page__header">
        <AppHeader hasUnreadNotifications />
      </div>

      <main className="container pkg-detail-page__main">
        <PackageGallery images={detail.gallery} title={pkg.title} />

        <div className="pkg-detail-page__layout">
          <div className="pkg-detail-page__content">
            <header className="pkg-detail-page__title-block">
              <h1 className="pkg-detail-page__title">{pkg.title}</h1>
              <div className="pkg-detail-page__location">
                <FlagIcon code={pkg.countryCode} width={18} height={12} />
                <span>{pkg.location}</span>
              </div>
            </header>

            <section className="pkg-detail-page__overview">
              <h2 className="pkg-detail-page__section-heading">Overview</h2>
              <p className="pkg-detail-page__overview-text">
                {detail.overview}
              </p>
            </section>

            <PackageIncludes detail={detail} />

            {pkg.host && <PackageHostCard host={pkg.host} />}

            <section className="pkg-detail-page__terms">
              <button
                type="button"
                className="pkg-detail-page__terms-toggle"
                aria-expanded={termsOpen}
                onClick={() => setTermsOpen((prev) => !prev)}
              >
                <span>Term &amp; Conditions</span>
                {termsOpen ? (
                  <ChevronUp size={18} strokeWidth={2.2} />
                ) : (
                  <ChevronDown size={18} strokeWidth={2.2} />
                )}
              </button>

              {termsOpen && (
                <ul className="pkg-detail-page__terms-list">
                  {detail.terms.map((term, idx) => (
                    <li key={idx}>{term}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="pkg-detail-page__aside">
            <PackageBookingBar
              pricePerPerson={pkg.pricePerPerson}
              metaLabel={metaLabel}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
