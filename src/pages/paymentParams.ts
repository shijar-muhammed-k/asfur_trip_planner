import { useParams, useSearchParams } from 'react-router-dom';

export interface ParsedPaymentParams {
  provider: string;
  amount: number | null;
  rawAmount: string;
  formattedAmount: string;
  bookingId: number | null;
}

export function formatPaymentAmount(amount: number | null): string {
  if (amount === null) return '0.00';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function usePaymentParams(defaultProvider: string): ParsedPaymentParams {
  const pathParams = useParams<{
    provider?: string;
    amount?: string;
    bookingId?: string;
  }>();
  const [searchParams] = useSearchParams();

  const provider = (
    searchParams.get('provider') ??
    pathParams.provider ??
    defaultProvider
  )
    .trim()
    .toLowerCase();

  const rawAmount = (
    searchParams.get('amount') ??
    pathParams.amount ??
    ''
  ).trim();

  const parsedAmount = rawAmount ? Number(rawAmount) : Number.NaN;
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : null;

  const rawBookingId = (
    searchParams.get('booking_id') ??
    searchParams.get('bookingId') ??
    pathParams.bookingId ??
    ''
  ).trim();

  const parsedBookingId = rawBookingId ? Number(rawBookingId) : Number.NaN;
  const bookingId =
    Number.isInteger(parsedBookingId) && parsedBookingId > 0
      ? parsedBookingId
      : null;

  return {
    provider: provider || defaultProvider,
    amount,
    rawAmount,
    formattedAmount: formatPaymentAmount(amount),
    bookingId,
  };
}
