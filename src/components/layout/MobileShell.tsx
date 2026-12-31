import { Link, Outlet, useLocation } from 'react-router-dom';
import { AiChatWidget } from '../ai/AiChatWidget';
import { AppHeader } from './AppHeader';
import './MobileShell.css';

export function MobileShell() {
  const { pathname } = useLocation();
  const isFullChatPage =
    pathname === '/custom-trip' || pathname === '/ai-planner';

  return (
    <div className="app-shell">
      <AppHeader hasUnreadNotifications />

      <main className="app-shell__content">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <span className="app-footer__brand">Asfur</span>
          <nav className="app-footer__links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/packages">Packages</Link>
            <Link to="/discover">Discover</Link>
            <Link to="/offers">Offers</Link>
            <Link to="/custom-trip">Custom Trip</Link>
          </nav>
          <span className="app-footer__copy">
            © 2026 Asfur Travel. All rights reserved.
          </span>
        </div>
      </footer>

      {!isFullChatPage && <AiChatWidget />}
    </div>
  );
}
