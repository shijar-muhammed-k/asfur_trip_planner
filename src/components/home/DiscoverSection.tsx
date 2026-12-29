import { Link } from 'react-router-dom';
import {
  Heart,
  Landmark,
  MountainSnow,
  Ship,
  Umbrella,
  Users,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { DiscoverCategory, DiscoverCategoryId } from '../../types/travel';
import { SectionHeader } from '../ui/SectionHeader';
import './DiscoverSection.css';

const CATEGORY_ICONS: Record<
  DiscoverCategoryId,
  ComponentType<{ size?: number; strokeWidth?: number; fill?: string }>
> = {
  relaxation: Umbrella,
  adventure: MountainSnow,
  romantic: Heart,
  luxury: Ship,
  cultural: Landmark,
  family: Users,
};

interface DiscoverSectionProps {
  categories: DiscoverCategory[];
}

export function DiscoverSection({ categories }: DiscoverSectionProps) {
  return (
    <section className="discover">
      <SectionHeader title="Discover" actionLabel="All" actionTo="/discover" />

      <div className="discover__row hide-scrollbar">
        {categories.map((category) => {
          const Icon = CATEGORY_ICONS[category.id];
          const isFilled = category.id === 'romantic';

          return (
            <Link
              key={category.id}
              to={`/discover/${category.id}`}
              className="discover__item"
            >
              <span className="discover__circle" aria-hidden="true">
                <Icon
                  size={24}
                  strokeWidth={1.9}
                  fill={isFilled ? 'currentColor' : 'none'}
                />
              </span>
              <span className="discover__label">{category.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
