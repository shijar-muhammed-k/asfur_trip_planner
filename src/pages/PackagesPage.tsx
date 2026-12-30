import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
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
  normalizePaginatedPackages,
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
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('ALL');
  const [refreshTick, setRefreshTick] = useState(0);

  // Debounce server-side search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadPackages = useCallback(() => {
    setIsLoading(true);
    setError('');
    setRefreshTick((tick) => tick + 1);
  }, []);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || (totalPages > 0 && nextPage > totalPages)) return;
    if (nextPage === currentPage) return;
    setIsLoading(true);
    setError('');
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    let cancelled = false;
    const params: { page: number; limit: number; search?: string } = {
      page: currentPage,
      limit: PAGE_SIZE,
    };
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    get<PackagesApiResponse>(endpoint, { params })
      .then((response) => {
        if (cancelled) return;
        const paginated = normalizePaginatedPackages(
          response,
          currentPage,
          PAGE_SIZE,
        );
        setPackages(paginated.data);
        setTotalCount(paginated.total);
        setTotalPages(paginated.pages);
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
  }, [endpoint, currentPage, debouncedSearch, refreshTick]);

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
    if (selectedCountry === 'ALL') return packages;
    return packages.filter(
      (pkg) => pkg.destination?.country_code === selectedCountry,
    );
  }, [packages, selectedCountry]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCountry !== 'ALL';

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCountry('ALL');
    setIsLoading(true);
    setError('');
    setCurrentPage(1);
  };

  const rangeStart = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, totalCount);

  return (
    <section className="packages-page">
      <header className="packages-page__header">
        <div className="packages-page__heading-group">
          <div className="packages-page__title-row">
            <h1 className="packages-page__title">{title}</h1>
            {!isLoading && !error && (
              <span className="packages-page__count">
                {totalCount.toLocaleString()}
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
            placeholder="Search by package name..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search packages"
          />
          {searchQuery && (
            <button
              type="button"
              className="packages-page__clear-input"
              onClick={() => handleSearchChange('')}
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
            onChange={(e) => setSelectedCountry(e.target.value)}
            aria-label="Filter current page by country"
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

      {!isLoading && !error && filteredPackages.length > 0 && (
        <>
          <div className="packages-page__grid">
            {filteredPackages.map((pkg) => {
              const primaryImage = pkg.images?.[0]
                ? resolvePackageImageUrl(pkg.images[0])
                : '';
              const imageCount = pkg.images?.length ?? 0;
              const destinationLabel = pkg.destination?.destination ?? 'Unknown';
              const countryCode = pkg.destination?.country_code;
              const countryName = pkg.destination?.country?.name;

              return (
                <article key={pkg.id} className="api-pkg-card">
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="api-pkg-card__media"
                    aria-label={`View details for ${pkg.name}`}
                  >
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
                  </Link>

                  <div className="api-pkg-card__body">
                    <Link
                      to={`/packages/${pkg.id}`}
                      className="api-pkg-card__title-link"
                    >
                      <h2 className="api-pkg-card__title">{pkg.name}</h2>
                    </Link>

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
                      <div className="api-pkg-card__footer-actions">
                        <Link
                          to={`/packages/${pkg.id}`}
                          className="api-pkg-card__view-link"
                        >
                          View Details
                        </Link>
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
                  </div>
                </article>
              );
            })}
          </div>

          <div className="packages-page__pagination">
            <p className="packages-page__pagination-info">
              {selectedCountry === 'ALL' && totalCount > 0
                ? `Showing ${rangeStart.toLocaleString()}–${rangeEnd.toLocaleString()} of ${totalCount.toLocaleString()} packages`
                : `Showing ${filteredPackages.length.toLocaleString()} packages on page ${currentPage}`}
            </p>

            {totalPages > 1 && (
              <div className="packages-page__pager">
                <button
                  type="button"
                  className="packages-page__secondary-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                <span className="packages-page__page-indicator">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  className="packages-page__secondary-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
