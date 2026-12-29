import koreaImg from '../assets/images/korea.jpg';
import londonImg from '../assets/images/london.jpg';
import concertImg from '../assets/images/concert.jpg';
import greeceImg from '../assets/images/greece.jpg';
import thailandImg from '../assets/images/thailand.jpg';
import franceImg from '../assets/images/france.jpg';
import sanFranciscoImg from '../assets/images/san-francisco.jpg';
import type { PackageDetail, TravelPackage } from '../types/travel';
import {
  FEATURED_PACKAGES,
  TOP_PACKAGES,
  TRENDING_PACKAGES,
} from './mockData';

const ALL_PACKAGES: TravelPackage[] = [
  ...TOP_PACKAGES,
  ...FEATURED_PACKAGES,
  ...TRENDING_PACKAGES,
];

const PACKAGE_DETAILS_BY_ID: Record<string, PackageDetail> = {
  'historical-korea': {
    id: 'historical-korea',
    gallery: [
      {
        url: koreaImg,
        alt: 'Traditional Korean royal palace pavilion surrounded by trees in Seoul',
      },
      {
        url: thailandImg,
        alt: 'Scenic turquoise getaway destination',
      },
      {
        url: franceImg,
        alt: 'Iconic twilight skyline view',
      },
    ],
    overview:
      'This trip offers a deep dive into Korean culture, combining traditional experiences with modern comforts, all set against the vibrant backdrop of Seoul.',
    flights: [
      'Round-trip from LAX to Seoul Incheon International Airport',
      'Round-trip from LAX to Seoul Incheon International Airport',
    ],
    transportation: 'During the program landmarks',
    accommodations: [
      {
        nightsLabel: '5 nights at',
        hotelName: 'Lotte Hotel Seoul',
        roomType: 'Deluxe Room',
      },
      {
        nightsLabel: '2 nights at',
        hotelName: 'Lotte Hotel Seoul',
        roomType: 'Deluxe Room',
      },
      {
        nightsLabel: '3 nights at',
        hotelName: 'Lotte Hotel Seoul',
        roomType: 'Deluxe Room',
      },
    ],
    meals:
      'Daily breakfast, 2 traditional Korean dinners, and 1 cultural cooking class',
    program: [
      {
        day: 'Day 1: Arrival in Seoul',
        activities: ['Airport transfer to hotel', 'Evening at leisure'],
      },
      {
        day: 'Day 2: Seoul City Tour',
        activities: [
          'Visit Gyeongbokgung Palace, Insadong',
          'Lunch at a traditional Korean restaurant',
          'Evening: N Seoul Tower visit',
        ],
      },
      {
        day: 'Day 3: Cultural Experience',
        activities: [
          'Hanbok wearing experience at Bukchon Hanok',
          'Traditional tea ceremony',
        ],
      },
      {
        day: 'Day 4: Free Day',
        activities: [
          'Explore Seoul at your own pace',
          'Optional: Korean cooking class',
        ],
      },
      {
        day: 'Day 5: Departure',
        activities: [
          'Transfer to Seoul Incheon Airport',
          'Departure from Seoul',
        ],
      },
    ],
    terms: [
      'Free cancellation up to 7 days before the scheduled departure date.',
      'Prices are listed per person based on double occupancy.',
      'Valid passport with at least 6 months remaining validity is required.',
      'Flight timings and hotel room allocation are subject to availability.',
      'Optional activities and personal expenses are not included in the base price.',
    ],
  },
  'summer-in-london': {
    id: 'summer-in-london',
    gallery: [
      {
        url: londonImg,
        alt: 'Tower Bridge in London over the River Thames',
      },
      {
        url: franceImg,
        alt: 'Evening European skyline view',
      },
      {
        url: sanFranciscoImg,
        alt: 'Scenic harbor bridge view',
      },
    ],
    overview:
      'Experience the best of London in summer, from iconic royal landmarks and Thames river cruises to West End evenings and hidden neighborhood cafes.',
    flights: ['Round-trip economy flights to London Heathrow Airport (LHR)'],
    transportation: 'Private airport transfers and Oyster travelcard included',
    accommodations: [
      {
        nightsLabel: '4 nights at',
        hotelName: 'The Savoy London',
        roomType: 'Superior King Room',
      },
      {
        nightsLabel: '4 nights at',
        hotelName: 'Shangri-La The Shard',
        roomType: 'Deluxe City View',
      },
    ],
    meals: 'Daily English breakfast and 1 afternoon tea cruise on the Thames',
    program: [
      {
        day: 'Day 1: Arrival in London',
        activities: ['Airport pickup and check-in', 'Evening walk along South Bank'],
      },
      {
        day: 'Day 2: Iconic Landmarks',
        activities: [
          'Tower of London & Tower Bridge visit',
          'Buckingham Palace & Westminster tour',
          'Sunset Thames river cruise',
        ],
      },
      {
        day: 'Day 3: Museums & Shopping',
        activities: [
          'British Museum guided highlights',
          'Afternoon shopping in Covent Garden & Oxford Street',
        ],
      },
      {
        day: 'Day 4: Leisure Day',
        activities: ['Free day to explore London', 'Optional West End theatre show'],
      },
      {
        day: 'Day 5: Departure',
        activities: ['Hotel check-out', 'Private transfer to Heathrow Airport'],
      },
    ],
    terms: [
      'Free cancellation up to 7 days prior to departure.',
      'UK entry requirements and visas are the traveler’s responsibility.',
      'Prices are quoted per person based on twin/double sharing.',
    ],
  },
  'coldplay-munich': {
    id: 'coldplay-munich',
    gallery: [
      {
        url: concertImg,
        alt: 'Outdoor stadium concert illuminated in vibrant purple lights',
      },
      {
        url: londonImg,
        alt: 'Historic city bridge landmark',
      },
      {
        url: franceImg,
        alt: 'Twilight city skyline',
      },
    ],
    overview:
      'Turn an unforgettable stadium concert night in Munich into a vibrant European weekend getaway complete with VIP event transfers and central stays.',
    flights: ['Round-trip direct flights to Munich International Airport (MUC)'],
    transportation: 'Airport pickup and dedicated stadium shuttle transfers',
    accommodations: [
      {
        nightsLabel: '3 nights at',
        hotelName: 'Bayerischer Hof Munich',
        roomType: 'Executive Room',
      },
    ],
    meals: 'Daily buffet breakfast and welcome Bavarian dinner',
    program: [
      {
        day: 'Day 1: Arrival in Munich',
        activities: ['Transfer to hotel', 'Evening stroll around Marienplatz'],
      },
      {
        day: 'Day 2: Concert Night',
        activities: [
          'Morning visit to English Garden',
          'Evening shuttle to Olympiastadion for Coldplay live concert',
        ],
      },
      {
        day: 'Day 3: Departure',
        activities: ['Relaxed breakfast', 'Transfer to Munich Airport'],
      },
    ],
    terms: [
      'Concert tickets are non-refundable once issued.',
      'Hotel check-in begins at 3:00 PM local time.',
      'Valid Schengen visa may be required depending on nationality.',
    ],
  },
  'santorini-escape-featured': {
    id: 'santorini-escape-featured',
    gallery: [
      {
        url: greeceImg,
        alt: 'Whitewashed blue dome churches overlooking the sea in Santorini',
      },
      {
        url: thailandImg,
        alt: 'Turquoise island lagoon',
      },
      {
        url: franceImg,
        alt: 'Romantic sunset skyline',
      },
    ],
    overview:
      'Unwind across the sunlit cliffs of Santorini with caldera views, private sunset sailing, boutique cave suites, and authentic Mediterranean cuisine.',
    flights: ['Round-trip flights to Santorini (JTR) via Athens'],
    transportation: 'Private island transfers and caldera catamaran tour',
    accommodations: [
      {
        nightsLabel: '5 nights at',
        hotelName: 'Canaves Oia Suites',
        roomType: 'Caldera Sea View Suite',
      },
    ],
    meals: 'Daily breakfast and 1 private sunset seafood dinner',
    program: [
      {
        day: 'Day 1: Arrival in Santorini',
        activities: ['Private transfer to Oia suite', 'Sunset view from terrace'],
      },
      {
        day: 'Day 2: Caldera Cruise',
        activities: [
          'Catamaran sail past Red & White beaches',
          'Swim in volcanic hot springs',
        ],
      },
      {
        day: 'Day 3: Island Exploration',
        activities: ['Fira to Oia scenic walk', 'Local vineyard tasting'],
      },
      {
        day: 'Day 4: Departure',
        activities: ['Leisure morning', 'Airport transfer'],
      },
    ],
    terms: [
      'Free cancellation up to 10 days before travel.',
      'Seasonal sailing schedules may adjust due to weather conditions.',
    ],
  },
};

const ALIAS_MAP: Record<string, string> = {
  'historical-korea-featured': 'historical-korea',
  'summer-in-london-top': 'summer-in-london',
};

export function getPackageWithDetails(id: string | undefined): {
  pkg: TravelPackage;
  detail: PackageDetail;
} | null {
  if (!id) return null;

  const pkg = ALL_PACKAGES.find((item) => item.id === id);
  if (!pkg) return null;

  const canonicalId = ALIAS_MAP[id] ?? id;
  const detail =
    PACKAGE_DETAILS_BY_ID[canonicalId] ??
    PACKAGE_DETAILS_BY_ID['historical-korea'];

  return {
    pkg,
    detail: {
      ...detail,
      id: pkg.id,
      gallery: [
        { url: pkg.imageUrl, alt: pkg.imageAlt },
        ...detail.gallery.filter((img) => img.url !== pkg.imageUrl),
      ],
    },
  };
}
