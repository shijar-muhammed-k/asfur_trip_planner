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

export interface ApiPackage {
  id: number;
  name: string;
  description: string;
  images: string[];
  destination_id: string;
  destination?: ApiDestination | null;
}

export interface CreatePackageResponse {
  message: string;
}

// GET /packages/ returns a raw array when cached in Redis, or { packages: [...] } on cache miss
export type PackagesApiResponse =
  | ApiPackage[]
  | { packages?: ApiPackage[] };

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
  if (response && Array.isArray(response.packages)) {
    return response.packages;
  }
  return [];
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
