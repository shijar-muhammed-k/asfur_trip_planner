import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import './SearchBar.css';

export function SearchBar() {
  const [destination, setDestination] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = destination.trim();
    if (query) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <section className="hero-search">
      <div className="hero-search__copy">
        <h1 className="hero-search__title">
          Your Compass to
          <br className="hero-search__mobile-br" /> Possibilities!{' '}
          <span
            className="hero-search__emoji"
            role="img"
            aria-label="globe and airplane"
          >
            🌍✈️
          </span>
        </h1>
        <p className="hero-search__subtitle">
          Discover curated packages, exclusive flight offers, and custom trips
          tailored to your pace.
        </p>
      </div>

      <form className="hero-search__form" onSubmit={handleSubmit} role="search">
        <Search className="hero-search__icon" size={18} strokeWidth={2.2} />
        <input
          type="search"
          className="hero-search__input"
          placeholder="Enter Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          aria-label="Enter Destination"
        />
        <button type="submit" className="hero-search__submit">
          Search
        </button>
      </form>
    </section>
  );
}
