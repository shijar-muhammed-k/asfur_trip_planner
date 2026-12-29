import londonImg from '../assets/images/london.jpg';
import sanFranciscoImg from '../assets/images/san-francisco.jpg';
import koreaImg from '../assets/images/korea.jpg';
import concertImg from '../assets/images/concert.jpg';
import greeceImg from '../assets/images/greece.jpg';
import thailandImg from '../assets/images/thailand.jpg';
import franceImg from '../assets/images/france.jpg';
import flashSaleImg from '../assets/images/flash-sale.jpg';
import avatarMayImg from '../assets/images/avatar-may.jpg';

import type {
  DiscoverCategory,
  ExclusiveOffer,
  GetawayPanoramaItem,
  TravelPackage,
} from '../types/travel';

export const FLASH_SALE_IMAGE = flashSaleImg;

export const FEATURED_PACKAGES: TravelPackage[] = [
  {
    id: 'summer-in-london',
    title: 'Summer in London',
    location: 'London, GB',
    countryCode: 'GB',
    duration: '5 Days | 8 Nights',
    pricePerPerson: 100,
    imageUrl: londonImg,
    imageAlt: 'Tower Bridge in London over the River Thames',
    host: {
      name: 'Travel Online Agency',
      isAgency: true,
      verified: true,
      rating: 5,
    },
    category: 'cultural',
  },
  {
    id: 'historical-korea-featured',
    title: 'Historical Korea',
    location: 'Seoul, Korea',
    countryCode: 'KR',
    duration: '5 Days | 4 Nights',
    pricePerPerson: 100,
    imageUrl: koreaImg,
    imageAlt: 'Traditional Korean royal palace pavilion in Seoul',
    host: {
      name: 'May Green',
      avatarUrl: avatarMayImg,
      verified: true,
      rating: 4.9,
    },
    category: 'cultural',
  },
  {
    id: 'santorini-escape-featured',
    title: 'Santorini Escape',
    location: 'Athens, Greece',
    countryCode: 'GR',
    duration: '6 Days | 5 Nights',
    pricePerPerson: 140,
    imageUrl: greeceImg,
    imageAlt: 'Whitewashed blue dome churches overlooking the sea in Santorini',
    host: {
      name: 'May Green',
      avatarUrl: avatarMayImg,
      verified: true,
      rating: 4.8,
    },
    category: 'romantic',
  },
];

export const DISCOVER_CATEGORIES: DiscoverCategory[] = [
  { id: 'relaxation', label: 'Relaxation' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'romantic', label: 'Romantic' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'family', label: 'Family' },
];

export const EXCLUSIVE_OFFER: ExclusiveOffer = {
  id: 'sf-flights-30',
  headlineTopStart: 'ENJOY',
  headlineTopEnd: 'YOUR LIFE.',
  headlineBottomStart: 'YOU',
  headlineBottomEnd: 'DESERVE IT.',
  subtitleHighlight: '30% OFF',
  subtitleText: 'FLIGHTS TO SAN FRANCISCO.',
  ctaLabel: 'BOOK YOUR TICKETS NOW',
  imageUrl: sanFranciscoImg,
  imageAlt: 'Golden Gate Bridge in San Francisco',
  to: '/offers/sf-flights-30',
};

export const TOP_PACKAGES: TravelPackage[] = [
  {
    id: 'historical-korea',
    title: 'Historical Korea',
    location: 'Seoul, Korea',
    countryCode: 'KR',
    duration: '5 Days | 4 Nights',
    pricePerPerson: 100,
    imageUrl: koreaImg,
    imageAlt: 'Traditional Korean royal palace pavilion surrounded by trees in Seoul',
    host: {
      name: 'May Green',
      avatarUrl: avatarMayImg,
      verified: true,
      rating: 4.9,
    },
    category: 'cultural',
  },
  {
    id: 'coldplay-munich',
    title: 'Coldplay Concert',
    location: 'Munich, Germany',
    countryCode: 'DE',
    eventDate: '25th June',
    pricePerPerson: 100,
    imageUrl: concertImg,
    imageAlt: 'Stadium concert lit up in vibrant purple lights at night',
    host: {
      name: 'Travel Online Agency',
      isAgency: true,
      verified: true,
      rating: 4.8,
    },
    category: 'adventure',
  },
  {
    id: 'summer-in-london-top',
    title: 'Summer in London',
    location: 'London, GB',
    countryCode: 'GB',
    duration: '5 Days | 8 Nights',
    pricePerPerson: 100,
    imageUrl: londonImg,
    imageAlt: 'Tower Bridge in London',
    host: {
      name: 'Travel Online Agency',
      isAgency: true,
      verified: true,
      rating: 5,
    },
    category: 'cultural',
  },
];

export const GETAWAYS_PANORAMA: GetawayPanoramaItem[] = [
  {
    id: 'greece',
    country: 'Greece',
    city: 'Athens',
    countryCode: 'GR',
    packageCount: 13,
    imageUrl: greeceImg,
    imageAlt: 'Santorini blue dome church overlooking the Aegean Sea',
  },
  {
    id: 'thailand',
    country: 'Thailand',
    city: 'Phuket',
    countryCode: 'TH',
    packageCount: 10,
    imageUrl: thailandImg,
    imageAlt: 'Traditional boat on turquoise water in Thailand',
  },
  {
    id: 'france',
    country: 'France',
    city: 'Paris',
    countryCode: 'FR',
    packageCount: 8,
    imageUrl: franceImg,
    imageAlt: 'Eiffel Tower illuminated at sunset in Paris',
  },
];

export const TRENDING_PACKAGES: TravelPackage[] = [
  {
    id: 'summer-in-london',
    title: 'Summer in London',
    location: 'London, GB',
    countryCode: 'GB',
    duration: '5 Days | 8 Nights',
    pricePerPerson: 100,
    imageUrl: londonImg,
    imageAlt: 'Tower Bridge in London over the River Thames',
    host: {
      name: 'Travel Online Agency',
      isAgency: true,
      verified: true,
      rating: 5,
    },
    category: 'cultural',
  },
  {
    id: 'historical-korea',
    title: 'Historical Korea',
    location: 'Seoul, Korea',
    countryCode: 'KR',
    duration: '5 Days | 8 Nights',
    pricePerPerson: 100,
    imageUrl: koreaImg,
    imageAlt: 'Traditional Korean royal palace pavilion in Seoul',
    host: {
      name: 'May Green',
      avatarUrl: avatarMayImg,
      verified: true,
      rating: 4.9,
    },
    category: 'cultural',
  },
  {
    id: 'coldplay-munich',
    title: 'Coldplay Concert',
    location: 'Munich, Germany',
    countryCode: 'DE',
    eventDate: '25th June',
    pricePerPerson: 100,
    imageUrl: concertImg,
    imageAlt: 'Outdoor stadium concert illuminated in purple lights',
    host: {
      name: 'Travel Online Agency',
      isAgency: true,
      verified: true,
      rating: 4.8,
    },
    category: 'adventure',
  },
];
