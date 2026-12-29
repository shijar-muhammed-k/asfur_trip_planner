import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './SectionHeader.css';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  actionTo?: string;
}

export function SectionHeader({ title, actionLabel, actionTo }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <h2 className="section-header__title">{title}</h2>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="section-header__action">
          <span>{actionLabel}</span>
          <ChevronRight size={15} strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}
