import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/auth';
import '../components/auth/AuthForm.css';

function deriveNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? 'Traveler';
  const cleaned = localPart.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'Traveler';
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Store authenticated user in context (API integration can plug in here)
    login({
      name: deriveNameFromEmail(trimmedEmail),
      email: trimmedEmail,
    });
    navigate('/');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your trips, bookings, and exclusive offers."
      footerText="Don't have an account?"
      footerLinkLabel="Sign up"
      footerLinkTo="/signup"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="auth-form__error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-form__field">
          <label htmlFor="login-email" className="auth-form__label">
            Email address
          </label>
          <div className="auth-form__input-wrap">
            <Mail className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="auth-form__input"
              placeholder="hassan@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="auth-form__field">
          <label htmlFor="login-password" className="auth-form__label">
            Password
          </label>
          <div className="auth-form__input-wrap">
            <Lock className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="auth-form__input auth-form__input--password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="auth-form__toggle-pw"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="auth-form__meta-row">
          <label className="auth-form__checkbox-label">
            <input
              type="checkbox"
              className="auth-form__checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <Link to="/forgot-password" className="auth-form__inline-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="auth-form__submit">
          Log in
        </button>
      </form>
    </AuthLayout>
  );
}
