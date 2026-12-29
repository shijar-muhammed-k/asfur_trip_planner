import type { TravelPackage } from '../../types/travel';
import { PackageCard } from '../ui/PackageCard';
import { SectionHeader } from '../ui/SectionHeader';
import './PackageSection.css';

interface PackageSectionProps {
  title: string;
  packages: TravelPackage[];
}

export function PackageSection({ title, packages }: PackageSectionProps) {
  return (
    <section className="package-section">
      <SectionHeader title={title} />

      <div className="package-section__row hide-scrollbar">
        {packages.map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} variant="carousel" />
        ))}
      </div>
    </section>
  );
}
