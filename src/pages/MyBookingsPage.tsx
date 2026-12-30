import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CreditCard,
  ExternalLink,
  Lock,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Ticket,
  Users,
} from 'lucide-react';
import { get, getApiErrorMessage } from '../api/api';
import {
  normalizeBookingsResponse,
  resolvePackageImageUrl,
  type ApiBooking,
  type MyBookingsApiResponse,
} from '../api/types';
import { DirhamIcon } from '../components/ui/DirhamIcon';
import { useAuth } from '../context/auth';
import './AddPackagePage.css';
import './MyBookingsPage.css';

type StatusFilter = 'ALL' | 'PENDING' | 'PAID' | 'OTHER';

function formatAmount(raw: number | string): string {
  const num = Number(raw);
  if (!Number.isFinite(num)) return String(raw);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function formatDateTime(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatDateRange(startDate?: string, endDate?: string): string {
  if (!startDate || !endDate) return '';
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${startDate} – ${endDate}`;
  }
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const s = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(start);
  const e = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(end);
  return `${s} – ${e}`;
}

function getStatusVariant(status: string): 'paid' | 'pending' | 'other' {
  const upper = status.trim().toUpperCase();
  if (upper === 'PAID' || upper === 'CONFIRMED' || upper === 'SUCCESS') {
    return 'paid';
  }
  if (upper === 'PENDING' || upper === 'INITIATED') {
    return 'pending';
  }
  return 'other';
}

function isSameOriginUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

export function MyBookingsPage() {
  const { user, isAuthenticated } = useAuth();
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [isLoading, setIsLoading] = useState(isCustomer);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const loadBookings = useCallback(() => {
    setIsLoading(true);
    setError('');
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    if (!isCustomer) return;
    let cancelled = false;

    get<MyBookingsApiResponse>('/packages/my-bookings/')
      .then((response) => {
        if (!cancelled) {
          setBookings(normalizeBookingsResponse(response));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            getApiErrorMessage(
              err,
              'Failed to load your bookings. Please try again.',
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
  }, [isCustomer, refreshTick]);

  const counts = useMemo(() => {
    let pending = 0;
    let paid = 0;
    let other = 0;
    for (const booking of bookings) {
      const variant = getStatusVariant(booking.payment_status ?? '');
      if (variant === 'pending') pending += 1;
      else if (variant === 'paid') paid += 1;
      else other += 1;
    }
    return { all: bookings.length, pending, paid, other };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'ALL') return bookings;
    return bookings.filter((booking) => {
      const variant = getStatusVariant(booking.payment_status ?? '');
      if (statusFilter === 'PENDING') return variant === 'pending';
      if (statusFilter === 'PAID') return variant === 'paid';
      return variant === 'other';
    });
  }, [bookings, statusFilter]);

  if (!isAuthenticated) {
    return (
      <section className="add-pkg-page">
        <div className="add-pkg-guard">
          <span className="add-pkg-guard__icon">
            <Lock size={26} />
          </span>
          <h1 className="add-pkg-guard__title">Sign in required</h1>
          <p className="add-pkg-guard__text">
            Please log in with your customer account to view your bookings.
          </p>
          <div className="add-pkg-guard__actions">
            <Link
              to="/login"
              state={{ from: '/my-bookings' }}
              className="add-pkg-btn add-pkg-btn--primary"
            >
              Log in
            </Link>
            <Link to="/packages" className="add-pkg-btn add-pkg-btn--secondary">
              Browse Packages
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (user?.role !== 'customer') {
    return (
      <section className="add-pkg-page">
        <div className="add-pkg-guard">
          <span className="add-pkg-guard__icon add-pkg-guard__icon--warn">
            <ShieldAlert size={26} />
          </span>
          <h1 className="add-pkg-guard__title">Customer accounts only</h1>
          <p className="add-pkg-guard__text">
            Your account role is <strong>{user?.role ?? 'provider'}</strong>.
            My Bookings is available only for customer accounts.
          </p>
          <div className="add-pkg-guard__actions">
            <Link
              to="/my-packages"
              className="add-pkg-btn add-pkg-btn--primary"
            >
              Go to My Packages
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bookings-page">
      <header className="bookings-page__header">
        <div>
          <div className="bookings-page__title-row">
            <h1 className="bookings-page__title">My Bookings</h1>
            {!isLoading && !error && (
              <span className="bookings-page__count">{bookings.length}</span>
            )}
          </div>
          <p className="bookings-page__subtitle">
            Track your upcoming trips, payment status, and booking details.
          </p>
        </div>

        <button
          type="button"
          className="bookings-btn bookings-btn--secondary"
          onClick={() => loadBookings()}
          disabled={isLoading}
        >
          <RefreshCw
            size={15}
            className={isLoading ? 'bookings-spin' : undefined}
          />
          <span>Refresh</span>
        </button>
      </header>

      {!isLoading && !error && bookings.length > 0 && (
        <div
          className="bookings-tabs"
          role="tablist"
          aria-label="Filter bookings by status"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'ALL'}
            className={`bookings-tab ${statusFilter === 'ALL' ? 'bookings-tab--active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'PENDING'}
            className={`bookings-tab ${statusFilter === 'PENDING' ? 'bookings-tab--active' : ''}`}
            onClick={() => setStatusFilter('PENDING')}
          >
            Pending ({counts.pending})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'PAID'}
            className={`bookings-tab ${statusFilter === 'PAID' ? 'bookings-tab--active' : ''}`}
            onClick={() => setStatusFilter('PAID')}
          >
            Paid ({counts.paid})
          </button>
          {counts.other > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'OTHER'}
              className={`bookings-tab ${statusFilter === 'OTHER' ? 'bookings-tab--active' : ''}`}
              onClick={() => setStatusFilter('OTHER')}
            >
              Other ({counts.other})
            </button>
          )}
        </div>
      )}

      {isLoading && (
        <div className="bookings-list" aria-busy="true">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bookings-skeleton">
              <div className="bookings-skeleton__line bookings-skeleton__line--lg" />
              <div className="bookings-skeleton__line bookings-skeleton__line--sm" />
              <div className="bookings-skeleton__line bookings-skeleton__line--md" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="bookings-state" role="alert">
          <AlertCircle size={32} className="bookings-state__error-icon" />
          <h2 className="bookings-state__title">Couldn&apos;t load bookings</h2>
          <p className="bookings-state__text">{error}</p>
          <button
            type="button"
            className="bookings-btn bookings-btn--primary"
            onClick={() => loadBookings()}
          >
            <RefreshCw size={15} />
            <span>Try again</span>
          </button>
        </div>
      )}

      {!isLoading && !error && filteredBookings.length === 0 && (
        <div className="bookings-state">
          <Ticket size={32} className="bookings-state__icon" />
          <h2 className="bookings-state__title">
            {bookings.length === 0
              ? 'No bookings yet'
              : 'No matching bookings'}
          </h2>
          <p className="bookings-state__text">
            {bookings.length === 0
              ? 'Once you book a travel package, it will appear here.'
              : 'No bookings match the selected status filter.'}
          </p>
          {bookings.length === 0 ? (
            <Link to="/packages" className="bookings-btn bookings-btn--primary">
              Browse Packages
            </Link>
          ) : (
            <button
              type="button"
              className="bookings-btn bookings-btn--secondary"
              onClick={() => setStatusFilter('ALL')}
            >
              Show All
            </button>
          )}
        </div>
      )}

      {!isLoading && !error && filteredBookings.length > 0 && (
        <div className="bookings-list">
          {filteredBookings.map((booking) => {
            const variant = getStatusVariant(booking.payment_status ?? '');
            const dep = booking.departure;
            const pkg = dep?.package;
            const pkgId = pkg?.id ?? dep?.package_id;
            const title = pkg?.name ?? `Departure #${booking.departure_id}`;
            const thumbUrl = pkg?.images?.[0]
              ? resolvePackageImageUrl(pkg.images[0])
              : '';
            const dateRange = formatDateRange(dep?.start_date, dep?.end_date);
            const routeText =
              dep?.start_from && dep?.end_from
                ? `${dep.start_from} → ${dep.end_from}`
                : '';
            const canPayNow =
              variant === 'pending' && Boolean(booking.payment_url);

            const paymentUrl = booking.payment_url ?? '';
            const relativePaymentUrl =
              paymentUrl && isSameOriginUrl(paymentUrl)
                ? (() => {
                    const u = new URL(paymentUrl, window.location.origin);
                    return `${u.pathname}${u.search}${u.hash}`;
                  })()
                : '';

            return (
              <article key={booking.id} className="booking-card">
                {thumbUrl && (
                  <div className="booking-card__media">
                    <img src={thumbUrl} alt={title} loading="lazy" />
                  </div>
                )}

                <div className="booking-card__content">
                  <div className="booking-card__top">
                    <div className="booking-card__heading">
                      <span className="booking-card__id">
                        Booking #{booking.id}
                      </span>
                      <h2 className="booking-card__title">{title}</h2>
                    </div>

                    <span
                      className={`booking-status booking-status--${variant}`}
                    >
                      {booking.payment_status?.toUpperCase() || 'UNKNOWN'}
                    </span>
                  </div>

                  <div className="booking-card__meta-grid">
                    {dateRange && (
                      <span className="booking-meta">
                        <Calendar size={14} />
                        <span>{dateRange}</span>
                      </span>
                    )}

                    {routeText && (
                      <span className="booking-meta">
                        <MapPin size={14} />
                        <span>{routeText}</span>
                      </span>
                    )}

                    <span className="booking-meta">
                      <Users size={14} />
                      <span>
                        {booking.total_passengers}{' '}
                        {booking.total_passengers === 1
                          ? 'passenger'
                          : 'passengers'}
                      </span>
                    </span>

                    {booking.payment_provider && (
                      <span className="booking-meta booking-meta--cap">
                        <CreditCard size={14} />
                        <span>{booking.payment_provider}</span>
                      </span>
                    )}
                  </div>

                  <div className="booking-card__footer">
                    <div className="booking-card__amount-block">
                      <span className="booking-card__amount-label">
                        Total Amount
                      </span>
                      <strong className="booking-card__amount">
                        <DirhamIcon className="booking-card__currency" />
                        <span>{formatAmount(booking.amount)}</span>
                      </strong>
                      {booking.created_at && (
                        <span className="booking-card__date">
                          Booked {formatDateTime(booking.created_at)}
                        </span>
                      )}
                    </div>

                    <div className="booking-card__actions">
                      {pkgId && (
                        <Link
                          to={`/packages/${pkgId}`}
                          className="bookings-btn bookings-btn--secondary"
                        >
                          View Package
                        </Link>
                      )}

                      {canPayNow &&
                        (relativePaymentUrl ? (
                          <Link
                            to={relativePaymentUrl}
                            className="bookings-btn bookings-btn--primary"
                          >
                            <span>Complete Payment</span>
                            <ExternalLink size={14} />
                          </Link>
                        ) : (
                          <a
                            href={paymentUrl}
                            className="bookings-btn bookings-btn--primary"
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>Complete Payment</span>
                            <ExternalLink size={14} />
                          </a>
                        ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
