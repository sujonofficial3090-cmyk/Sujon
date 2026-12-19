import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Bot, Code2, CreditCard, Layers, Monitor } from 'lucide-react';
import { CORE_SERVICES, EXTRA_SERVICES } from '../data/portfolio';
import FinaleCta from '../components/FinaleCta';

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  Layers: <Layers className="icon" />,
  Wrench: <Code2 className="icon" />,
  Sparkles: <Bot className="icon" />,
  Monitor: <Monitor className="icon" />,
  GraduationCap: <BookOpen className="icon" />,
  Plug: <CreditCard className="icon" />,
};

const START_STATEMENT =
  'First, a conversation. Tell me about your business, your users, and what you want to change. From there, we can discuss the right scope, the next steps, and the approach that fits the project.'.split(
    ' '
  );

export default function ServicesPage() {
  const { slug } = useParams();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeService = slug
    ? [...CORE_SERVICES, ...EXTRA_SERVICES].find((s) => s.slug === slug)
    : null;

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">{activeService ? 'Service' : 'Services'}</p>
          <h1>
            {activeService ? (
              activeService.title
            ) : (
              <>
                From the first idea to <em>something real.</em>
              </>
            )}
          </h1>
          <p className="lede">
            {activeService
              ? activeService.description
              : 'Design and development with a practical purpose. Explore how I can help bring your next website, product, or workflow to life.'}
          </p>
          {activeService && (
            <div className="page-actions">
              <Link className="button" to="/book-a-call">
                Request a 1:1 session <ArrowRight size={18} className="icon" />
              </Link>
              <Link className="button button-outline" to="/services">
                All services
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="shell service-wheel">
        <div className="wheel-stage" aria-hidden="true">
          <div
            className="wheel"
            style={
              {
                '--count': CORE_SERVICES.length,
                '--active': activeIdx,
              } as React.CSSProperties
            }
          >
            {CORE_SERVICES.map((s, idx) => (
              <div
                key={s.slug}
                className={activeIdx === idx ? 'is-active' : undefined}
                style={{ '--i': idx } as React.CSSProperties}
              >
                {SERVICE_ICONS[s.iconName] || <Code2 className="icon" />}
              </div>
            ))}
          </div>
        </div>

        <ul>
          {CORE_SERVICES.map((s, idx) => (
            <li
              key={s.slug}
              className={activeIdx === idx ? 'is-active' : undefined}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
            >
              <Link to={`/services/${s.slug}`}>
                {SERVICE_ICONS[s.iconName] || <Code2 className="icon" />}
                <h2>{s.title}</h2>
                <p>{s.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell more-section" data-reveal="true">
        <h2>Also available</h2>
        <p>Smaller or more specific work, often part of one of the projects above.</p>
        <ul className="more-services">
          {EXTRA_SERVICES.map((s) => (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`}>{s.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell manifesto" data-reveal="true">
        <span className="section-label">How we start</span>
        <h2 className="sr-only">How we start</h2>
        <p className="statement" data-p="view">
          {START_STATEMENT.map((word, idx) => (
            <span
              key={idx}
              style={{ '--w': (idx / START_STATEMENT.length).toFixed(3) } as React.CSSProperties}
            >
              {word}{' '}
            </span>
          ))}
        </p>
        <div className="about-notes">
          <p>Have an existing website or an unfinished idea? That can be a starting point too.</p>
          <div className="page-actions">
            <Link className="button" to="/book-a-call">
              Request a 1:1 session <ArrowRight size={18} className="icon" />
            </Link>
            <Link className="button button-outline" to="/contact">
              Contact me
            </Link>
          </div>
        </div>
      </section>

      <FinaleCta />
    </>
  );
}
