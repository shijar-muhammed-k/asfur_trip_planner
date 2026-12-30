export type UserRole = 'customer' | 'provider';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  phone_number: number;
  role: UserRole;
}

export interface AuthResponse {
  message: string;
  token: string;
  name: string;
  role: UserRole;
}

export interface ApiCountry {
  id: number;
  name: string;
  code: string;
}

export interface ApiDestination {
  id: string;
  destination: string;
  country_code: string;
  country?: ApiCountry | null;
}

export interface ApiItinerary {
  id: number;
  day_sequence: number;
  description: string;
}

export interface ApiDeparture {
  id: number;
  price?: number;
  start_date: string;
  end_date: string;
  start_from: string;
  end_from: string;
  total_seat: number;
  available_seat: number;
  stay_place: string;
  travel_mode_to: string;
  travel_mode_from: string;
  itineraries: ApiItinerary[];
}

export interface BookingRequestPayload {
  total_passengers: number;
  coupon_code?: string;
}

export interface BookingResponse {
  status?: string;
  message?: string;
  total_amount?: number;
  discount_amount?: number;
}

export interface ApiPackage {
  id: number;
  name: string;
  description: string;
  images: string[];
  destination_id: string;
  destination?: ApiDestination | null;
  departures?: ApiDeparture[];
}

export interface CreateItineraryPayload {
  day_sequence: number;
  description: string;
}

export interface CreateDeparturePayload {
  price: number;
  start_date: string;
  end_date: string;
  start_from: string;
  end_from: string;
  total_seat: number;
  available_seat: number;
  stay_place: string;
  travel_mode_to: string;
  travel_mode_from: string;
  destination_id: string;
  itineraries: CreateItineraryPayload[];
}

export interface CreatePackageResponse {
  message: string;
}

export interface PaginatedPackagesResponse {
  data: ApiPackage[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export type PackagesApiResponse =
  | PaginatedPackagesResponse
  | ApiPackage[]
  | { packages?: ApiPackage[]; data?: ApiPackage[] };

export function resolvePackageImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^\/+/, '');
  return normalized.startsWith('api/') ? `/${normalized}` : `/api/${normalized}`;
}

export function normalizePackagesResponse(
  response: PackagesApiResponse,
): ApiPackage[] {
  if (Array.isArray(response)) {
    return response;
  }
  if (response && Array.isArray(response.data)) {
    return response.data;
  }
  if (response && 'packages' in response && Array.isArray(response.packages)) {
    return response.packages;
  }
  return [];
}

export function normalizePaginatedPackages(
  response: PackagesApiResponse,
  fallbackPage = 1,
  fallbackPerPage = 24,
): PaginatedPackagesResponse {
  if (
    response &&
    !Array.isArray(response) &&
    'data' in response &&
    Array.isArray(response.data) &&
    'total' in response &&
    typeof response.total === 'number'
  ) {
    const perPage = response.per_page || fallbackPerPage;
    const total = response.total;
    return {
      data: response.data,
      total,
      page: response.page || fallbackPage,
      per_page: perPage,
      pages:
        typeof response.pages === 'number'
          ? response.pages
          : Math.ceil(total / perPage),
    };
  }

  const data = normalizePackagesResponse(response);
  return {
    data,
    total: data.length,
    page: fallbackPage,
    per_page: fallbackPerPage,
    pages: data.length > 0 ? 1 : 0,
  };
}

export interface DestinationOption {
  id: string;
  destination: string;
  countryCode: string;
  countryName: string;
}

export function extractDestinationOptions(
  packages: ApiPackage[],
): DestinationOption[] {
  const byId = new Map<string, DestinationOption>();

  for (const pkg of packages) {
    const dest = pkg.destination;
    if (!dest?.id || byId.has(dest.id)) continue;

    byId.set(dest.id, {
      id: dest.id,
      destination: dest.destination,
      countryCode: dest.country_code,
      countryName: dest.country?.name ?? dest.country_code,
    });
  }

  return Array.from(byId.values()).sort((a, b) => {
    const byCountry = a.countryName.localeCompare(b.countryName);
    if (byCountry !== 0) return byCountry;
    return a.destination.localeCompare(b.destination);
  });
}
