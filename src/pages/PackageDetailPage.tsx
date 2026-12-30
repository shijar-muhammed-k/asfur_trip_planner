import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Users,
} from 'lucide-react';
import { get, getApiErrorMessage } from '../api/api';
import { resolvePackageImageUrl, type ApiPackage } from '../api/types';
import { AppHeader } from '../components/layout/AppHeader';
import { PackageBookingBar } from '../components/package-detail/PackageBookingBar';
import { PackageGallery } from '../components/package-detail/PackageGallery';
import { PackageHostCard } from '../components/package-detail/PackageHostCard';
import { PackageIncludes } from '../components/package-detail/PackageIncludes';
import { FlagIcon } from '../components/ui/FlagIcon';
import { getPackageWithDetails } from '../data/packageDetails';
import type { CountryCode } from '../types/travel';
import './PackageDetailPage.css';

const SUPPORTED_SVG_FLAGS = new Set<CountryCode>([
  'GB',
  'KR',
  'DE',
  'GR',
  'TH',
  'FR',
]);

function getCountryFlagEmoji(code: string): string {
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '';
  return String.fromCodePoint(
    127397 + upper.charCodeAt(0),
    127397 + upper.charCodeAt(1),
  );
}

function parseIsoDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1));
}

function formatDateRange(startDate: string, endDate: string): string {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();

  const startFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(start);

  const endFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(end);

  return `${startFmt} – ${endFmt}`;
}

function getDurationInfo(
  startDate: string,
  endDate: string,
): { days: number; nights: number; label: string } {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const diffMs = Math.max(0, end.getTime() - start.getTime());
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const days = nights + 1;
  const label = `${days} ${days === 1 ? 'Day' : 'Days'} | ${nights} ${nights === 1 ? 'Night' : 'Nights'}`;
  return { days, nights, label };
}

function renderCountryMarker(code?: string) {
  if (!code) return null;
  const upper = code.toUpperCase() as CountryCode;
  if (SUPPORTED_SVG_FLAGS.has(upper)) {
    return <FlagIcon code={upper} width={18} height={12} />;
  }
  const emoji = getCountryFlagEmoji(upper);
  if (emoji) {
    return (
      <span className="pkg-detail-page__flag-emoji" aria-hidden="true">
        {emoji}
      </span>
    );
  }
  return <span className="pkg-detail-page__code-pill">{upper}</span>;
}

