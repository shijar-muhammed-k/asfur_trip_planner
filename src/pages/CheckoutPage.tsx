import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle2,
    CreditCard,
    Lock,
    MapPin,
    Minus,
    Plane,
    Plus,
    RefreshCw,
    Tag,
    Users,
    X,
} from "lucide-react";
import { get, getApiErrorMessage, post } from "../api/api";
import {
    resolvePackageImageUrl,
    type ApiDeparture,
    type ApiPackage,
    type BookingRequestPayload,
    type BookingResponse,
    type PaymentProvider,
} from "../api/types";
import { DirhamIcon } from "../components/ui/DirhamIcon";
import { useAuth } from "../context/auth";
import "./CheckoutPage.css";

interface CheckoutLocationState {
    pkg?: ApiPackage;
    departure?: ApiDeparture;
}

function parseIsoDate(dateStr: string): Date {
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(Date.UTC(year, (month || 1) - 1, day || 1));
}

function formatDateRange(startDate: string, endDate: string): string {
    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const sameYear = start.getUTCFullYear() === end.getUTCFullYear();

    const startFmt = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: sameYear ? undefined : "numeric",
        timeZone: "UTC",
    }).format(start);

    const endFmt = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    }).format(end);

    return `${startFmt} – ${endFmt}`;
}

