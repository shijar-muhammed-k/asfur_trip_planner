export interface ItineraryDraft {
  uid: string;
  day_sequence: string;
  description: string;
}

export interface DepartureDraft {
  uid: string;
  price: string;
  start_date: string;
  end_date: string;
  start_from: string;
  end_from: string;
  total_seat: string;
  available_seat: string;
  stay_place: string;
  travel_mode_to: string;
  travel_mode_from: string;
  itineraries: ItineraryDraft[];
}

let uidCounter = 0;

function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now()}-${uidCounter}`;
}

export function createEmptyItinerary(daySequence = 1): ItineraryDraft {
  return {
    uid: nextUid('itin'),
    day_sequence: String(daySequence),
    description: '',
  };
}

export function createEmptyDeparture(defaultEndFrom = ''): DepartureDraft {
  return {
    uid: nextUid('dep'),
    price: '',
    start_date: '',
    end_date: '',
    start_from: '',
    end_from: defaultEndFrom,
    total_seat: '',
    available_seat: '',
    stay_place: '',
    travel_mode_to: '',
    travel_mode_from: '',
    itineraries: [createEmptyItinerary(1)],
  };
}
