import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Globe,
    Lock,
    MapPin,
    Plus,
    RefreshCw,
    ShieldAlert,
    Trash2,
    UploadCloud,
} from "lucide-react";
import { get, getApiErrorMessage, post } from "../api/api";
import {
    extractDestinationOptions,
    normalizePackagesResponse,
    type CreateDeparturePayload,
    type CreatePackageResponse,
    type DestinationOption,
    type PackagesApiResponse,
} from "../api/types";
import { DeparturesBuilder } from "../components/packages/DeparturesBuilder";
import {
    createEmptyDeparture,
    type DepartureDraft,
} from "../components/packages/departureDrafts";
import { useAuth } from "../context/auth";
import "./AddPackagePage.css";

interface SelectedImageFile {
    id: string;
    file: File;
    previewUrl: string;
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileKey(file: File): string {
    return `${file.name}-${file.size}-${file.lastModified}`;
}

export function AddPackagePage() {
    const { user, isAuthenticated } = useAuth();
    const isProvider = isAuthenticated && user?.role === "provider";

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const imageFilesRef = useRef<SelectedImageFile[]>([]);

    const [destinations, setDestinations] = useState<DestinationOption[]>([]);
    const [isLoadingDestinations, setIsLoadingDestinations] =
        useState(isProvider);
    const [destinationsError, setDestinationsError] = useState("");
    const [destinationsTick, setDestinationsTick] = useState(0);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");
    const [destinationSearch, setDestinationSearch] = useState("");
    const [destinationId, setDestinationId] = useState("");
    const [selectedImages, setSelectedImages] = useState<SelectedImageFile[]>(
        [],
    );
    const [departures, setDepartures] = useState<DepartureDraft[]>(() => [
        createEmptyDeparture(),
    ]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Keep a ref of current files so unmount cleanup revokes all active preview URLs
    useEffect(() => {
        imageFilesRef.current = selectedImages;
    }, [selectedImages]);

    useEffect(() => {
        return () => {
            for (const item of imageFilesRef.current) {
                URL.revokeObjectURL(item.previewUrl);
            }
        };
    }, []);

    const loadDestinations = useCallback(() => {
        setIsLoadingDestinations(true);
        setDestinationsError("");
        setDestinationsTick((tick) => tick + 1);
    }, []);

    useEffect(() => {
        if (!isProvider) return;
        let cancelled = false;

        get<PackagesApiResponse>("/packages/", {
            params: { page: 1, limit: 24 },
        })
            .then((response) => {
                if (!cancelled) {
                    const packages = normalizePackagesResponse(response);
                    setDestinations(extractDestinationOptions(packages));
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setDestinationsError(
                        getApiErrorMessage(
                            err,
                            "Could not load allowed destinations from the backend.",
                        ),
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoadingDestinations(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [isProvider, destinationsTick]);

    const countries = useMemo(() => {
        const map = new Map<string, string>();
        for (const dest of destinations) {
            if (!map.has(dest.countryCode)) {
                map.set(dest.countryCode, dest.countryName);
            }
        }
        return Array.from(map.entries())
            .map(([code, countryName]) => ({ code, name: countryName }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [destinations]);

    // Only show destinations belonging to the single selected country
    const countryDestinations = useMemo(() => {
        if (!selectedCountry) return [];
        const q = destinationSearch.trim().toLowerCase();
        return destinations.filter((dest) => {
            if (dest.countryCode !== selectedCountry) return false;
            if (!q) return true;
            return dest.destination.toLowerCase().includes(q);
        });
    }, [destinations, selectedCountry, destinationSearch]);

    const selectedDestination = useMemo(
        () => destinations.find((d) => d.id === destinationId) ?? null,
        [destinations, destinationId],
    );

    const selectedCountryName = useMemo(
        () => countries.find((c) => c.code === selectedCountry)?.name ?? "",
        [countries, selectedCountry],
    );

    const clearSelectedImages = () => {
        setSelectedImages((prev) => {
            for (const item of prev) {
                URL.revokeObjectURL(item.previewUrl);
            }
            return [];
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        setSubmitError("");
        const files = Array.from(event.target.files ?? []);
        if (files.length === 0) return;

        const nonImage = files.find((file) => !file.type.startsWith("image/"));
        if (nonImage) {
            setSubmitError(`"${nonImage.name}" is not a valid image file.`);
            event.target.value = "";
            return;
        }

        setSelectedImages((prev) => {
            const existingKeys = new Set(prev.map((item) => item.id));
            const next = [...prev];

            for (const file of files) {
                const key = getFileKey(file);
                if (existingKeys.has(key)) continue;
                existingKeys.add(key);
                next.push({
                    id: key,
                    file,
                    previewUrl: URL.createObjectURL(file),
                });
            }

            return next;
        });

        event.target.value = "";
    };

    const handleRemoveImage = (id: string) => {
        setSelectedImages((prev) => {
            const target = prev.find((item) => item.id === id);
            if (target) {
                URL.revokeObjectURL(target.previewUrl);
            }
            return prev.filter((item) => item.id !== id);
        });
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitError("");
        setSuccessMessage("");

        const trimmedName = name.trim();
        const trimmedDescription = description.trim();

        if (!trimmedName) {
            setSubmitError("Please enter a package name.");
            return;
        }

        if (trimmedName.length > 255) {
            setSubmitError("Package name must be 255 characters or fewer.");
            return;
        }

        if (!trimmedDescription) {
            setSubmitError("Please enter a package description.");
            return;
        }

        if (!selectedCountry) {
            setSubmitError("Please select one country for this package.");
            return;
        }

        if (!destinationId || !selectedDestination) {
            setSubmitError(
                "Please select a destination within the chosen country.",
            );
            return;
        }

        if (selectedDestination.countryCode !== selectedCountry) {
            setSubmitError(
                "Only one country is allowed per package. Please select a destination in the selected country.",
            );
            return;
        }

        if (selectedImages.length === 0) {
            setSubmitError("Please upload at least one package image.");
            return;
        }

        const departuresPayload: CreateDeparturePayload[] = [];
        for (let i = 0; i < departures.length; i += 1) {
            const dep = departures[i];
            const depLabel = `Departure ${i + 1}`;

            if (!dep.start_date || !dep.end_date) {
                setSubmitError(
                    `${depLabel}: Please select both start and end dates.`,
                );
                return;
            }

            if (dep.end_date < dep.start_date) {
                setSubmitError(
                    `${depLabel}: End date must be on or after the start date.`,
                );
                return;
            }

            const startFrom = dep.start_from.trim();
            const endFrom = dep.end_from.trim();
            const stayPlace = dep.stay_place.trim();
            const travelModeTo = dep.travel_mode_to.trim();
            const travelModeFrom = dep.travel_mode_from.trim();

            if (!startFrom || !endFrom) {
                setSubmitError(
                    `${depLabel}: Please enter both departure from and arrival city.`,
                );
                return;
            }

            if (!travelModeTo || !travelModeFrom) {
                setSubmitError(
                    `${depLabel}: Please enter both outbound and return travel modes.`,
                );
                return;
            }

            if (!stayPlace) {
                setSubmitError(`${depLabel}: Please enter the stay place.`);
                return;
            }

            const price = Number(dep.price);
            if (
                dep.price.trim() === "" ||
                !Number.isFinite(price) ||
                price < 0
            ) {
                setSubmitError(
                    `${depLabel}: Please enter a valid non-negative price.`,
                );
                return;
            }

            const totalSeat = Number(dep.total_seat);
            if (!Number.isInteger(totalSeat) || totalSeat < 1) {
                setSubmitError(
                    `${depLabel}: Total seats must be a whole number of at least 1.`,
                );
                return;
            }

            const availableSeat = Number(dep.available_seat);
            if (
                dep.available_seat.trim() === "" ||
                !Number.isInteger(availableSeat) ||
                availableSeat < 0 ||
                availableSeat > totalSeat
            ) {
                setSubmitError(
                    `${depLabel}: Available seats must be between 0 and ${totalSeat}.`,
                );
                return;
            }

            const itinerariesPayload = [];
            for (let j = 0; j < dep.itineraries.length; j += 1) {
                const itin = dep.itineraries[j];
                const daySeq = Number(itin.day_sequence);
                const itinDesc = itin.description.trim();

                if (!Number.isInteger(daySeq) || daySeq < 1) {
                    setSubmitError(
                        `${depLabel}, Itinerary #${j + 1}: Day number must be at least 1.`,
                    );
                    return;
                }

                if (!itinDesc) {
                    setSubmitError(
                        `${depLabel}, Day ${daySeq}: Please enter an itinerary description.`,
                    );
                    return;
                }

                itinerariesPayload.push({
                    day_sequence: daySeq,
                    description: itinDesc,
                });
            }

            departuresPayload.push({
                price,
                start_date: dep.start_date,
                end_date: dep.end_date,
                start_from: startFrom,
                end_from: endFrom,
                total_seat: totalSeat,
                available_seat: availableSeat,
                stay_place: stayPlace,
                travel_mode_to: travelModeTo,
                travel_mode_from: travelModeFrom,
                destination_id: destinationId,
                itineraries: itinerariesPayload,
            });
        }

        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("description", trimmedDescription);
        formData.append("destination_id", destinationId);
        for (const item of selectedImages) {
            formData.append("images", item.file);
        }
        if (departuresPayload.length > 0) {
            formData.append("departures", JSON.stringify(departuresPayload));
        }

        setIsSubmitting(true);
        try {
            const response = await post<CreatePackageResponse, FormData>(
                "/packages/",
                formData,
            );

            setSuccessMessage(
                response?.message ||
                    `Package "${trimmedName}" was created successfully.`,
            );
            setName("");
            setDescription("");
            setSelectedCountry("");
            setDestinationSearch("");
            setDestinationId("");
            setDepartures([createEmptyDeparture()]);
            clearSelectedImages();
        } catch (err) {
            setSubmitError(
                getApiErrorMessage(
                    err,
                    "Failed to create package. Please try again.",
                ),
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <section className="add-pkg-page">
                <div className="add-pkg-guard">
                    <span className="add-pkg-guard__icon">
                        <Lock size={26} />
                    </span>
                    <h1 className="add-pkg-guard__title">
                        Provider sign-in required
                    </h1>
                    <p className="add-pkg-guard__text">
                        Please log in with a provider account to create and
                        publish new travel packages.
                    </p>
                    <div className="add-pkg-guard__actions">
                        <Link
                            to="/login"
                            state={{ from: "/packages/add" }}
                            className="add-pkg-btn add-pkg-btn--primary"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/packages"
                            className="add-pkg-btn add-pkg-btn--secondary"
                        >
                            Browse Packages
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    if (user?.role !== "provider") {
        return (
            <section className="add-pkg-page">
                <div className="add-pkg-guard">
                    <span className="add-pkg-guard__icon add-pkg-guard__icon--warn">
                        <ShieldAlert size={26} />
                    </span>
                    <h1 className="add-pkg-guard__title">
                        Provider access only
                    </h1>
                    <p className="add-pkg-guard__text">
                        Your account role is{" "}
                        <strong>{user?.role ?? "customer"}</strong>. Only
                        provider accounts can add new travel packages.
                    </p>
                    <div className="add-pkg-guard__actions">
                        <Link
                            to="/packages"
                            className="add-pkg-btn add-pkg-btn--primary"
                        >
                            View All Packages
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="add-pkg-page">
            <div className="add-pkg-page__top">
                <Link to="/packages" className="add-pkg-page__back">
                    <ArrowLeft size={16} />
                    <span>Back to Packages</span>
                </Link>

                <header className="add-pkg-page__header">
                    <span className="add-pkg-page__badge">Provider</span>
                    <h1 className="add-pkg-page__title">Add New Package</h1>
                    <p className="add-pkg-page__subtitle">
                        Create a travel package for a single country using name,
                        description, destination, and uploaded image files.
                    </p>
                </header>
            </div>

            <form className="add-pkg-form" onSubmit={handleSubmit} noValidate>
                {submitError && (
                    <div
                        className="add-pkg-alert add-pkg-alert--error"
                        role="alert"
                    >
                        <AlertCircle size={18} />
                        <span>{submitError}</span>
                    </div>
                )}

                {successMessage && (
                    <div
                        className="add-pkg-alert add-pkg-alert--success"
                        role="status"
                    >
                        <CheckCircle2 size={18} />
                        <span>
                            {successMessage}{" "}
                            <Link
                                to="/packages"
                                className="add-pkg-alert__link"
                            >
                                View packages
                            </Link>
                        </span>
                    </div>
                )}

                {/* Package Name */}
                <div className="add-pkg-field">
                    <div className="add-pkg-field__label-row">
                        <label
                            htmlFor="pkg-name"
                            className="add-pkg-field__label"
                        >
                            Package name{" "}
                            <span className="add-pkg-required">*</span>
                        </label>
                        <span className="add-pkg-field__hint">
                            {name.length}/255
                        </span>
                    </div>
                    <input
                        id="pkg-name"
                        type="text"
                        maxLength={255}
                        className="add-pkg-input"
                        placeholder="e.g. Dubai Weekend Escape"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={isSubmitting}
                    />
                </div>

                {/* Description */}
                <div className="add-pkg-field">
                    <label
                        htmlFor="pkg-description"
                        className="add-pkg-field__label"
                    >
                        Description <span className="add-pkg-required">*</span>
                    </label>
                    <textarea
                        id="pkg-description"
                        rows={4}
                        className="add-pkg-textarea"
                        placeholder="Describe what travelers can expect in this package..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={isSubmitting}
                    />
                </div>

                {/* Country (single country only) */}
                <div className="add-pkg-field">
                    <div className="add-pkg-field__label-row">
                        <label
                            htmlFor="pkg-country"
                            className="add-pkg-field__label"
                        >
                            Country <span className="add-pkg-required">*</span>
                        </label>
                        <span className="add-pkg-rule-pill">
                            <Globe size={12} />
                            <span>1 country per package</span>
                        </span>
                    </div>

                    {destinationsError && (
                        <p className="add-pkg-inline-error" role="alert">
                            {destinationsError}
                        </p>
                    )}

                    <select
                        id="pkg-country"
                        className="add-pkg-select"
                        value={selectedCountry}
                        onChange={(e) => {
                            setSelectedCountry(e.target.value);
                            setDestinationSearch("");
                            setDestinationId("");
                        }}
                        disabled={isLoadingDestinations || isSubmitting}
                    >
                        <option value="">
                            {isLoadingDestinations
                                ? "Loading allowed countries..."
                                : `Select one country (${countries.length} available)`}
                        </option>
                        {countries.map((country) => (
                            <option key={country.code} value={country.code}>
                                {country.name} ({country.code})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Destination (restricted to selected country) */}
                <div className="add-pkg-field">
                    <div className="add-pkg-field__label-row">
                        <label
                            htmlFor="pkg-destination"
                            className="add-pkg-field__label"
                        >
                            Destination{" "}
                            <span className="add-pkg-required">*</span>
                        </label>
                        <button
                            type="button"
                            className="add-pkg-link-btn"
                            onClick={() => loadDestinations()}
                            disabled={isLoadingDestinations || isSubmitting}
                        >
                            <RefreshCw
                                size={13}
                                className={
                                    isLoadingDestinations
                                        ? "add-pkg-spin"
                                        : undefined
                                }
                            />
                            <span>Reload list</span>
                        </button>
                    </div>

                    <input
                        type="search"
                        className="add-pkg-input"
                        placeholder={
                            selectedCountry
                                ? `Search destinations in ${selectedCountryName}...`
                                : "Select a country first"
                        }
                        value={destinationSearch}
                        onChange={(e) => setDestinationSearch(e.target.value)}
                        aria-label="Filter destinations by name"
                        disabled={
                            !selectedCountry ||
                            isLoadingDestinations ||
                            isSubmitting
                        }
                    />

                    <select
                        id="pkg-destination"
                        className="add-pkg-select"
                        value={destinationId}
                        onChange={(e) => setDestinationId(e.target.value)}
                        disabled={
                            !selectedCountry ||
                            isLoadingDestinations ||
                            isSubmitting
                        }
                    >
                        <option value="">
                            {!selectedCountry
                                ? "Choose a country above first"
                                : isLoadingDestinations
                                  ? "Loading allowed destinations..."
                                  : countryDestinations.length === 0
                                    ? "No destinations match filter"
                                    : `Select a destination in ${selectedCountryName} (${countryDestinations.length})`}
                        </option>
                        {countryDestinations.map((dest) => (
                            <option key={dest.id} value={dest.id}>
                                {dest.destination} ({dest.countryCode})
                            </option>
                        ))}
                    </select>

                    {selectedDestination && (
                        <p className="add-pkg-selected-dest">
                            <MapPin size={13} />
                            <span>
                                Selected:{" "}
                                <strong>
                                    {selectedDestination.destination},{" "}
                                    {selectedDestination.countryName}
                                </strong>{" "}
                                (<code>{selectedDestination.id}</code>)
                            </span>
                        </p>
                    )}
                </div>

                {/* Image File Upload (FormData) */}
                <div className="add-pkg-field">
                    <div className="add-pkg-field__label-row">
                        <label
                            htmlFor="pkg-images"
                            className="add-pkg-field__label"
                        >
                            Package images{" "}
                            <span className="add-pkg-required">*</span>
                        </label>
                        {selectedImages.length > 0 && (
                            <button
                                type="button"
                                className="add-pkg-link-btn"
                                onClick={clearSelectedImages}
                                disabled={isSubmitting}
                            >
                                <Trash2 size={13} />
                                <span>Clear all ({selectedImages.length})</span>
                            </button>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        id="pkg-images"
                        type="file"
                        accept="image/*"
                        multiple
                        className="add-pkg-file-input"
                        onChange={handleFileChange}
                        disabled={isSubmitting}
                    />

                    <label
                        htmlFor="pkg-images"
                        className={`add-pkg-dropzone ${
                            isSubmitting ? "add-pkg-dropzone--disabled" : ""
                        }`}
                    >
                        <span className="add-pkg-dropzone__icon">
                            <UploadCloud size={22} />
                        </span>
                        <span className="add-pkg-dropzone__title">
                            Click to upload images
                        </span>
                        <span className="add-pkg-dropzone__hint">
                            PNG, JPG, WebP, or GIF — multiple files supported
                            (sent via FormData)
                        </span>
                    </label>

                    {selectedImages.length > 0 && (
                        <div className="add-pkg-previews-grid">
                            {selectedImages.map((item) => (
                                <div
                                    key={item.id}
                                    className="add-pkg-preview-card"
                                >
                                    <div className="add-pkg-preview-card__media">
                                        <img
                                            src={item.previewUrl}
                                            alt={item.file.name}
                                        />
                                        <button
                                            type="button"
                                            className="add-pkg-preview-card__remove"
                                            onClick={() =>
                                                handleRemoveImage(item.id)
                                            }
                                            aria-label={`Remove ${item.file.name}`}
                                            disabled={isSubmitting}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div className="add-pkg-preview-card__meta">
                                        <span
                                            className="add-pkg-preview-card__name"
                                            title={item.file.name}
                                        >
                                            {item.file.name}
                                        </span>
                                        <span className="add-pkg-preview-card__size">
                                            {formatFileSize(item.file.size)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Departures & Itineraries */}
                <DeparturesBuilder
                    departures={departures}
                    onChange={setDepartures}
                    defaultEndFrom={selectedDestination?.destination ?? ""}
                    disabled={isSubmitting}
                />

                <div className="add-pkg-form__actions">
                    <Link
                        to="/packages"
                        className="add-pkg-btn add-pkg-btn--secondary"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        className="add-pkg-btn add-pkg-btn--primary"
                        disabled={isSubmitting || isLoadingDestinations}
                    >
                        <Plus size={16} strokeWidth={2.4} />
                        <span>
                            {isSubmitting
                                ? "Uploading package..."
                                : "Create Package"}
                        </span>
                    </button>
                </div>
            </form>
        </section>
    );
}
