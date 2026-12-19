import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import DotCanvas from './components/DotCanvas';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import WorkPage from './pages/WorkPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ResumePage from './pages/ResumePage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import ContactPage from './pages/ContactPage';
import BookACallPage from './pages/BookACallPage';
import AdminPage from './pages/AdminPage';
import PrivacyPage from './pages/PrivacyPage';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function GlobalInteractions({ motionPaused }: { motionPaused: boolean }) {
  const { pathname, hash } = useLocation();

  // Scroll to top or hash on route change
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  // Global [data-p], [data-reveal], .service-rows li, [data-tilt], [data-spotlight], [data-magnet]
  useEffect(() => {
    const reduced = motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pEls = [...document.querySelectorAll<HTMLElement>('[data-p]')];

    const revealIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.reveal = 'in';
            revealIo.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px' }
    );

    if (!reduced) {
      [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight)
        .forEach((el) => {
          el.dataset.reveal = 'wait';
          revealIo.observe(el);
        });
    } else {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        el.dataset.reveal = 'in';
      });
    }

    const serviceIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute('data-active', entry.isIntersecting);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    document.querySelectorAll('.service-rows li').forEach((li) => serviceIo.observe(li));

    let scrollRaf = 0;
    const updateScrollProps = () => {
      scrollRaf = 0;
      const vh = window.innerHeight;
      if (reduced) {
        pEls.forEach((el) => el.style.removeProperty('--p'));
        return;
      }
      const vals = pEls.map((el) => {
        const rect = el.getBoundingClientRect();
        const mode = el.dataset.p;
        if (mode !== 'cover' && (rect.bottom < -vh || rect.top > 2 * vh)) return null;
        if (mode === 'pin') return clamp01(-rect.top / Math.max(1, rect.height - vh));
        if (mode === 'enter') return clamp01((vh - rect.top) / (0.62 * vh));
        if (mode === 'cover') {
          const nextRect = el.nextElementSibling?.getBoundingClientRect();
          return nextRect ? clamp01(1 - (nextRect.top - rect.top) / rect.height) : 0;
        }
        return clamp01((vh - rect.top) / (vh + rect.height));
      });
      vals.forEach((v, idx) => {
        if (v !== null) pEls[idx].style.setProperty('--p', v.toFixed(4));
      });
    };

    const scheduleScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollProps);
    };
    updateScrollProps();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll);

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let lastPtr: PointerEvent | null = null;
    let ptrRaf = 0;

    const updatePointerProps = () => {
      ptrRaf = 0;
      const e = lastPtr;
      if (!e) return;
      const target = e.target as HTMLElement | null;

      const tiltEl = target?.closest?.('[data-tilt]') as HTMLElement | null;
      if (tiltEl) {
        const rect = tiltEl.getBoundingClientRect();
        tiltEl.style.setProperty('--tx', ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
        tiltEl.style.setProperty('--ty', ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
      }

      const spotEl = target?.closest?.('[data-spotlight]') as HTMLElement | null;
      if (spotEl) {
        const children = [...spotEl.children] as HTMLElement[];
        const rects = children.map((c) => c.getBoundingClientRect());
        children.forEach((c, i) => {
          c.style.setProperty('--gx', `${e.clientX - rects[i].left}px`);
          c.style.setProperty('--gy', `${e.clientY - rects[i].top}px`);
        });
      }

      document.querySelectorAll<HTMLElement>('[data-magnet]').forEach((el) => {
        const parent = el.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const dx = e.clientX - rect.left - rect.width / 2;
        const dy = e.clientY - rect.top - rect.height / 2;
        const hit = Math.abs(dx) < rect.width / 2 + 70 && Math.abs(dy) < rect.height / 2 + 70;
        el.style.translate = hit ? `${0.3 * dx}px ${0.3 * dy}px` : '';
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!fine.matches || reduced) return;
      lastPtr = e;
      if (!ptrRaf) ptrRaf = requestAnimationFrame(updatePointerProps);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      revealIo.disconnect();
      serviceIo.disconnect();
      cancelAnimationFrame(scrollRaf);
      cancelAnimationFrame(ptrRaf);
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('resize', scheduleScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [pathname, motionPaused]);

  return null;
}

const ROUTE_ICONS = {
  about:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9.5%207.5C9.5%206.4%208.3%206%206.5%206S3.2%206.7%203.2%208.5c0%202.8%206.5%202%206.5%205.5%200%202-1.8%203-3.8%203s-3.4-.8-3.4-2%22%2F%3E%3Cpath%20d%3D%22M13%2017V6l4%206%204-6v11%22%2F%3E%3C%2Fsvg%3E',
  services:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m18%2016%204-4-4-4%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22m6%208-4%204%204%204%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22m14.5%204-5%2016%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E',
  work:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12.83%202.18a2%202%200%200%200-1.66%200L2.6%206.08a1%201%200%200%200%200%201.83l8.58%203.91a2%202%200%200%200%201.66%200l8.58-3.9a1%201%200%200%200%200-1.83z%22%20%2F%3E%3Cpath%20d%3D%22M2%2012a1%201%200%200%200%20.58.91l8.6%203.91a2%202%200%200%200%201.65%200l8.58-3.9A1%201%200%200%200%2022%2012%22%20%2F%3E%3Cpath%20d%3D%22M2%2017a1%201%200%200%200%20.58.91l8.6%203.91a2%202%200%200%200%201.65%200l8.58-3.9A1%201%200%200%200%2022%2017%22%20%2F%3E%3C%2Fsvg%3E',
  caseStudy:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%0A%20%20%3Cpath%20d%3D%22M12%205v16%22%20%2F%3E%0A%20%20%3Cpath%20d%3D%22M20.001%2019A2%202%200%200%200%2022%2017V5a2%202%200%200%200-1.999-2L16%203.002A5%205%200%200%200%2012%205a5%205%200%200%200-4-2H4a2%202%200%200%200-2%202v12a2%202%200%200%200%201.999%202H8a5%205%200%200%201%204%202%205%205%200%200%201%204-2z%22%20%2F%3E%0A%3C%2Fsvg%3E',
  blog:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m12%2019%207-7%203%203-7%207-3-3z%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22m18%2013-1.5-7.5L2%202l3.5%2014.5L13%2018l5-5z%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22m2%202%207.586%207.586%22%3E%3C%2Fpath%3E%3Ccircle%20cx%3D%2211%22%20cy%3D%2211%22%20r%3D%222%22%3E%3C%2Fcircle%3E%3C%2Fsvg%3E',
  contact:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7.9%2020A9%209%200%201%200%204%2016.1L2%2022Z%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E',
  book:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%202v3%22%20%2F%3E%3Cpath%20d%3D%22M16%202v3%22%20%2F%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%222%22%20%2F%3E%3Cpath%20d%3D%22M3%209h18%22%20%2F%3E%3Cpath%20d%3D%22m9%2015%202%202%204-4%22%20%2F%3E%3C%2Fsvg%3E',
  privacy:
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22320%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%2210%22%3E%3C%2Fcircle%3E%3Cpath%20d%3D%22M12%202a14.5%2014.5%200%200%200%200%2020%2014.5%2014.5%200%200%200%200-20%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M2%2012h20%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E',
};

function AppShell({
  motionPaused,
  onToggleMotion,
}: {
  motionPaused: boolean;
  onToggleMotion: () => void;
}) {
  const { pathname } = useLocation();

  let routeIcon: string | undefined;
  if (pathname.startsWith('/about')) routeIcon = ROUTE_ICONS.about;
  else if (pathname.startsWith('/services')) routeIcon = ROUTE_ICONS.services;
  else if (pathname === '/work' || pathname === '/work/') routeIcon = ROUTE_ICONS.work;
  else if (pathname.startsWith('/work/')) routeIcon = ROUTE_ICONS.caseStudy;
  else if (pathname.startsWith('/blog')) routeIcon = ROUTE_ICONS.blog;
  else if (pathname.startsWith('/contact')) routeIcon = ROUTE_ICONS.contact;
  else if (pathname.startsWith('/book-a-call')) routeIcon = ROUTE_ICONS.book;
  else if (pathname.startsWith('/privacy')) routeIcon = ROUTE_ICONS.privacy;
  else if (pathname.startsWith('/resume')) routeIcon = ROUTE_ICONS.about;

  return (
    <>
      <GlobalInteractions motionPaused={motionPaused} />
      <DotCanvas motionPaused={motionPaused} icon={routeIcon} />
      <Header motionPaused={motionPaused} onToggleMotion={onToggleMotion} />
      <main id="main" className={pathname === '/' ? 'home-page' : undefined}>
        <Routes>
          <Route path="/" element={<HomePage motionPaused={motionPaused} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServicesPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<ProjectDetailPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book-a-call" element={<BookACallPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<HomePage motionPaused={motionPaused} />} />
        </Routes>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

export default function App() {
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    if (motionPaused) {
      document.documentElement.setAttribute('data-motion', 'paused');
    } else {
      document.documentElement.removeAttribute('data-motion');
    }
  }, [motionPaused]);

  return (
    <BrowserRouter>
      <AppShell
        motionPaused={motionPaused}
        onToggleMotion={() => setMotionPaused((prev) => !prev)}
      />
    </BrowserRouter>
  );
}
