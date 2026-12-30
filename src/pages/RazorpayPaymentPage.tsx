import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { getApiErrorMessage, post } from '../api/api';
import { AsfurLogo } from '../components/ui/AsfurLogo';
import { usePaymentParams } from './paymentParams';
import './PaymentGateway.css';

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';
type RazorpayMethod = 'card' | 'upi' | 'netbanking';

export function RazorpayPaymentPage() {
  const { provider, amount, formattedAmount, bookingId } =
    usePaymentParams('razorpay');
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [error, setError] = useState('');
  const [resultMessage, setResultMessage] = useState('');
  const [method, setMethod] = useState<RazorpayMethod>('card');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [expiry, setExpiry] = useState('12 / 29');
  const [cvv, setCvv] = useState('123');
  const [upiId, setUpiId] = useState('traveler@okaxis');
  const [bank, setBank] = useState('HDFC Bank');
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
      setTxnId(`pay_test_${Date.now().toString(36)}`);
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
      setTxnId(`pay_fail_${Date.now().toString(36)}`);
      setResultMessage(
        'Simulated payment failure for testing. No charge was made.',
      );
      setStatus('failed');
    }, 500);
  };

  if (status === 'success' || status === 'failed') {
    const isSuccess = status === 'success';
    return (
      <main className="pay-page pay-page--razorpay">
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
              <span>Method</span>
              <strong style={{ textTransform: 'uppercase' }}>{method}</strong>
            </div>
            <div className="pay-result__row">
              <span>Amount</span>
              <strong>AED {formattedAmount}</strong>
            </div>
            <div className="pay-result__row">
              <span>Payment ID</span>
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
    <main className="pay-page pay-page--razorpay">
      <div className="rzp-card">
        <header className="rzp-header">
          <div className="rzp-header__left">
            <span className="rzp-header__logo">
              <AsfurLogo width={26} height={24} />
            </span>
            <div>
              <h1 className="rzp-header__merchant">Asfur Travel</h1>
              <p className="rzp-header__sub">
                {provider.charAt(0).toUpperCase() + provider.slice(1)} Checkout
              </p>
            </div>
          </div>

          <div className="rzp-header__amount">
            <span className="rzp-header__amount-label">Amount</span>
            <span className="rzp-header__amount-value">
              AED {formattedAmount}
            </span>
          </div>
        </header>

        <form className="rzp-body" onSubmit={handlePay}>
          <div className="rzp-test-bar">
            <span className="pay-test-pill">Test Mode</span>
            <span>
              Booking:{' '}
              <strong>{bookingId !== null ? `#${bookingId}` : 'Missing'}</strong>
              {' · '}Amount: <strong>{amount !== null ? amount : '—'}</strong>
            </span>
          </div>

          {error && (
            <p className="pay-inline-error" role="alert">
              {error}
            </p>
          )}

          <div className="rzp-tabs" role="tablist" aria-label="Payment method">
            <button
              type="button"
              role="tab"
              aria-selected={method === 'card'}
              className={`rzp-tab ${method === 'card' ? 'rzp-tab--active' : ''}`}
              onClick={() => setMethod('card')}
              disabled={status === 'processing'}
            >
              <CreditCard size={14} />
              <span>Card</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'upi'}
              className={`rzp-tab ${method === 'upi' ? 'rzp-tab--active' : ''}`}
              onClick={() => setMethod('upi')}
              disabled={status === 'processing'}
            >
              <Smartphone size={14} />
              <span>UPI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'netbanking'}
              className={`rzp-tab ${method === 'netbanking' ? 'rzp-tab--active' : ''}`}
              onClick={() => setMethod('netbanking')}
              disabled={status === 'processing'}
            >
              <Building2 size={14} />
              <span>Bank</span>
            </button>
          </div>

          {method === 'card' && (
            <>
              <div className="pay-field">
                <label htmlFor="rzp-card" className="pay-field__label">
                  Card number
                </label>
                <input
                  id="rzp-card"
                  type="text"
                  className="pay-input pay-input--rzp"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                  disabled={status === 'processing'}
                />
              </div>

              <div className="pay-row-2">
                <div className="pay-field">
                  <label htmlFor="rzp-expiry" className="pay-field__label">
                    Expiry
                  </label>
                  <input
                    id="rzp-expiry"
                    type="text"
                    className="pay-input pay-input--rzp"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                    disabled={status === 'processing'}
                  />
                </div>
                <div className="pay-field">
                  <label htmlFor="rzp-cvv" className="pay-field__label">
                    CVV
                  </label>
                  <input
                    id="rzp-cvv"
                    type="text"
                    className="pay-input pay-input--rzp"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                    disabled={status === 'processing'}
                  />
                </div>
              </div>
            </>
          )}

          {method === 'upi' && (
            <div className="pay-field">
              <label htmlFor="rzp-upi" className="pay-field__label">
                UPI ID
              </label>
              <input
                id="rzp-upi"
                type="text"
                className="pay-input pay-input--rzp"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@upi"
                required
                disabled={status === 'processing'}
              />
            </div>
          )}

          {method === 'netbanking' && (
            <div className="pay-field">
              <label htmlFor="rzp-bank" className="pay-field__label">
                Select bank
              </label>
              <select
                id="rzp-bank"
                className="pay-input pay-input--rzp"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                disabled={status === 'processing'}
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Emirates NBD">Emirates NBD</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="rzp-pay-btn"
            disabled={status === 'processing'}
          >
            {status === 'processing' ? (
              <>
                <Loader2 size={17} className="pay-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>Pay AED {formattedAmount}</span>
            )}
          </button>

          <div className="pay-secondary-actions">
            <Link to="/packages" className="pay-text-btn">
              Cancel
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

        <footer className="rzp-footer">
          <Lock size={13} />
          <span>Secured by Razorpay (Dummy UI — No real charge)</span>
        </footer>
      </div>
    </main>
  );
}
