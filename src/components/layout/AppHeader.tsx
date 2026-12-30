import { Link, NavLink } from "react-router-dom";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "../../context/auth";
import { AsfurLogo } from "../ui/AsfurLogo";
import "./AppHeader.css";

interface AppHeaderProps {
    hasUnreadNotifications?: boolean;
}

export function AppHeader({ hasUnreadNotifications = false }: AppHeaderProps) {
    const { user, logout } = useAuth();
    const firstName = user ? user.name.trim().split(/\s+/)[0] : "";

    return (
        <header className="app-header">
            <div className="container app-header__inner">
                <Link
                    to="/"
                    className="app-header__logo"
                    aria-label="Asfur Home"
                >
                    <AsfurLogo width={30} height={28} />
                    <span className="app-header__brand">Asfur</span>
                </Link>

                <nav
                    className="app-header__nav"
                    aria-label="Primary navigation"
                >
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            `app-header__nav-link ${isActive ? "app-header__nav-link--active" : ""}`
                        }
                    >
                        Home
                    </NavLink>
                    <NavLink
                        to="/packages"
                        end
                        className={({ isActive }) =>
                            `app-header__nav-link ${isActive ? "app-header__nav-link--active" : ""}`
                        }
                    >
                        Packages
                    </NavLink>
                    {user?.role === "customer" && (
                        <NavLink
                            to="/my-bookings"
                            className={({ isActive }) =>
                                `app-header__nav-link ${isActive ? "app-header__nav-link--active" : ""}`
                            }
                        >
                            My Bookings
                        </NavLink>
                    )}
                    {user?.role === "provider" && (
                        <>
                            <NavLink
                                to="/my-packages"
                                className={({ isActive }) =>
                                    `app-header__nav-link ${isActive ? "app-header__nav-link--active" : ""}`
                                }
                            >
                                My Packages
                            </NavLink>
                            <NavLink
                                to="/packages/add"
                                className={({ isActive }) =>
                                    `app-header__nav-link ${isActive ? "app-header__nav-link--active" : ""}`
                                }
                            >
                                Add Package
                            </NavLink>
                        </>
                    )}
                </nav>

                <div className="app-header__mobile-center">
                    {user && (
                        <p className="app-header__greeting app-header__greeting--mobile">
                            Hi, {firstName}!
                        </p>
                    )}
                </div>

                <div className="app-header__actions">
                    {user ? (
                        <>
                            <p className="app-header__greeting app-header__greeting--desktop">
                                Hi, {firstName}!
                            </p>
                            <button
                                type="button"
                                className="app-header__logout-btn"
                                onClick={logout}
                                aria-label="Log out"
                                title="Log out"
                            >
                                <LogOut size={16} strokeWidth={2} />
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="app-header__auth-link">
                            Log in
                        </Link>
                    )}

                    <Link
                        to="/notifications"
                        className="app-header__bell-btn"
                        aria-label="Notifications"
                    >
                        <Bell size={18} strokeWidth={2} />
                        {hasUnreadNotifications && (
                            <span
                                className="app-header__bell-dot"
                                aria-hidden="true"
                            />
                        )}
                    </Link>
                </div>
            </div>
        </header>
    );
}
