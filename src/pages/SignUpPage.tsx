import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/auth';
import '../components/auth/AuthForm.css';

export function SignUpPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedPhone ||
      !password ||
      !confirmPassword
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    const digitCount = trimmedPhone.replace(/\D/g, '').length;
    if (digitCount < 7) {
      setError('Please enter a valid phone number.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!acceptedTerms) {
      setError('Please agree to the Terms & Privacy Policy.');
      return;
    }

    // Store authenticated user in context (API integration can plug in here)
    login({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    });
    navigate('/');
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Asfur to discover packages and design your perfect getaway."
      footerText="Already have an account?"
      footerLinkLabel="Log in"
      footerLinkTo="/login"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="auth-form__error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-form__field">
          <label htmlFor="signup-name" className="auth-form__label">
            Full name
          </label>
          <div className="auth-form__input-wrap">
            <User className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              className="auth-form__input"
              placeholder="Hassan Al Mansoori"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>

        <div className="auth-form__field">
          <label htmlFor="signup-email" className="auth-form__label">
            Email address
          </label>
          <div className="auth-form__input-wrap">
            <Mail className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="signup-email"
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
          <label htmlFor="signup-phone" className="auth-form__label">
            Phone number
          </label>
          <div className="auth-form__input-wrap">
            <Phone className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              className="auth-form__input"
              placeholder="+971 50 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="auth-form__field">
          <label htmlFor="signup-password" className="auth-form__label">
            Password
          </label>
          <div className="auth-form__input-wrap">
            <Lock className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="auth-form__input auth-form__input--password"
              placeholder="At least 6 characters"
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

        <div className="auth-form__field">
          <label htmlFor="signup-confirm" className="auth-form__label">
            Confirm password
          </label>
          <div className="auth-form__input-wrap">
            <Lock className="auth-form__icon" size={18} strokeWidth={1.9} />
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="auth-form__input auth-form__input--password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <label className="auth-form__checkbox-label">
          <input
            type="checkbox"
            className="auth-form__checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
          />
          <span>
            I agree to the{' '}
            <Link to="/terms" className="auth-form__inline-link">
              Terms
            </Link>{' '}
            &amp;{' '}
            <Link to="/privacy" className="auth-form__inline-link">
              Privacy Policy
            </Link>
          </span>
        </label>

        <button type="submit" className="auth-form__submit">
          Create account
        </button>
      </form>
    </AuthLayout>
  );
}
