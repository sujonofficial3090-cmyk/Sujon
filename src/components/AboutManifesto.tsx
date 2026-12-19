import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Briefcase, Layers, Wrench } from 'lucide-react';

const STATEMENT_WORDS =
  'I build web applications, high-converting WordPress systems, and AI-powered workflows that hold up in real use: fast interfaces converted from Figma, dynamic CMS architectures, and automation that saves hours of manual work.'.split(
    ' '
  );

export default function AboutManifesto() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height * 0.5;
      const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      el.style.setProperty('--p', p.toFixed(4));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={sectionRef} id="about" className="shell manifesto">
      <span className="section-label">About Sujon</span>
      <h2 className="sr-only">About Sujon</h2>

      <p className="statement">
        {STATEMENT_WORDS.map((word, idx) => (
          <span
            key={idx}
            style={{ '--w': (idx / STATEMENT_WORDS.length).toFixed(3) } as React.CSSProperties}
          >
            {word}{' '}
          </span>
        ))}
      </p>

      <div className="manifesto-foot">
        <p>
          <strong>3+</strong>
          <span>
            years of experience building full-stack websites, WordPress platforms, and AI-assisted
            solutions for international clients
          </span>
        </p>

        <Link className="text-link" to="/about">
          More about me <ArrowRight size={18} className="icon" />
        </Link>
      </div>

      <ul className="quick-facts">
        <li>
          <Link to="/work">
            <Briefcase size={24} className="icon" />
            <strong>12+</strong>
            <span>projects</span>
          </Link>
        </li>
        <li>
          <Link to="/about">
            <Wrench size={24} className="icon" />
            <strong>39</strong>
            <span>tools I use</span>
          </Link>
        </li>
        <li>
          <Link to="/blog">
            <BookOpen size={24} className="icon" />
            <strong>4</strong>
            <span>build notes</span>
          </Link>
        </li>
        <li>
          <Link to="/services">
            <Layers size={24} className="icon" />
            <strong>12</strong>
            <span>services</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
