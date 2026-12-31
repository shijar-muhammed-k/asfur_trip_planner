import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Globe,
    Images,
    Lock,
    MapPin,
    RefreshCw,
    Save,
    ShieldAlert,
} from "lucide-react";
import { get, getApiErrorMessage, post } from "../api/api";
import {
    extractDestinationOptions,
    normalizePackagesResponse,
    resolvePackageImageUrl,
    type ApiPackage,
    type DestinationOption,
    type PackagesApiResponse,
} from "../api/types";
import { useAuth } from "../context/auth";
import "./AddPackagePage.css";

export function EditPackagePage() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const isProvider = isAuthenticated && user?.role === "provider";

    const [destinations, setDestinations] = useState<DestinationOption[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(isProvider);
    const [loadError, setLoadError] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");
    const [destinationSearch, setDestinationSearch] = useState("");
    const [destinationId, setDestinationId] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const reloadData = useCallback(() => {
        setIsLoading(true);
        setLoadError("");
        setReloadTick((tick) => tick + 1);
    }, []);

    useEffect(() => {
        if (!isProvider || !id) return;
        let cancelled = false;

        Promise.all([
            get<ApiPackage>(`/packages/${id}`),
            get<PackagesApiResponse>("/packages/", {
                params: { page: 1, limit: 24 },
            }),
        ])
            .then(([pkg, catalogResponse]) => {
                if (cancelled) return;
                const catalog = normalizePackagesResponse(catalogResponse);
                const options = extractDestinationOptions(catalog);

                setDestinations(options);
                setName(pkg.name ?? "");
                setDescription(pkg.description ?? "");
                setDestinationId(pkg.destination_id ?? "");
                setExistingImages(Array.isArray(pkg.images) ? pkg.images : []);

                const matchedDest = options.find(
                    (d) => d.id === pkg.destination_id,
                );
                setSelectedCountry(
                    pkg.destination?.country_code ??
                        matchedDest?.countryCode ??
                        "",
                );
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(
                        getApiErrorMessage(
                            err,
                            "Could not load package details. Please try again.",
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
    }, [isProvider, id, reloadTick]);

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

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!id) return;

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

        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("description", trimmedDescription);
        formData.append("destination_id", destinationId);

        setIsSubmitting(true);
        try {
            const updated = await post<ApiPackage, FormData>(
                `/packages/${id}`,
                formData,
            );

            if (updated?.name) setName(updated.name);
            if (updated?.description) setDescription(updated.description);
            if (updated?.destination_id)
                setDestinationId(updated.destination_id);
            if (Array.isArray(updated?.images))
                setExistingImages(updated.images);

            setSuccessMessage(
                `Package "${trimmedName}" was updated successfully.`,
            );
        } catch (err) {
            setSubmitError(
                getApiErrorMessage(
                    err,
                    "Failed to update package. Please try again.",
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
                        Please log in with a provider account to edit travel
                        packages.
                    </p>
                    <div className="add-pkg-guard__actions">
                        <Link
                            to="/login"
                            state={{ from: `/packages/${id ?? ""}/edit` }}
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
                        provider accounts can edit travel packages.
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
                <Link to="/my-packages" className="add-pkg-page__back">
                    <ArrowLeft size={16} />
                    <span>Back to My Packages</span>
                </Link>

                <header className="add-pkg-page__header">
                    <span className="add-pkg-page__badge">
                        Provider • ID #{id}
                    </span>
                    <h1 className="add-pkg-page__title">Edit Package</h1>
                    <p className="add-pkg-page__subtitle">
                        Update the package name, description, and destination.
                        Image editing is disabled for now.
                    </p>
                </header>
            </div>

            {isLoading && (
                <div className="add-pkg-guard" aria-busy="true">
                    <RefreshCw size={24} className="add-pkg-spin" />
                    <p className="add-pkg-guard__text">
                        Loading package details...
                    </p>
                </div>
            )}

            {!isLoading && loadError && (
                <div className="add-pkg-guard" role="alert">
                    <span className="add-pkg-guard__icon add-pkg-guard__icon--warn">
                        <AlertCircle size={26} />
                    </span>
                    <h2 className="add-pkg-guard__title">
                        Couldn&apos;t load package
                    </h2>
                    <p className="add-pkg-guard__text">{loadError}</p>
                    <div className="add-pkg-guard__actions">
                        <button
                            type="button"
                            className="add-pkg-btn add-pkg-btn--primary"
                            onClick={() => reloadData()}
                        >
                            <RefreshCw size={15} />
                            <span>Try again</span>
                        </button>
                        <Link
                            to="/my-packages"
                            className="add-pkg-btn add-pkg-btn--secondary"
                        >
                            Back to My Packages
                        </Link>
                    </div>
                </div>
            )}

            {!isLoading && !loadError && (
                <form
                    className="add-pkg-form"
                    onSubmit={handleSubmit}
                    noValidate
                >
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
                                    to="/my-packages"
                                    className="add-pkg-alert__link"
                                >
                                    Back to My Packages
                                </Link>
                            </span>
                        </div>
                    )}

                    {/* Package Name */}
                    <div className="add-pkg-field">
                        <div className="add-pkg-field__label-row">
                            <label
                                htmlFor="edit-pkg-name"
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
                            id="edit-pkg-name"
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
                            htmlFor="edit-pkg-description"
                            className="add-pkg-field__label"
                        >
                            Description{" "}
                            <span className="add-pkg-required">*</span>
                        </label>
                        <textarea
                            id="edit-pkg-description"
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
                                htmlFor="edit-pkg-country"
                                className="add-pkg-field__label"
                            >
                                Country{" "}
                                <span className="add-pkg-required">*</span>
                            </label>
                            <span className="add-pkg-rule-pill">
                                <Globe size={12} />
                                <span>1 country per package</span>
                            </span>
                        </div>

                        <select
                            id="edit-pkg-country"
                            className="add-pkg-select"
                            value={selectedCountry}
                            onChange={(e) => {
                                setSelectedCountry(e.target.value);
                                setDestinationSearch("");
                                setDestinationId("");
                            }}
                            disabled={isSubmitting}
                        >
                            <option value="">
                                Select one country ({countries.length}{" "}
                                available)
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
                        <label
                            htmlFor="edit-pkg-destination"
                            className="add-pkg-field__label"
                        >
                            Destination{" "}
                            <span className="add-pkg-required">*</span>
                        </label>

                        <input
                            type="search"
                            className="add-pkg-input"
                            placeholder={
                                selectedCountry
                                    ? `Search destinations in ${selectedCountryName}...`
                                    : "Select a country first"
                            }
                            value={destinationSearch}
                            onChange={(e) =>
                                setDestinationSearch(e.target.value)
                            }
                            aria-label="Filter destinations by name"
                            disabled={!selectedCountry || isSubmitting}
                        />

                        <select
                            id="edit-pkg-destination"
                            className="add-pkg-select"
                            value={destinationId}
                            onChange={(e) => setDestinationId(e.target.value)}
                            disabled={!selectedCountry || isSubmitting}
                        >
                            <option value="">
                                {!selectedCountry
                                    ? "Choose a country above first"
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

                    {/* Existing Images (Read-only) */}
                    <div className="add-pkg-field">
                        <div className="add-pkg-field__label-row">
                            <span className="add-pkg-field__label">
                                Current images
                            </span>
                            <span className="add-pkg-readonly-pill">
                                <Lock size={12} />
                                <span>Editing disabled</span>
                            </span>
                        </div>

                        {existingImages.length > 0 ? (
                            <div className="add-pkg-previews-grid">
                                {existingImages.map((image, index) => {
                                    const resolvedUrl =
                                        resolvePackageImageUrl(image);
                                    return (
                                        <div
                                            key={`${image}-${index}`}
                                            className="add-pkg-preview-card"
                                        >
                                            <div className="add-pkg-preview-card__media">
                                                <img
                                                    src={resolvedUrl}
                                                    alt={`Package image ${index + 1}`}
                                                />
                                            </div>
                                            <div className="add-pkg-preview-card__meta">
                                                <span className="add-pkg-preview-card__name">
                                                    Image {index + 1}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="add-pkg-readonly-empty">
                                <Images size={20} />
                                <span>
                                    No images uploaded for this package.
                                </span>
                            </div>
                        )}

                        <p className="add-pkg-field__helper">
                            Package images are shown read-only and cannot be
                            modified yet.
                        </p>
                    </div>

                    <div className="add-pkg-form__actions">
                        <Link
                            to="/my-packages"
                            className="add-pkg-btn add-pkg-btn--secondary"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            className="add-pkg-btn add-pkg-btn--primary"
                            disabled={isSubmitting}
                        >
                            <Save size={16} strokeWidth={2.2} />
                            <span>
                                {isSubmitting
                                    ? "Saving changes..."
                                    : "Save Changes"}
                            </span>
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
