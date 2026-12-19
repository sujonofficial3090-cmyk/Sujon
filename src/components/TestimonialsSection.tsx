import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../data/portfolio';

export default function TestimonialsSection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight * 0.85)));
      el.style.setProperty('--p', p.toFixed(4));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={ref} id="reviews-title" className="shell voices">
      <div className="home-heading">
        <h2>What clients say</h2>
        <a
          className="text-link"
          href="https://eclyze-website.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
        >
          More on Eclyze <ArrowUpRight size={18} className="icon" />
        </a>
      </div>

      <div className="voice-cards voice-swipe">
        {TESTIMONIALS.map((t, idx) => (
          <figure key={t.author} style={{ '--n': idx % 3 } as React.CSSProperties}>
            <Quote size={30} className="icon" />
            <blockquote>{t.quote}</blockquote>
            <figcaption>
              {t.author}
              <small>
                {t.role} · Project: <Link to={`/work/${t.projectSlug}`}>{t.projectTitle}</Link>
              </small>
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="eclyze-note">
        Words from the people the work was built for, published with their approval.
      </p>
    </section>
  );
}
