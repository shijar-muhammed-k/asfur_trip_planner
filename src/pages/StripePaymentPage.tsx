import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { getApiErrorMessage, post } from '../api/api';
import { AsfurLogo } from '../components/ui/AsfurLogo';
import { usePaymentParams } from './paymentParams';
import './PaymentGateway.css';

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';

export function StripePaymentPage() {
  const { provider, amount, formattedAmount, bookingId } =
    usePaymentParams('stripe');
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [error, setError] = useState('');
  const [resultMessage, setResultMessage] = useState('');
  const [email, setEmail] = useState('traveler@example.com');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12 / 29');
  const [cvc, setCvc] = useState('424');
  const [cardName, setCardName] = useState('Test Traveler');
  const [txnId, setTxnId] = useState('');

  const handlePay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (bookingId === null) {
      setError('Missing or invalid booking_id in the URL.');
      return;
    }

    setStatus('processing');
    try {
      const response = await post<{ message?: string }>(
        '/packages/payment/success/',
        undefined,
        { params: { booking_id: bookingId } },
      );
      setTxnId(`pi_test_${Date.now().toString(36)}`);
      setResultMessage(
        response?.message ||
          'Payment completed and booking status updated to PAID.',
      );
      setStatus('success');
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Payment confirmation failed. Please try again.'),
      );
      setStatus('idle');
    }
  };

  const handleFail = () => {
    setError('');
    setStatus('processing');
    window.setTimeout(() => {
      setTxnId(`pi_fail_${Date.now().toString(36)}`);
      setResultMessage(
        'Simulated payment failure for testing. No charge was made.',
      );
      setStatus('failed');
    }, 500);
  };

  if (status === 'success' || status === 'failed') {
    const isSuccess = status === 'success';
    return (
      <main className="pay-page pay-page--stripe">
        <div className="pay-result" role="status">
          <span
            className={`pay-result__icon ${
              isSuccess
                ? 'pay-result__icon--success'
                : 'pay-result__icon--failed'
            }`}
          >
            {isSuccess ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
          </span>
          <span className="pay-test-pill">Test Mode</span>
          <h1 className="pay-result__title">
            {isSuccess ? 'Payment Successful' : 'Payment Failed'}
          </h1>
          <p className="pay-result__text">{resultMessage}</p>

          <div className="pay-result__details">
            {bookingId !== null && (
              <div className="pay-result__row">
                <span>Booking ID</span>
                <strong>#{bookingId}</strong>
              </div>
            )}
            <div className="pay-result__row">
              <span>Provider</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {provider}
              </strong>
            </div>
            <div className="pay-result__row">
              <span>Amount</span>
              <strong>AED {formattedAmount}</strong>
            </div>
            <div className="pay-result__row">
              <span>Transaction ID</span>
              <strong>
                <code>{txnId}</code>
              </strong>
            </div>
          </div>

          <div className="pay-result__actions">
            {!isSuccess && (
              <button
                type="button"
                className="pay-result__link"
                onClick={() => setStatus('idle')}
              >
                Try Again
              </button>
            )}
            {isSuccess && (
              <Link
                to="/my-bookings"
                className="pay-result__link pay-result__link--primary"
              >
                My Bookings
              </Link>
            )}
            <Link
              to="/packages"
              className={`pay-result__link ${!isSuccess ? 'pay-result__link--primary' : ''}`}
            >
              Back to Packages
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pay-page pay-page--stripe">
      <div className="stripe-shell">
        <section className="stripe-summary">
          <div className="stripe-summary__brand">
            <AsfurLogo width={28} height={26} />
            <span className="stripe-summary__merchant">Asfur Travel</span>
            <span className="pay-test-pill">Test Mode</span>
          </div>

          <div className="stripe-summary__amount-block">
            <span className="stripe-summary__label">
              Pay with Stripe (Dummy Gateway)
            </span>
            <h1 className="stripe-summary__amount">AED {formattedAmount}</h1>
          </div>

          <div className="stripe-summary__meta">
            <div className="stripe-summary__row">
              <span>Booking ID</span>
              <strong>{bookingId !== null ? `#${bookingId}` : 'Missing'}</strong>
            </div>
            <div className="stripe-summary__row">
              <span>Provider</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {provider}
              </strong>
            </div>
            <div className="stripe-summary__row">
              <span>Raw amount param</span>
              <strong>{amount !== null ? amount : 'Not provided'}</strong>
            </div>
            <div className="stripe-summary__row">
              <span>Environment</span>
              <strong>Sandbox / Dummy</strong>
            </div>
          </div>

          <p className="pay-secure-note">
            <ShieldCheck size={15} />
            <span>Demo checkout — no real payment is processed</span>
          </p>
        </section>

        <section className="stripe-form-panel">
          <h2 className="stripe-form__title">Pay with card</h2>

          <form
            onSubmit={handlePay}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            {error && (
              <p className="pay-inline-error" role="alert">
                {error}
              </p>
            )}

            <div className="pay-field">
              <label htmlFor="stripe-email" className="pay-field__label">
                Email
              </label>
              <input
                id="stripe-email"
                type="email"
                className="pay-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={status === 'processing'}
              />
            </div>

            <div className="pay-field">
              <label htmlFor="stripe-card" className="pay-field__label">
                Card information
              </label>
              <input
                id="stripe-card"
                type="text"
                className="pay-input"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                required
                disabled={status === 'processing'}
              />
            </div>

            <div className="pay-row-2">
              <div className="pay-field">
                <label htmlFor="stripe-expiry" className="pay-field__label">
                  Expiry
                </label>
                <input
                  id="stripe-expiry"
                  type="text"
                  className="pay-input"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM / YY"
                  required
                  disabled={status === 'processing'}
                />
              </div>

              <div className="pay-field">
                <label htmlFor="stripe-cvc" className="pay-field__label">
                  CVC
                </label>
                <input
                  id="stripe-cvc"
                  type="text"
                  className="pay-input"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  placeholder="424"
                  required
                  disabled={status === 'processing'}
                />
              </div>
            </div>

            <div className="pay-field">
              <label htmlFor="stripe-name" className="pay-field__label">
                Cardholder name
              </label>
              <input
                id="stripe-name"
                type="text"
                className="pay-input"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                required
                disabled={status === 'processing'}
              />
            </div>

            <button
              type="submit"
              className="stripe-pay-btn"
              disabled={status === 'processing'}
            >
              {status === 'processing' ? (
                <>
                  <Loader2 size={17} className="pay-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CreditCard size={17} />
                  <span>Pay AED {formattedAmount}</span>
                </>
              )}
            </button>

            <div className="pay-secondary-actions">
              <Link to="/packages" className="pay-text-btn">
                Cancel payment
              </Link>
              <button
                type="button"
                className="pay-text-btn pay-text-btn--danger"
                onClick={handleFail}
                disabled={status === 'processing'}
              >
                Simulate Failure
              </button>
            </div>
          </form>

          <p className="pay-secure-note">
            <Lock size={13} />
            <span>Powered by Stripe (Dummy UI)</span>
          </p>
        </section>
      </div>
    </main>
  );
}
