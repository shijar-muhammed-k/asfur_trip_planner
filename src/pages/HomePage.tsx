import { CustomTripBanner } from '../components/home/CustomTripBanner';
import { DiscoverSection } from '../components/home/DiscoverSection';
import { ExclusiveOffers } from '../components/home/ExclusiveOffers';
import { FeaturedCarousel } from '../components/home/FeaturedCarousel';
import { FlashSaleBanner } from '../components/home/FlashSaleBanner';
import { GetawaysPanorama } from '../components/home/GetawaysPanorama';
import { PackageSection } from '../components/home/PackageSection';
import { SearchBar } from '../components/home/SearchBar';
import {
  DISCOVER_CATEGORIES,
  EXCLUSIVE_OFFER,
  FEATURED_PACKAGES,
  GETAWAYS_PANORAMA,
  TOP_PACKAGES,
  TRENDING_PACKAGES,
} from '../data/mockData';
import './HomePage.css';

export function HomePage() {
  return (
    <>
      <SearchBar />

      <div className="home-spotlights">
        <FlashSaleBanner />
        <FeaturedCarousel packages={FEATURED_PACKAGES} />
      </div>

      <DiscoverSection categories={DISCOVER_CATEGORIES} />
      <ExclusiveOffers offer={EXCLUSIVE_OFFER} />
      <PackageSection title="Top Packages" packages={TOP_PACKAGES} />
      <GetawaysPanorama items={GETAWAYS_PANORAMA} />
      <CustomTripBanner />
      <PackageSection title="Trending Packages" packages={TRENDING_PACKAGES} />
    </>
  );
}
