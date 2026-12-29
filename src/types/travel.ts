export type CountryCode = 'GB' | 'KR' | 'DE' | 'GR' | 'TH' | 'FR';

export type DiscoverCategoryId =
  | 'relaxation'
  | 'adventure'
  | 'romantic'
  | 'luxury'
  | 'cultural'
  | 'family';

export interface TravelHost {
  name: string;
  avatarUrl?: string;
  initials?: string;
  isAgency?: boolean;
  verified: boolean;
  rating: number;
}

export interface TravelPackage {
  id: string;
  title: string;
  location: string;
  countryCode: CountryCode;
  imageUrl: string;
  imageAlt: string;
  duration?: string;
  eventDate?: string;
  pricePerPerson: number;
  host?: TravelHost;
  category?: DiscoverCategoryId;
}

export interface PackageAccommodation {
  nightsLabel: string;
  hotelName: string;
  roomType: string;
  mapUrl?: string;
}

export interface PackageProgramDay {
  day: string;
  activities: string[];
}

export interface PackageDetail {
  id: string;
  gallery: { url: string; alt: string }[];
  overview: string;
  flights: string[];
  transportation: string;
  accommodations: PackageAccommodation[];
  meals: string;
  program: PackageProgramDay[];
  terms: string[];
}

export interface DiscoverCategory {
  id: DiscoverCategoryId;
  label: string;
}

export interface GetawayPanoramaItem {
  id: string;
  country: string;
  city: string;
  countryCode: CountryCode;
  packageCount: number;
  imageUrl: string;
  imageAlt: string;
}

export interface ExclusiveOffer {
  id: string;
  headlineTopStart: string;
  headlineTopEnd: string;
  headlineBottomStart: string;
  headlineBottomEnd: string;
  subtitleHighlight: string;
  subtitleText: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  to: string;
}
