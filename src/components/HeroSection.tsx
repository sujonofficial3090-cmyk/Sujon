import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';

const ORBIT_ITEMS = [
  { slug: 'al-naseem', title: 'Al Naseem', image: '/assets/al-naseem.webp', toneClass: 'tone-sage' },
  { slug: 'alpha-apex', title: 'Alpha Apex', image: '/assets/alpha-apex.webp', toneClass: 'tone-lilac' },
  { slug: 'the-open-book', title: 'The Open Book', image: '/assets/open-book.webp', toneClass: 'tone-sand' },
  { slug: 'forge-studio', title: 'Forge Studio', image: '/assets/forge-studio.webp', toneClass: 'tone-sand' },
  { slug: 'stream-guard', title: 'Stream Guard', image: '/assets/streamguard.webp', toneClass: 'tone-lilac' },
  { slug: 'kathakkuttan', title: 'Kathakkuttan', image: '/assets/kathakkuttan.webp', toneClass: 'tone-blue' },
];

const LETTERS = ['S', 'U', 'J', 'O', 'N'];

export default function HeroSection() {
  const [dhakaTime, setDhakaTime] = useState('');
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setDhakaTime(now);
      } catch {
        setDhakaTime('BST');
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.getElementById('hero');
      if (!heroEl) return;
      const inHero = window.scrollY < heroEl.offsetHeight * 0.7;
      if (inHero) {
        document.documentElement.setAttribute('data-at-hero', 'true');
      } else {
        document.documentElement.removeAttribute('data-at-hero');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeAttribute('data-at-hero');
    };
  }, []);

  // Exact stretch-name mouse hover font-weight wave from reference
  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    const spans = [...el.children] as HTMLElement[];
    const weights = LETTERS.map(() => 800);
    let targetX: number | null = null;
    let raf = 0;

    const step = () => {
      raf = 0;
      let dirty = false;
      spans.forEach((span, i) => {
        const target =
          800 -
          220 *
            Math.min(
              1,
              1.6 * (targetX === null ? 0 : Math.abs((i + 0.5) / LETTERS.length - targetX))
            );
        weights[i] += (target - weights[i]) * 0.12;
        if (Math.abs(target - weights[i]) > 0.5) {
          dirty = true;
        } else {
          weights[i] = target;
        }
        span.style.fontWeight = weights[i].toFixed(0);
      });
      if (dirty) raf = requestAnimationFrame(step);
    };

    const onPointerMove = (e: PointerEvent) => {
      const reduced =
        document.documentElement.dataset.motion === 'paused' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const rect = el.getBoundingClientRect();
      const inside =
        !reduced &&
        e.pointerType !== 'touch' &&
        e.clientY > rect.top &&
        e.clientY < rect.bottom;
      if (inside || targetX !== null) {
        targetX = inside ? e.clientX / window.innerWidth : null;
        if (!raf) raf = requestAnimationFrame(step);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="hero" id="hero" data-tilt="true">
      <div ref={nameRef} className="stretch-name" aria-hidden="true">
        {LETTERS.map((ch, i) => (
          <span key={ch + i} style={{ '--i': i } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </div>

      <div className="orbit orbit-back">
        {ORBIT_ITEMS.map((item, i) => (
          <Link
            key={`back-${item.slug}`}
            className={item.toneClass}
            aria-label={`View ${item.title}`}
            to={`/work/${item.slug}`}
            style={{ '--i': i, '--n': ORBIT_ITEMS.length } as React.CSSProperties}
          >
            <img src={item.image} alt={`${item.title} project preview`} loading="lazy" />
          </Link>
        ))}
      </div>

      <img
        className="hero-photo"
        src="/assets/sujon-hero.png"
        alt="Sujon portrait"
        fetchPriority="high"
      />

      <div className="orbit orbit-front">
        {ORBIT_ITEMS.map((item, i) => (
          <Link
            key={`front-${item.slug}`}
            className={item.toneClass}
            tabIndex={-1}
            to={`/work/${item.slug}`}
            style={{ '--i': i, '--n': ORBIT_ITEMS.length } as React.CSSProperties}
          >
            <img src={item.image} alt={`${item.title} project preview`} loading="lazy" />
          </Link>
        ))}
      </div>

      <div className="hero-left">
        <h1>I build software that solves real problems.</h1>
        <p>
          I’m Sujon, a Full-Stack Web Developer &amp; AI Expert in Dhaka, Bangladesh, specialising in
          modern web applications, WordPress systems, and AI-powered workflows.
        </p>
      </div>

      <div className="hero-right">
        <p>
          <b>{dhakaTime}</b> in Dhaka
        </p>
        <span className="magnet-area">
          <a className="button" data-magnet="true" href="#projects">
            Explore my work <ArrowDown size={20} className="icon icon-arrow-down" />
          </a>
        </span>
        <Link className="button button-outline" to="/contact">
          Let’s work together
        </Link>
      </div>
    </section>
  );
}
