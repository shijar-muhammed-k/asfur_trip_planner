import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  List,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  createEmptyDeparture,
  createEmptyItinerary,
  type DepartureDraft,
} from './departureDrafts';
import './DeparturesBuilder.css';

const TRAVEL_MODE_SUGGESTIONS = [
  'Coach',
  'Flight + transfer',
  'Flight',
  'Minibus',
  'Private car',
  'Train',
  'Ferry',
];

function getDurationLabel(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return 'Invalid dates';
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const days = nights + 1;
  return `${days} ${days === 1 ? 'Day' : 'Days'} | ${nights} ${nights === 1 ? 'Night' : 'Nights'}`;
}

interface DeparturesBuilderProps {
  departures: DepartureDraft[];
  onChange: (next: DepartureDraft[]) => void;
  defaultEndFrom?: string;
  disabled?: boolean;
}

export function DeparturesBuilder({
  departures,
  onChange,
  defaultEndFrom = '',
  disabled = false,
}: DeparturesBuilderProps) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const toggleCollapse = (uid: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) {
        next.delete(uid);
      } else {
        next.add(uid);
      }
      return next;
    });
  };

  const handleAddDeparture = () => {
    onChange([...departures, createEmptyDeparture(defaultEndFrom)]);
  };

  const handleRemoveDeparture = (uid: string) => {
    onChange(departures.filter((dep) => dep.uid !== uid));
    setCollapsedIds((prev) => {
      if (!prev.has(uid)) return prev;
      const next = new Set(prev);
      next.delete(uid);
      return next;
    });
  };

  const updateDeparture = <K extends keyof DepartureDraft>(
    uid: string,
    field: K,
    value: DepartureDraft[K],
  ) => {
    onChange(
      departures.map((dep) =>
        dep.uid === uid ? { ...dep, [field]: value } : dep,
      ),
    );
  };

  const handleAddItinerary = (depUid: string) => {
    onChange(
      departures.map((dep) => {
        if (dep.uid !== depUid) return dep;
        const maxDay = dep.itineraries.reduce((max, item) => {
          const parsed = Number.parseInt(item.day_sequence, 10);
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 0);
        return {
          ...dep,
          itineraries: [...dep.itineraries, createEmptyItinerary(maxDay + 1)],
        };
      }),
    );
  };

  const handleUpdateItinerary = (
    depUid: string,
    itinUid: string,
    field: 'day_sequence' | 'description',
    value: string,
  ) => {
    onChange(
      departures.map((dep) => {
        if (dep.uid !== depUid) return dep;
        return {
          ...dep,
          itineraries: dep.itineraries.map((item) =>
            item.uid === itinUid ? { ...item, [field]: value } : item,
          ),
        };
      }),
    );
  };

  const handleRemoveItinerary = (depUid: string, itinUid: string) => {
    onChange(
      departures.map((dep) => {
        if (dep.uid !== depUid) return dep;
        return {
          ...dep,
          itineraries: dep.itineraries.filter((item) => item.uid !== itinUid),
        };
      }),
    );
  };

  return (
    <div className="dep-builder">
      <datalist id="travel-mode-options">
        {TRAVEL_MODE_SUGGESTIONS.map((mode) => (
          <option key={mode} value={mode} />
        ))}
      </datalist>

      <div className="dep-builder__header">
        <div>
          <h2 className="dep-builder__title">Departures &amp; Itineraries</h2>
          <p className="dep-builder__subtitle">
            Add departure schedules, seats, accommodation, travel modes, and
            day-by-day itineraries.
          </p>
        </div>

        <button
          type="button"
          className="dep-builder__add-btn"
          onClick={handleAddDeparture}
          disabled={disabled}
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Add Departure</span>
        </button>
      </div>

      {departures.length === 0 ? (
        <div className="dep-builder__empty">
          <Calendar size={20} />
          <span>
            No departures added. Click <strong>Add Departure</strong> to add
            dates and itinerary days.
          </span>
        </div>
      ) : (
        <div className="dep-builder__list">
          {departures.map((dep, depIndex) => {
            const isCollapsed = collapsedIds.has(dep.uid);
            const durationLabel = getDurationLabel(dep.start_date, dep.end_date);

            return (
              <div key={dep.uid} className="dep-card">
                <div className="dep-card__header">
                  <button
                    type="button"
                    className="dep-card__toggle"
                    onClick={() => toggleCollapse(dep.uid)}
                    aria-expanded={!isCollapsed}
                  >
                    <Calendar size={16} className="dep-card__header-icon" />
                    <span className="dep-card__heading">
                      Departure {depIndex + 1}
                    </span>
                    {durationLabel && (
                      <span
                        className={`dep-card__pill ${
                          durationLabel === 'Invalid dates'
                            ? 'dep-card__pill--error'
                            : ''
                        }`}
                      >
                        {durationLabel}
                      </span>
                    )}
                    {isCollapsed ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronUp size={16} />
                    )}
                  </button>

                  <button
                    type="button"
                    className="dep-card__remove-btn"
                    onClick={() => handleRemoveDeparture(dep.uid)}
                    aria-label={`Remove Departure ${depIndex + 1}`}
                    disabled={disabled}
                  >
                    <Trash2 size={15} />
                    <span>Remove</span>
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="dep-card__body">
                    <div className="dep-grid">
                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-start-date-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Start date <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-start-date-${dep.uid}`}
                          type="date"
                          className="add-pkg-input"
                          value={dep.start_date}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'start_date', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-end-date-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          End date <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-end-date-${dep.uid}`}
                          type="date"
                          min={dep.start_date || undefined}
                          className="add-pkg-input"
                          value={dep.end_date}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'end_date', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-start-from-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Departure from{' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-start-from-${dep.uid}`}
                          type="text"
                          className="add-pkg-input"
                          placeholder="e.g. Sharjah"
                          value={dep.start_from}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'start_from', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-end-from-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Arrival city / End location{' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-end-from-${dep.uid}`}
                          type="text"
                          className="add-pkg-input"
                          placeholder="e.g. Dubai"
                          value={dep.end_from}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'end_from', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-mode-to-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Travel mode (outbound){' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-mode-to-${dep.uid}`}
                          type="text"
                          list="travel-mode-options"
                          className="add-pkg-input"
                          placeholder="e.g. Coach, Flight + transfer"
                          value={dep.travel_mode_to}
                          onChange={(e) =>
                            updateDeparture(
                              dep.uid,
                              'travel_mode_to',
                              e.target.value,
                            )
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-mode-from-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Travel mode (return){' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-mode-from-${dep.uid}`}
                          type="text"
                          list="travel-mode-options"
                          className="add-pkg-input"
                          placeholder="e.g. Coach, Flight + transfer"
                          value={dep.travel_mode_from}
                          onChange={(e) =>
                            updateDeparture(
                              dep.uid,
                              'travel_mode_from',
                              e.target.value,
                            )
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field dep-grid__full">
                        <label
                          htmlFor={`dep-stay-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Stay place / Accommodation{' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-stay-${dep.uid}`}
                          type="text"
                          className="add-pkg-input"
                          placeholder="e.g. Sunbird Inn, Dubai"
                          value={dep.stay_place}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'stay_place', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="add-pkg-field">
                        <label
                          htmlFor={`dep-price-${dep.uid}`}
                          className="add-pkg-field__label"
                        >
                          Price per person{' '}
                          <span className="add-pkg-required">*</span>
                        </label>
                        <input
                          id={`dep-price-${dep.uid}`}
                          type="number"
                          min="0"
                          step="0.01"
                          className="add-pkg-input"
                          placeholder="e.g. 1200"
                          value={dep.price}
                          onChange={(e) =>
                            updateDeparture(dep.uid, 'price', e.target.value)
                          }
                          disabled={disabled}
                        />
                      </div>

                      <div className="dep-seats-pair">
                        <div className="add-pkg-field">
                          <label
                            htmlFor={`dep-total-seat-${dep.uid}`}
                            className="add-pkg-field__label"
                          >
                            Total seats{' '}
                            <span className="add-pkg-required">*</span>
                          </label>
                          <input
                            id={`dep-total-seat-${dep.uid}`}
                            type="number"
                            min="1"
                            step="1"
                            className="add-pkg-input"
                            placeholder="20"
                            value={dep.total_seat}
                            onChange={(e) =>
                              updateDeparture(
                                dep.uid,
                                'total_seat',
                                e.target.value,
                              )
                            }
                            disabled={disabled}
                          />
                        </div>

                        <div className="add-pkg-field">
                          <label
                            htmlFor={`dep-avail-seat-${dep.uid}`}
                            className="add-pkg-field__label"
                          >
                            Available seats{' '}
                            <span className="add-pkg-required">*</span>
                          </label>
                          <input
                            id={`dep-avail-seat-${dep.uid}`}
                            type="number"
                            min="0"
                            step="1"
                            max={dep.total_seat || undefined}
                            className="add-pkg-input"
                            placeholder="15"
                            value={dep.available_seat}
                            onChange={(e) =>
                              updateDeparture(
                                dep.uid,
                                'available_seat',
                                e.target.value,
                              )
                            }
                            disabled={disabled}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Itineraries */}
                    <div className="itin-section">
                      <div className="itin-section__header">
                        <span className="itin-section__title">
                          <List size={15} />
                          <span>Itineraries ({dep.itineraries.length})</span>
                        </span>
                        <button
                          type="button"
                          className="add-pkg-link-btn"
                          onClick={() => handleAddItinerary(dep.uid)}
                          disabled={disabled}
                        >
                          <Plus size={14} />
                          <span>Add Day</span>
                        </button>
                      </div>

                      {dep.itineraries.length === 0 ? (
                        <p className="itin-section__empty">
                          No itinerary days added for this departure yet.
                        </p>
                      ) : (
                        <div className="itin-list">
                          {dep.itineraries.map((item, itinIndex) => (
                            <div key={item.uid} className="itin-row">
                              <div className="itin-row__day">
                                <label
                                  htmlFor={`itin-day-${item.uid}`}
                                  className="itin-row__label"
                                >
                                  Day #
                                </label>
                                <input
                                  id={`itin-day-${item.uid}`}
                                  type="number"
                                  min="1"
                                  step="1"
                                  className="add-pkg-input itin-row__day-input"
                                  value={item.day_sequence}
                                  onChange={(e) =>
                                    handleUpdateItinerary(
                                      dep.uid,
                                      item.uid,
                                      'day_sequence',
                                      e.target.value,
                                    )
                                  }
                                  disabled={disabled}
                                />
                              </div>

                              <div className="itin-row__desc">
                                <label
                                  htmlFor={`itin-desc-${item.uid}`}
                                  className="itin-row__label"
                                >
                                  Description{' '}
                                  <span className="add-pkg-required">*</span>
                                </label>
                                <textarea
                                  id={`itin-desc-${item.uid}`}
                                  rows={2}
                                  className="add-pkg-textarea itin-row__textarea"
                                  placeholder={`Activities and plan for Day ${item.day_sequence || itinIndex + 1}...`}
                                  value={item.description}
                                  onChange={(e) =>
                                    handleUpdateItinerary(
                                      dep.uid,
                                      item.uid,
                                      'description',
                                      e.target.value,
                                    )
                                  }
                                  disabled={disabled}
                                />
                              </div>

                              <button
                                type="button"
                                className="itin-row__remove"
                                onClick={() =>
                                  handleRemoveItinerary(dep.uid, item.uid)
                                }
                                aria-label={`Remove itinerary day ${item.day_sequence || itinIndex + 1}`}
                                disabled={disabled}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
