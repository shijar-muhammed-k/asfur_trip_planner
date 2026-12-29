import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import './PackageGallery.css';

interface GalleryImage {
  url: string;
  alt: string;
}

interface PackageGalleryProps {
  images: GalleryImage[];
  title: string;
}

export function PackageGallery({ images, title }: PackageGalleryProps) {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User dismissed share sheet or clipboard unavailable
    }
  };

  return (
    <div className="pkg-gallery">
      {/* Desktop breadcrumb row */}
      <div className="pkg-gallery__desktop-bar">
        <button
          type="button"
          className="pkg-gallery__desktop-back"
          onClick={handleBack}
        >
          <ArrowLeft size={16} strokeWidth={2.2} />
          <span>Back</span>
        </button>

        <button
          type="button"
          className="pkg-gallery__desktop-share"
          onClick={handleShare}
        >
          {copied ? <Check size={16} /> : <Share2 size={16} />}
          <span>{copied ? 'Link copied' : 'Share'}</span>
        </button>
      </div>

      {/* Main slider + desktop side preview thumbnails */}
      <div className="pkg-gallery__grid">
        <div className="pkg-gallery__viewport">
          <div
            className="pkg-gallery__track"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {images.map((image, idx) => (
              <img
                key={`${image.url}-${idx}`}
                src={image.url}
                alt={image.alt}
                className="pkg-gallery__image"
              />
            ))}
          </div>

          <button
            type="button"
            className="pkg-gallery__fab pkg-gallery__fab--back"
            onClick={handleBack}
            aria-label="Go back"
          >
            <ArrowLeft size={19} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            className="pkg-gallery__fab pkg-gallery__fab--share"
            onClick={handleShare}
            aria-label={copied ? 'Link copied' : 'Share package'}
          >
            {copied ? (
              <Check size={18} strokeWidth={2.4} />
            ) : (
              <Share2 size={18} strokeWidth={2.1} />
            )}
          </button>
        </div>

        {images.length > 1 && (
          <div className="pkg-gallery__side-thumbs">
            {images.map((image, idx) => (
              <button
                key={`thumb-${image.url}-${idx}`}
                type="button"
                className={`pkg-gallery__thumb ${
                  idx === safeIndex ? 'pkg-gallery__thumb--active' : ''
                }`}
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
              >
                <img src={image.url} alt={image.alt} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mobile horizontal bar indicators */}
      {images.length > 1 && (
        <div
          className="pkg-gallery__bars"
          role="tablist"
          aria-label="Package photos"
        >
          {images.map((_, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={`bar-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Photo ${idx + 1}`}
                className={`pkg-gallery__bar ${
                  isActive ? 'pkg-gallery__bar--active' : ''
                }`}
                onClick={() => setActiveIndex(idx)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
