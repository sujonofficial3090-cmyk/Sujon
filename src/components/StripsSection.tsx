import { useEffect, useRef } from 'react';

export default function StripsSection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      el.style.setProperty('--p', p.toFixed(4));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={ref} className="strips" aria-label="Areas of work">
      <div className="strip">
        <span>Web apps</span>
        <img src="/assets/al-naseem.webp" alt="" loading="lazy" />
        <span>Websites</span>
        <img src="/assets/alpha-apex.webp" alt="" loading="lazy" />
        <span>Desktop software</span>
        <img src="/assets/forge-studio.webp" alt="" loading="lazy" />
        <span>Web apps</span>
        <img src="/assets/open-book.webp" alt="" loading="lazy" />
        <span>Websites</span>
        <span>Desktop software</span>
      </div>
      <div className="strip">
        <span>Realtime</span>
        <img src="/assets/streamguard.webp" alt="" loading="lazy" />
        <span>Open source</span>
        <img src="/assets/kathakkuttan.webp" alt="" loading="lazy" />
        <span>Linux tools</span>
        <img src="/assets/al-naseem.webp" alt="" loading="lazy" />
        <span>Realtime</span>
        <span>Open source</span>
        <span>Linux tools</span>
      </div>
    </section>
  );
}