export function PackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNumericId = Boolean(id && /^\d+$/.test(id));

  const [apiPackage, setApiPackage] = useState<ApiPackage | null>(null);
  const [selectedDepartureId, setSelectedDepartureId] = useState<number | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(isNumericId);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);
  const [termsOpen, setTermsOpen] = useState(false);

  const retryLoad = useCallback(() => {
    setIsLoading(true);
    setError('');
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!isNumericId || !id) return;
    let cancelled = false;

    get<ApiPackage>(`/packages/${id}`)
      .then((pkg) => {
        if (cancelled) return;
        setApiPackage(pkg);
        const firstDeparture = pkg.departures?.[0];
        setSelectedDepartureId(firstDeparture ? firstDeparture.id : null);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            getApiErrorMessage(
              err,
              'We could not load this travel package. Please try again.',
            ),
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, isNumericId, reloadTick]);

  const activeDeparture = useMemo(() => {
    const departures = apiPackage?.departures ?? [];
    if (departures.length === 0) return undefined;
    return (
      departures.find((dep) => dep.id === selectedDepartureId) ?? departures[0]
    );
  }, [apiPackage, selectedDepartureId]);

  const durationInfo = useMemo(() => {
    if (!activeDeparture) return null;
    return getDurationInfo(
      activeDeparture.start_date,
      activeDeparture.end_date,
    );
  }, [activeDeparture]);

  // Live backend package view (for numeric IDs)
  if (isNumericId) {
    if (isLoading) {
      return (
        <div className="pkg-detail-page">
          <div className="pkg-detail-page__header">
            <AppHeader hasUnreadNotifications />
          </div>
          <main className="container pkg-detail-page__main" aria-busy="true">
            <div className="pkg-detail-skeleton__hero" />
            <div className="pkg-detail-skeleton__body">
              <div className="pkg-detail-skeleton__line pkg-detail-skeleton__line--title" />
              <div className="pkg-detail-skeleton__line pkg-detail-skeleton__line--short" />
              <div className="pkg-detail-skeleton__line pkg-detail-skeleton__line--full" />
              <div className="pkg-detail-skeleton__line pkg-detail-skeleton__line--medium" />
            </div>
          </main>
        </div>
      );
    }

    if (error || !apiPackage) {
      return (
        <div className="pkg-detail-page">
          <div className="pkg-detail-page__header">
            <AppHeader hasUnreadNotifications />
          </div>
          <div className="pkg-detail-page__not-found" role="alert">
            <AlertCircle size={36} className="pkg-detail-page__error-icon" />
            <h1>Package not available</h1>
            <p>
              {error ||
                "We couldn't find the travel package you're looking for."}
            </p>
            <div className="pkg-detail-page__not-found-actions">
              <button
                type="button"
                className="pkg-detail-page__back-home"
                onClick={retryLoad}
              >
                <RefreshCw size={15} />
                <span>Try again</span>
              </button>
              <Link
                to="/packages"
                className="pkg-detail-page__secondary-link"
              >
                <ArrowLeft size={16} />
                <span>All Packages</span>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    const galleryImages = (apiPackage.images ?? [])
      .map((url, idx) => ({
        url: resolvePackageImageUrl(url),
        alt: `${apiPackage.name} photo ${idx + 1}`,
      }))
      .filter((img) => Boolean(img.url));

    const countryCode = apiPackage.destination?.country_code ?? '';
    const locationLabel = apiPackage.destination
      ? [
          apiPackage.destination.destination,
          apiPackage.destination.country?.name ?? countryCode,
        ]
          .filter(Boolean)
          .join(', ')
      : '';

    const departures = apiPackage.departures ?? [];
    const dateRangeLabel = activeDeparture
      ? formatDateRange(activeDeparture.start_date, activeDeparture.end_date)
      : undefined;

    return (
      <div className="pkg-detail-page">
        <div className="pkg-detail-page__header">
          <AppHeader hasUnreadNotifications />
        </div>

        <main className="container pkg-detail-page__main">
          {galleryImages.length > 0 && (
            <PackageGallery images={galleryImages} title={apiPackage.name} />
          )}

          <div className="pkg-detail-page__layout">
            <div className="pkg-detail-page__content">
              <header className="pkg-detail-page__title-block">
                <h1 className="pkg-detail-page__title">{apiPackage.name}</h1>
                {locationLabel && (
                  <div className="pkg-detail-page__location">
                    {renderCountryMarker(countryCode)}
                    <span>{locationLabel}</span>
                  </div>
                )}
              </header>

              <section className="pkg-detail-page__overview">
                <h2 className="pkg-detail-page__section-heading">Overview</h2>
                <p className="pkg-detail-page__overview-text">
                  {apiPackage.description}
                </p>
              </section>

              {departures.length > 0 && (
                <section className="pkg-detail-page__departures">
                  <h2 className="pkg-detail-page__section-heading">
                    {departures.length > 1
                      ? 'Select Departure'
                      : 'Departure Details'}
                  </h2>

                  <div className="pkg-detail-page__departure-list">
                    {departures.map((dep) => {
                      const isActive = dep.id === activeDeparture?.id;
                      const depDuration = getDurationInfo(
                        dep.start_date,
                        dep.end_date,
                      );
                      return (
                        <button
                          key={dep.id}
                          type="button"
                          className={`pkg-departure-chip ${
                            isActive ? 'pkg-departure-chip--active' : ''
                          }`}
                          onClick={() => setSelectedDepartureId(dep.id)}
                          aria-pressed={isActive}
                        >
                          <span className="pkg-departure-chip__date">
                            <Calendar size={14} strokeWidth={2.1} />
                            <span>
                              {formatDateRange(dep.start_date, dep.end_date)}
                            </span>
                          </span>
                          <span className="pkg-departure-chip__meta">
                            {depDuration.label} · {dep.start_from} →{' '}
                            {dep.end_from}
                          </span>
                          <span className="pkg-departure-chip__seats">
                            <Users size={12} strokeWidth={2.2} />
                            <span>
                              {dep.available_seat} / {dep.total_seat} seats
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {activeDeparture ? (
                <PackageIncludes
                  departure={activeDeparture}
                  nightsCount={durationInfo?.nights}
                />
              ) : (
                <section className="pkg-detail-page__no-departures">
                  <h2 className="pkg-detail-page__section-heading">
                    This Package includes
                  </h2>
                  <p className="pkg-detail-page__overview-text">
                    No departure schedules have been added for this package yet.
                  </p>
                </section>
              )}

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
                    <li>
                      Availability and seat counts depend on the selected
                      departure date.
                    </li>
                    <li>
                      Activities, accommodation, and transport modes match the
                      selected departure itinerary.
                    </li>
                  </ul>
                )}
              </section>
            </div>

            <aside className="pkg-detail-page__aside">
              <PackageBookingBar
                pricePerPerson={activeDeparture?.price}
                metaLabel={durationInfo?.label}
                availableSeats={activeDeparture?.available_seat}
                totalSeats={activeDeparture?.total_seat}
                dateRangeLabel={dateRangeLabel}
                onBook={
                  activeDeparture
                    ? () =>
                        navigate(
                          `/checkout/${apiPackage.id}/${activeDeparture.id}`,
                          {
                            state: {
                              pkg: apiPackage,
                              departure: activeDeparture,
                            },
                          },
                        )
                    : undefined
                }
              />
            </aside>
          </div>
        </main>
      </div>
    );
  }

  // Fallback for non-numeric mock package slugs used on the HomePage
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
