import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { AsfurLogo } from '../ui/AsfurLogo';
import greeceImg from '../../assets/images/greece.jpg';
import './AuthLayout.css';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footerText: string;
  footerLinkLabel: string;
  footerLinkTo: string;
}

export function AuthLayout({
  title,
  subtitle,
  children,
  footerText,
  footerLinkLabel,
  footerLinkTo,
}: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <div className="auth-layout__form-side">
        <div className="auth-layout__topbar">
          <Link to="/" className="auth-layout__brand-link">
            <AsfurLogo width={32} height={30} />
            <span className="auth-layout__brand-name">Asfur</span>
          </Link>

          <Link to="/" className="auth-layout__back-link">
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="auth-layout__card">
          <div className="auth-layout__header">
            <h1 className="auth-layout__title">{title}</h1>
            <p className="auth-layout__subtitle">{subtitle}</p>
          </div>

          {children}

          <p className="auth-layout__footer">
            {footerText}{' '}
            <Link to={footerLinkTo} className="auth-layout__footer-link">
              {footerLinkLabel}
            </Link>
          </p>
        </div>
      </div>

      <aside className="auth-layout__visual-side" aria-label="Travel highlights">
        <img
          src={greeceImg}
          alt="Santorini blue domes overlooking the Aegean Sea"
          className="auth-layout__visual-image"
        />
        <div className="auth-layout__visual-overlay" aria-hidden="true" />

        <div className="auth-layout__visual-content">
          <div className="auth-layout__visual-badge">
            <AsfurLogo width={22} height={20} />
            <span>Asfur Travel</span>
          </div>

          <h2 className="auth-layout__visual-title">
            Your Compass to
            <br />
            Possibilities.
          </h2>
          <p className="auth-layout__visual-desc">
            Unlock curated packages, member-only flash deals, and custom
            itineraries crafted for effortless exploration.
          </p>

          <ul className="auth-layout__perks">
            <li>
              <Compass size={16} />
              <span>500+ curated destinations worldwide</span>
            </li>
            <li>
              <ShieldCheck size={16} />
              <span>Verified travel hosts &amp; agencies</span>
            </li>
            <li>
              <Sparkles size={16} />
              <span>Exclusive member discounts up to 50%</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
