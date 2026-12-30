import { Link } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/auth';
import { PackagesPage } from './PackagesPage';
import './AddPackagePage.css';

export function MyPackagesPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <section className="add-pkg-page">
        <div className="add-pkg-guard">
          <span className="add-pkg-guard__icon">
            <Lock size={26} />
          </span>
          <h1 className="add-pkg-guard__title">Provider sign-in required</h1>
          <p className="add-pkg-guard__text">
            Please log in with a provider account to view and manage your
            published travel packages.
          </p>
          <div className="add-pkg-guard__actions">
            <Link
              to="/login"
              state={{ from: '/my-packages' }}
              className="add-pkg-btn add-pkg-btn--primary"
            >
              Log in
            </Link>
            <Link to="/packages" className="add-pkg-btn add-pkg-btn--secondary">
              Browse Packages
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (user?.role !== 'provider') {
    return (
      <section className="add-pkg-page">
        <div className="add-pkg-guard">
          <span className="add-pkg-guard__icon add-pkg-guard__icon--warn">
            <ShieldAlert size={26} />
          </span>
          <h1 className="add-pkg-guard__title">Provider access only</h1>
          <p className="add-pkg-guard__text">
            Your account role is <strong>{user?.role ?? 'customer'}</strong>.
            Only provider accounts can access My Packages.
          </p>
          <div className="add-pkg-guard__actions">
            <Link to="/packages" className="add-pkg-btn add-pkg-btn--primary">
              View All Packages
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <PackagesPage
      endpoint="/packages/my-packages"
      title="My Packages"
      subtitle="View and edit the travel packages created by your provider account."
      emptyMessage="You haven't created any packages yet. Click Add Package to publish your first one."
      allowEdit
    />
  );
}
