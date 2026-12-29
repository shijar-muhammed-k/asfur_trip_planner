import { Check } from 'lucide-react';

interface VerifiedBadgeProps {
  size?: number;
  className?: string;
}

export function VerifiedBadge({ size = 14, className }: VerifiedBadgeProps) {
  return (
    <span
      className={className}
      aria-label="Verified"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: 'var(--color-teal)',
        color: '#ffffff',
        border: '1.5px solid #ffffff',
        flexShrink: 0,
      }}
    >
      <Check size={Math.max(8, size - 6)} strokeWidth={3.2} />
    </span>
  );
}
