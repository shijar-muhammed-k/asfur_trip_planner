import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function ComingSoonPage() {
  const { pathname } = useLocation();

  return (
    <section
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
        Coming Soon
      </h1>
      <p
        style={{
          margin: 0,
          fontSize: '13.5px',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.5,
        }}
      >
        The page at <code>{pathname}</code> is wired up in React Router and
        ready to be built next.
      </p>
      <Link
        to="/"
        style={{
          marginTop: '8px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 18px',
          borderRadius: '8px',
          backgroundColor: 'var(--color-teal)',
          color: '#ffffff',
          fontSize: '13px',
          fontWeight: 700,
        }}
      >
        <ArrowLeft size={15} />
        Back to Home
      </Link>
    </section>
  );
}
