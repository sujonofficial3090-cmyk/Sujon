import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Menu, Pause, Play, X } from 'lucide-react';

interface HeaderProps {
  motionPaused: boolean;
  onToggleMotion: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/resume', label: 'Resume' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function Header({ motionPaused, onToggleMotion }: HeaderProps) {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overAccent, setOverAccent] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 160 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 8 || y < 120) {
        setHidden(false);
      }
      lastY = y;

      // Check if header overlaps an accent spill section
      const spill = document.querySelector('.spill');
      if (spill) {
        const rect = spill.getBoundingClientRect();
        setOverAccent(rect.top <= 76 && rect.bottom >= 0);
      } else {
        setOverAccent(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('dialog-open', mobileOpen);
    return () => document.body.classList.remove('dialog-open');
  }, [mobileOpen]);

  const isCurrent = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(to + '/');
  };

  return (
    <header
      className={`site-header${scrolled ? ' scrolled' : ''}`}
      data-hidden={hidden && !mobileOpen ? 'true' : undefined}
      data-tone={overAccent && !mobileOpen ? 'accent' : undefined}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="shell nav-shell">
        <Link className="logo" to="/">
          Sujon<span>.</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isCurrent(item.to) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="motion-toggle"
            onClick={onToggleMotion}
            aria-pressed={motionPaused}
            title={motionPaused ? 'Resume motion' : 'Pause motion'}
          >
            {motionPaused ? <Play size={18} className="icon" /> : <Pause size={18} className="icon" />}
            <span>{motionPaused ? 'Resume motion' : 'Pause motion'}</span>
          </button>

          <Link className="button booking-button" to="/book-a-call">
            <Calendar size={18} className="icon" />
            <span>Book a session</span>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} className="icon" /> : <Menu size={22} className="icon" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav-drawer"
        className="mobile-nav"
        aria-label="Mobile"
        hidden={!mobileOpen}
      >
        {NAV_LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            aria-current={isCurrent(item.to) ? 'page' : undefined}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </Link>
        ))}

        <button
          type="button"
          className="motion-toggle"
          onClick={onToggleMotion}
          aria-pressed={motionPaused}
        >
          {motionPaused ? <Play size={18} className="icon" /> : <Pause size={18} className="icon" />}
          <span>{motionPaused ? 'Resume motion' : 'Pause motion'}</span>
        </button>

        <Link to="/book-a-call" onClick={() => setMobileOpen(false)}>
          <Calendar size={18} className="icon" />
          <span>Book a session</span>
        </Link>
      </nav>
    </header>
  );
}
