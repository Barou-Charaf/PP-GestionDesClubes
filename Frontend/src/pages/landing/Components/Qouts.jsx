import leftLogos from '../../../assets/collages/quote-logos-left.webp';
import rightLogos from '../../../assets/collages/quote-logos-right.webp';
import { useState } from 'react';

const quotes = [
  '“The brightest horizons for our school\'s endeavors are shaped not by what we face, but by the fire we ignite within ourselves to participate.”',
  'Stepping into a new club means stepping beyond your comfort zone—into opportunities, challenges, and growth.',
  '“The only limit to our realization of tomorrow is our doubts of today.” — Franklin D. Roosevelt',
];

export default function Qouts() {
  const [current, setCurrent] = useState(0);
  return (
    <section className="landing-quotes">
      <div className="public-container">
        <h2>Trusted by Agencies <br />&amp; Store Owners</h2>
        <div className="quote-layout">
          <img src={leftLogos} alt="" width="180" height="400" loading="lazy" />
          <div className="quote-content">
            <div className="quote-stack" aria-live="polite">
              <blockquote key={current}>{quotes[current]}</blockquote>
            </div>
            <button className="btn quote-next" onClick={() => setCurrent(index => (index + 1) % quotes.length)} aria-label="Next quote">Next →</button>
          </div>
          <img src={rightLogos} alt="" width="180" height="400" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
