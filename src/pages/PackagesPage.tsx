import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Globe,
  Images,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { get, getApiErrorMessage } from '../api/api';
import {
  normalizePackagesResponse,
  resolvePackageImageUrl,
  type ApiPackage,
  type PackagesApiResponse,
} from '../api/types';
import { useAuth } from '../context/auth';
import './PackagesPage.css';

const PAGE_SIZE = 24;

interface PackagesPageProps {
  endpoint?: string;
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
  allowEdit?: boolean;
}

export function PackagesPage({
  endpoint = '/packages/',
  title = 'Travel Packages',
  subtitle = 'Browse all available travel packages from our backend catalog.',
  emptyMessage = 'There are no packages available yet.',
  allowEdit = false,
}: PackagesPageProps = {}) {
  const { user } = useAuth();
  const isProvider = user?.role === 'provider';

  const [packages, setPackages] = useState<ApiPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadPackages = useCallback(() => {
    setIsLoading(true);
    setError('');
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    get<PackagesApiResponse>(endpoint)
      .then((response) => {
        if (!cancelled) {
          setPackages(normalizePackagesResponse(response));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            getApiErrorMessage(err, 'Failed to load packages. Please try again.'),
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
  }, [endpoint, refreshTick]);

  const countries = useMemo(() => {
    const map = new Map<string, string>();
    for (const pkg of packages) {
      const code = pkg.destination?.country_code;
      const name = pkg.destination?.country?.name ?? code;
      if (code && name && !map.has(code)) {
        map.set(code, name);
      }
    }
    return Array.from(map.entries())
      .map(([code, name]) => ({ code, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [packages]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (
        selectedCountry !== 'ALL' &&
        pkg.destination?.country_code !== selectedCountry
      ) {
        return false;
      }
      if (!q) return true;
      const nameMatch = pkg.name.toLowerCase().includes(q);
      const descMatch = pkg.description.toLowerCase().includes(q);
      const destMatch = pkg.destination?.destination
        ?.toLowerCase()
        .includes(q);
      const countryMatch = pkg.destination?.country?.name
        ?.toLowerCase()
        .includes(q);
      return Boolean(nameMatch || descMatch || destMatch || countryMatch);
    });
  }, [packages, searchQuery, selectedCountry]);

  const visiblePackages = useMemo(
    () => filteredPackages.slice(0, visibleCount),
    [filteredPackages, visibleCount],
  );

  const remainingCount = filteredPackages.length - visiblePackages.length;
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCountry !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCountry('ALL');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="packages-page">
      <header className="packages-page__header">
        <div className="packages-page__heading-group">
          <div className="packages-page__title-row">
            <h1 className="packages-page__title">{title}</h1>
            {!isLoading && !error && (
              <span className="packages-page__count">
                {filteredPackages.length.toLocaleString()}
              </span>
            )}
          </div>
          <p className="packages-page__subtitle">{subtitle}</p>
        </div>

        <div className="packages-page__header-actions">
          <button
            type="button"
            className="packages-page__secondary-btn"
            onClick={() => void loadPackages()}
            disabled={isLoading}
          >
            <RefreshCw
              size={15}
              className={isLoading ? 'packages-page__spin' : undefined}
            />
            <span>Refresh</span>
          </button>

          {isProvider && (
            <Link to="/packages/add" className="packages-page__primary-btn">
              <Plus size={16} strokeWidth={2.4} />
              <span>Add Package</span>
            </Link>
          )}
        </div>
      </header>

      <div className="packages-page__toolbar">
        <div className="packages-page__search-wrap">
          <Search className="packages-page__search-icon" size={17} />
          <input
            type="search"
            className="packages-page__search-input"
            placeholder="Search by package name, destination, or country..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Search packages"
          />
          {searchQuery && (
            <button
              type="button"
              className="packages-page__clear-input"
              onClick={() => {
                setSearchQuery('');
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="packages-page__filter-wrap">
          <Globe className="packages-page__filter-icon" size={16} />
          <select
            className="packages-page__select"
            value={selectedCountry}
            onChange={(e) => {
              setSelectedCountry(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Filter by country"
          >
            <option value="ALL">All countries ({countries.length})</option>
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name} ({country.code})
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="packages-page__reset-btn"
            onClick={handleClearFilters}
          >
            Clear filters
          </button>
        )}
      </div>

      {isLoading && (
        <div className="packages-page__grid" aria-busy="true">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="packages-skeleton">
              <div className="packages-skeleton__media" />
              <div className="packages-skeleton__body">
                <div className="packages-skeleton__line packages-skeleton__line--lg" />
                <div className="packages-skeleton__line packages-skeleton__line--sm" />
                <div className="packages-skeleton__line packages-skeleton__line--md" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="packages-page__state" role="alert">
          <AlertCircle size={32} className="packages-page__state-icon--error" />
          <h2 className="packages-page__state-title">Couldn&apos;t load packages</h2>
          <p className="packages-page__state-text">{error}</p>
          <button
            type="button"
            className="packages-page__primary-btn"
            onClick={() => void loadPackages()}
          >
            <RefreshCw size={15} />
            <span>Try again</span>
          </button>
        </div>
      )}

      {!isLoading && !error && filteredPackages.length === 0 && (
        <div className="packages-page__state">
          <Search size={30} className="packages-page__state-icon" />
          <h2 className="packages-page__state-title">No packages found</h2>
          <p className="packages-page__state-text">
            {hasActiveFilters
              ? 'No packages match your current search or country filter.'
              : emptyMessage}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="packages-page__secondary-btn"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!isLoading && !error && visiblePackages.length > 0 && (
        <>
          <div className="packages-page__grid">
            {visiblePackages.map((pkg) => {
              const primaryImage = pkg.images?.[0]
                ? resolvePackageImageUrl(pkg.images[0])
                : '';
              const imageCount = pkg.images?.length ?? 0;
              const destinationLabel = pkg.destination?.destination ?? 'Unknown';
              const countryCode = pkg.destination?.country_code;
              const countryName = pkg.destination?.country?.name;

              return (
                <article key={pkg.id} className="api-pkg-card">
                  <div className="api-pkg-card__media">
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={pkg.name}
                        className="api-pkg-card__image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="api-pkg-card__placeholder">
                        <Images size={24} />
                      </div>
                    )}

                    {imageCount > 1 && (
                      <span className="api-pkg-card__img-badge">
                        <Images size={12} />
                        <span>{imageCount}</span>
                      </span>
                    )}

                    {countryCode && (
                      <span className="api-pkg-card__code-badge">
                        {countryCode}
                      </span>
                    )}
                  </div>

                  <div className="api-pkg-card__body">
                    <h2 className="api-pkg-card__title">{pkg.name}</h2>

                    <div className="api-pkg-card__location">
                      <MapPin size={14} strokeWidth={2.1} />
                      <span>
                        {destinationLabel}
                        {countryName ? `, ${countryName}` : ''}
                      </span>
                    </div>

                    <p className="api-pkg-card__description">
                      {pkg.description}
                    </p>

                    <div className="api-pkg-card__footer">
                      <span className="api-pkg-card__id">ID #{pkg.id}</span>
                      {allowEdit && (
                        <Link
                          to={`/packages/${pkg.id}/edit`}
                          className="api-pkg-card__edit-btn"
                        >
                          <Pencil size={13} strokeWidth={2.2} />
                          <span>Edit</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="packages-page__pagination">
            <p className="packages-page__pagination-info">
              Showing {visiblePackages.length.toLocaleString()} of{' '}
              {filteredPackages.length.toLocaleString()} packages
            </p>
            {remainingCount > 0 && (
              <button
                type="button"
                className="packages-page__secondary-btn packages-page__load-more"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Load {Math.min(PAGE_SIZE, remainingCount)} more
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
