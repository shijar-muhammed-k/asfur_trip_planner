import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FLASH_SALE_IMAGE } from '../../data/mockData';
import './FlashSaleBanner.css';

const INITIAL_SECONDS = 1 * 86400 + 45 * 3600 + 30 * 60 + 59;

function formatCountdown(totalSeconds: number) {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [days, hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export function FlashSaleBanner() {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="flash-sale">
      <Link to="/offers/flash-sale" className="flash-sale__card">
        <img
          src={FLASH_SALE_IMAGE}
          alt="Smiling couple enjoying a holiday getaway"
          className="flash-sale__image"
        />
        <div className="flash-sale__overlay" aria-hidden="true" />

        <div className="flash-sale__content">
          <div className="flash-sale__top-row">
            <div className="flash-sale__discount">
              <span className="flash-sale__percent">50%</span>
              <span className="flash-sale__off">Off</span>
            </div>

            <span className="flash-sale__code-pill">Use code: FLASH50</span>
          </div>

          <h2 className="flash-sale__title">FLASH SALE!</h2>
          <p className="flash-sale__subtitle">
            Enjoy 50% savings when you travel with Asfur.
          </p>

          <p className="flash-sale__timer" aria-live="off">
            {formatCountdown(secondsLeft)}
          </p>
        </div>
      </Link>
    </section>
  );
}
