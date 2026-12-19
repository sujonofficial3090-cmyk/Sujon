import { useEffect, useRef } from 'react';
import { Code2, Compass, PenTool, Rocket } from 'lucide-react';
import { PROCESS_STEPS } from '../data/portfolio';

const ICON_MAP: Record<string, React.ReactNode> = {
  Compass: <Compass className="icon" />,
  PenTool: <PenTool className="icon" />,
  Code2: <Code2 className="icon" />,
  Rocket: <Rocket className="icon" />,
};

export default function ProcessSection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      el.style.setProperty('--p', p.toFixed(4));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={ref} className="process">
      <div className="process-stage">
        <div className="shell process-grid">
          <h2>Four turns from idea to launch</h2>

          <ol className="cube">
            {PROCESS_STEPS.map((step, i) => (
              <li key={step.num} style={{ '--i': i } as React.CSSProperties}>
                <span>
                  {step.num}
                  {ICON_MAP[step.iconName]}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