function getDurationLabel(startDate: string, endDate: string): string {
    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const nights = Math.round(
        Math.max(0, end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
    );
    const days = nights + 1;
    return `${days} ${days === 1 ? "Day" : "Days"} | ${nights} ${nights === 1 ? "Night" : "Nights"}`;
}

function formatMoney(amount: number): string {
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

export function CheckoutPage() {
    const { packageId, departureId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const navState = location.state as CheckoutLocationState | null;
    const numericDepartureId = Number(departureId);

    const initialPkg =
        navState?.pkg && String(navState.pkg.id) === packageId
            ? navState.pkg
            : null;

    const [pkg, setPkg] = useState<ApiPackage | null>(initialPkg);
    const [isLoading, setIsLoading] = useState(!initialPkg);
    const [loadError, setLoadError] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    const [seats, setSeats] = useState(1);
    const [paymentProvider, setPaymentProvider] =
        useState<PaymentProvider>("stripe");
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [bookingConfirmed, setBookingConfirmed] = useState(false);
    const [confirmationMessage, setConfirmationMessage] = useState("");
    const [confirmedTotal, setConfirmedTotal] = useState<number | null>(null);
    const [confirmedDiscount, setConfirmedDiscount] = useState<number | null>(
        null,
    );

    const retryLoad = useCallback(() => {
        setIsLoading(true);
        setLoadError("");
        setReloadTick((tick) => tick + 1);
    }, []);

    useEffect(() => {
        if (!packageId) return;
        if (initialPkg && reloadTick === 0) return;

        let cancelled = false;

        get<ApiPackage>(`/packages/${packageId}`)
            .then((data) => {
                if (!cancelled) {
                    setPkg(data);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(
                        getApiErrorMessage(
                            err,
                            "Could not load departure details for checkout.",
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
    }, [packageId, initialPkg, reloadTick]);

    const departure = useMemo(() => {
        if (pkg?.departures?.length) {
            const match = pkg.departures.find(
                (d) => d.id === numericDepartureId,
            );
            if (match) return match;
        }
        if (
            navState?.departure &&
            navState.departure.id === numericDepartureId
        ) {
            return navState.departure;
        }
        return undefined;
    }, [pkg, navState, numericDepartureId]);

    const maxSeats = departure ? Math.max(0, departure.available_seat) : 0;
    const isSoldOut = maxSeats <= 0;
    const effectiveSeats = isSoldOut
        ? 0
        : Math.min(Math.max(1, seats), maxSeats);

    const unitPrice =
        typeof departure?.price === "number" && Number.isFinite(departure.price)
            ? departure.price
            : null;
    const totalPrice = unitPrice !== null ? unitPrice * effectiveSeats : null;

    const handleDecreaseSeats = () => {
        setSeats((prev) => Math.max(1, prev - 1));
    };

    const handleIncreaseSeats = () => {
        setSeats((prev) => Math.min(maxSeats, prev + 1));
    };

    const handleApplyCoupon = () => {
        const trimmed = couponInput.trim().toUpperCase();
        if (!trimmed) return;
        setAppliedCoupon(trimmed);
        setCouponInput(trimmed);
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon("");
        setCouponInput("");
    };

    const handleConfirmBooking = async () => {
        if (!departure || isSoldOut || !isAuthenticated) return;

        const finalCoupon = appliedCoupon || couponInput.trim().toUpperCase();
        if (finalCoupon && !appliedCoupon) {
            setAppliedCoupon(finalCoupon);
        }

        setSubmitError("");
        setIsSubmitting(true);
        try {
            const payload: BookingRequestPayload = {
                total_passengers: effectiveSeats,
                payment_provider: paymentProvider,
                ...(finalCoupon ? { coupon_code: finalCoupon } : {}),
            };
            const response = await post<BookingResponse, BookingRequestPayload>(
                `/packages/book/${departure.id}/`,
                payload,
            );

            const paymentUrl = response?.payment_url?.trim();
            if (paymentUrl) {
                try {
                    const parsed = new URL(paymentUrl, window.location.origin);
                    if (
                        response?.id &&
                        !parsed.searchParams.has("booking_id")
                    ) {
                        parsed.searchParams.set(
                            "booking_id",
                            String(response.id),
                        );
                    }
                    if (parsed.origin === window.location.origin) {
                        navigate(
                            `${parsed.pathname}${parsed.search}${parsed.hash}`,
                        );
                        return;
                    }
                    window.location.assign(parsed.toString());
                    return;
                } catch {
                    // Fall through to direct browser redirect
                }
                window.location.assign(paymentUrl);
                return;
            }

            if (typeof response?.total_amount === "number") {
                setConfirmedTotal(response.total_amount);
            } else {
                setConfirmedTotal(totalPrice);
            }
            if (typeof response?.discount_amount === "number") {
                setConfirmedDiscount(response.discount_amount);
            }

            setConfirmationMessage(
                response?.message ||
                    `Your booking for ${effectiveSeats} ${effectiveSeats === 1 ? "seat" : "seats"} has been confirmed.`,
            );
            setBookingConfirmed(true);
        } catch (err) {
            setSubmitError(
                getApiErrorMessage(
                    err,
                    "Could not confirm your booking. Please try again.",
                ),
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <section className="checkout-page">
                <div className="checkout-state" aria-busy="true">
                    <RefreshCw size={24} className="checkout-spin" />
                    <p className="checkout-state__text">
                        Loading checkout details...
                    </p>
                </div>
            </section>
        );
    }

    if (loadError || !pkg || !departure) {
        return (
            <section className="checkout-page">
                <div className="checkout-state" role="alert">
                    <AlertCircle
                        size={32}
                        className="checkout-state__error-icon"
                    />
                    <h1 className="checkout-state__title">
                        Departure not found
                    </h1>
                    <p className="checkout-state__text">
                        {loadError ||
                            "We couldn't find the selected departure for checkout."}
                    </p>
                    <div className="checkout-state__actions">
                        {loadError && (
                            <button
                                type="button"
                                className="checkout-btn checkout-btn--primary"
                                onClick={retryLoad}
                            >
                                <RefreshCw size={15} />
                                <span>Try again</span>
                            </button>
                        )}
                        <Link
                            to={
                                packageId
                                    ? `/packages/${packageId}`
                                    : "/packages"
                            }
                            className="checkout-btn checkout-btn--secondary"
                        >
                            <ArrowLeft size={15} />
                            <span>Back to Package</span>
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const primaryImage = pkg.images?.[0]
        ? resolvePackageImageUrl(pkg.images[0])
        : "";
    const dateRange = formatDateRange(departure.start_date, departure.end_date);
    const durationLabel = getDurationLabel(
        departure.start_date,
        departure.end_date,
    );
    const locationLabel = pkg.destination
        ? `${pkg.destination.destination}${pkg.destination.country?.name ? `, ${pkg.destination.country.name}` : ` (${pkg.destination.country_code})`}`
        : "";

    if (bookingConfirmed) {
        return (
            <section className="checkout-page">
                <div className="checkout-success">
                    <span className="checkout-success__icon">
                        <CheckCircle2 size={32} />
                    </span>
                    <h1 className="checkout-success__title">
                        Booking Confirmed!
                    </h1>
                    <p className="checkout-success__text">
                        {confirmationMessage}
                    </p>

                    <div className="checkout-success__summary">
                        <div className="checkout-summary-row">
                            <span>Package</span>
                            <strong>{pkg.name}</strong>
                        </div>
                        <div className="checkout-summary-row">
                            <span>Travel dates</span>
                            <strong>{dateRange}</strong>
                        </div>
                        <div className="checkout-summary-row">
                            <span>Passengers</span>
                            <strong>
                                {effectiveSeats}{" "}
                                {effectiveSeats === 1 ? "seat" : "seats"}
                            </strong>
                        </div>
                        {appliedCoupon && (
                            <div className="checkout-summary-row">
                                <span>Coupon code</span>
                                <strong className="checkout-coupon-code">
                                    {appliedCoupon}
                                </strong>
                            </div>
                        )}
                        {confirmedDiscount !== null &&
                            confirmedDiscount > 0 && (
                                <div className="checkout-summary-row">
                                    <span>Discount</span>
                                    <strong className="checkout-discount-inline">
                                        -
                                        <DirhamIcon className="checkout-currency-icon" />
                                        <span>
                                            {formatMoney(confirmedDiscount)}
                                        </span>
                                    </strong>
                                </div>
                            )}
                        {confirmedTotal !== null && (
                            <div className="checkout-summary-row checkout-summary-row--total">
                                <span>Total amount</span>
                                <strong className="checkout-price-inline">
                                    <DirhamIcon className="checkout-currency-icon" />
                                    <span>{formatMoney(confirmedTotal)}</span>
                                </strong>
                            </div>
                        )}
                    </div>

                    <div className="checkout-state__actions">
                        <Link
                            to={`/packages/${pkg.id}`}
                            className="checkout-btn checkout-btn--secondary"
                        >
                            Back to Package
                        </Link>
                        <Link
                            to="/packages"
                            className="checkout-btn checkout-btn--primary"
                        >
                            Browse Packages
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="checkout-page">
            <div className="checkout-page__top">
                <Link
                    to={`/packages/${pkg.id}`}
                    className="checkout-page__back"
                >
                    <ArrowLeft size={16} />
                    <span>Back to Package</span>
                </Link>
                <h1 className="checkout-page__title">Checkout</h1>
                <p className="checkout-page__subtitle">
                    Review your selected departure, choose the number of seats,
                    and confirm your booking.
                </p>
            </div>

            <div className="checkout-layout">
                <div className="checkout-main">
                    {/* Package & Departure Summary */}
                    <article className="checkout-card checkout-trip">
                        {primaryImage && (
                            <div className="checkout-trip__media">
                                <img src={primaryImage} alt={pkg.name} />
                            </div>
                        )}

                        <div className="checkout-trip__body">
                            <h2 className="checkout-trip__name">{pkg.name}</h2>

                            {locationLabel && (
                                <p className="checkout-trip__meta">
                                    <MapPin size={15} />
                                    <span>{locationLabel}</span>
                                </p>
                            )}

                            <p className="checkout-trip__meta">
                                <Calendar size={15} />
                                <span>
                                    {dateRange} · {durationLabel}
                                </span>
                            </p>

                            <p className="checkout-trip__meta">
                                <Plane size={15} />
                                <span>
                                    {departure.start_from} →{" "}
                                    {departure.end_from} (
                                    {departure.travel_mode_to}
                                    {departure.travel_mode_from !==
                                    departure.travel_mode_to
                                        ? ` / ${departure.travel_mode_from}`
                                        : ""}
                                    )
                                </span>
                            </p>

                            {departure.stay_place && (
                                <p className="checkout-trip__meta">
                                    <Building2 size={15} />
                                    <span>{departure.stay_place}</span>
                                </p>
                            )}
                        </div>
                    </article>

                    {/* Seat Selection */}
                    <section className="checkout-card">
                        <div className="checkout-seats__header">
                            <div>
                                <h2 className="checkout-card__heading">
                                    Number of Seats
                                </h2>
                                <p className="checkout-card__subtext">
                                    <Users size={14} />
                                    <span>
                                        {maxSeats} of {departure.total_seat}{" "}
                                        seats available
                                    </span>
                                </p>
                            </div>

                            <div
                                className="checkout-stepper"
                                aria-label="Select seats"
                            >
                                <button
                                    type="button"
                                    className="checkout-stepper__btn"
                                    onClick={handleDecreaseSeats}
                                    disabled={
                                        isSoldOut ||
                                        effectiveSeats <= 1 ||
                                        isSubmitting
                                    }
                                    aria-label="Decrease seats"
                                >
                                    <Minus size={16} strokeWidth={2.4} />
                                </button>

                                <span
                                    className="checkout-stepper__value"
                                    aria-live="polite"
                                >
                                    {effectiveSeats}
                                </span>

                                <button
                                    type="button"
                                    className="checkout-stepper__btn"
                                    onClick={handleIncreaseSeats}
                                    disabled={
                                        isSoldOut ||
                                        effectiveSeats >= maxSeats ||
                                        isSubmitting
                                    }
                                    aria-label="Increase seats"
                                >
                                    <Plus size={16} strokeWidth={2.4} />
                                </button>
                            </div>
                        </div>

                        {isSoldOut ? (
                            <p className="checkout-note checkout-note--error">
                                This departure is currently sold out.
                            </p>
                        ) : effectiveSeats >= maxSeats ? (
                            <p className="checkout-note">
                                Maximum limit reached ({maxSeats}{" "}
                                {maxSeats === 1 ? "seat" : "seats"} available
                                for this departure).
                            </p>
                        ) : null}
                    </section>

                    {!isAuthenticated && (
                        <div className="checkout-auth-banner" role="status">
                            <Lock size={18} />
                            <div className="checkout-auth-banner__content">
                                <strong>Sign in required</strong>
                                <span>
                                    Please log in to confirm your booking.
                                </span>
                            </div>
                            <Link
                                to="/login"
                                state={{ from: location.pathname }}
                                className="checkout-btn checkout-btn--secondary"
                            >
                                Log in
                            </Link>
                        </div>
                    )}
                </div>

                {/* Sticky Price Summary */}
                <aside className="checkout-aside">
                    <div className="checkout-card checkout-summary">
                        <h2 className="checkout-card__heading">
                            Price Summary
                        </h2>

                        {/* Coupon Code */}
                        <div className="checkout-coupon">
                            <label
                                htmlFor="checkout-coupon-input"
                                className="checkout-coupon__label"
                            >
                                <Tag size={14} />
                                <span>Coupon code</span>
                            </label>

                            <div className="checkout-coupon__row">
                                <input
                                    id="checkout-coupon-input"
                                    type="text"
                                    className="checkout-coupon__input"
                                    placeholder="Enter coupon code"
                                    value={couponInput}
                                    onChange={(e) => {
                                        setCouponInput(e.target.value);
                                        if (appliedCoupon) setAppliedCoupon("");
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            handleApplyCoupon();
                                        }
                                    }}
                                    disabled={isSubmitting || isSoldOut}
                                />
                                {appliedCoupon ? (
                                    <button
                                        type="button"
                                        className="checkout-coupon__remove-btn"
                                        onClick={handleRemoveCoupon}
                                        aria-label="Remove coupon code"
                                        disabled={isSubmitting}
                                    >
                                        <X size={16} />
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="checkout-coupon__apply-btn"
                                        onClick={handleApplyCoupon}
                                        disabled={
                                            !couponInput.trim() ||
                                            isSubmitting ||
                                            isSoldOut
                                        }
                                    >
                                        Apply
                                    </button>
                                )}
                            </div>

                            {appliedCoupon && (
                                <p className="checkout-coupon__applied">
                                    Coupon <strong>{appliedCoupon}</strong> will
                                    be sent with your booking.
                                </p>
                            )}
                        </div>

                        <div className="checkout-summary__rows">
                            <div className="checkout-summary-row">
                                <span>Price per seat</span>
                                {unitPrice !== null ? (
                                    <strong className="checkout-price-inline">
                                        <DirhamIcon className="checkout-currency-icon" />
                                        <span>{formatMoney(unitPrice)}</span>
                                    </strong>
                                ) : (
                                    <span className="checkout-price-muted">
                                        Pending
                                    </span>
                                )}
                            </div>

                            <div className="checkout-summary-row">
                                <span>Seats</span>
                                <strong>× {effectiveSeats}</strong>
                            </div>

                            {appliedCoupon && (
                                <div className="checkout-summary-row">
                                    <span>Coupon</span>
                                    <strong className="checkout-coupon-code">
                                        {appliedCoupon}
                                    </strong>
                                </div>
                            )}

                            <div className="checkout-summary-row checkout-summary-row--total">
                                <span>Total amount</span>
                                {totalPrice !== null ? (
                                    <strong className="checkout-price-inline checkout-price-total">
                                        <DirhamIcon className="checkout-currency-icon" />
                                        <span>{formatMoney(totalPrice)}</span>
                                    </strong>
                                ) : (
                                    <span className="checkout-price-muted">
                                        Pending price from API
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Payment Provider */}
                        <div className="checkout-provider">
                            <span
                                id="checkout-provider-label"
                                className="checkout-provider__label"
                            >
                                <CreditCard size={14} />
                                <span>Payment provider</span>
                            </span>

                            <div
                                className="checkout-provider__grid"
                                role="radiogroup"
                                aria-labelledby="checkout-provider-label"
                            >
                                <button
                                    type="button"
                                    role="radio"
                                    aria-checked={paymentProvider === "stripe"}
                                    className={`checkout-provider__option checkout-provider__option--stripe ${
                                        paymentProvider === "stripe"
                                            ? "checkout-provider__option--active"
                                            : ""
                                    }`}
                                    onClick={() => setPaymentProvider("stripe")}
                                    disabled={isSubmitting || isSoldOut}
                                >
                                    <span className="checkout-provider__name">
                                        Stripe
                                    </span>
                                    <span className="checkout-provider__desc">
                                        Card checkout
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    role="radio"
                                    aria-checked={
                                        paymentProvider === "razorpay"
                                    }
                                    className={`checkout-provider__option checkout-provider__option--razorpay ${
                                        paymentProvider === "razorpay"
                                            ? "checkout-provider__option--active"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        setPaymentProvider("razorpay")
                                    }
                                    disabled={isSubmitting || isSoldOut}
                                >
                                    <span className="checkout-provider__name">
                                        Razorpay
                                    </span>
                                    <span className="checkout-provider__desc">
                                        Card / UPI / Bank
                                    </span>
                                </button>
                            </div>
                        </div>

                        {submitError && (
                            <div className="checkout-alert-error" role="alert">
                                <AlertCircle size={16} />
                                <span>{submitError}</span>
                            </div>
                        )}

                        <button
                            type="button"
                            className="checkout-btn checkout-btn--primary checkout-summary__cta"
                            onClick={() => void handleConfirmBooking()}
                            disabled={
                                isSoldOut || !isAuthenticated || isSubmitting
                            }
                        >
                            {isSoldOut
                                ? "Sold Out"
                                : isSubmitting
                                  ? "Confirming booking..."
                                  : "Confirm Booking"}
                        </button>
                    </div>
                </aside>
            </div>
        </section>
    );
}
