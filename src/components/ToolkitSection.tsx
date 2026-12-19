import { useEffect, useRef } from 'react';
import { Code2 } from 'lucide-react';
import { TOOLKIT_SKILLS } from '../data/portfolio';

interface ToolkitSectionProps {
  motionPaused: boolean;
}

export default function ToolkitSection({ motionPaused }: ToolkitSectionProps) {
  const sphereRef = useRef<HTMLUListElement>(null);
  const rotRef = useRef({ rx: 0.25, ry: 0.4, vx: 0.0018, vy: 0.0032 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const ul = sphereRef.current;
    if (!ul) return;
    const items = Array.from(ul.children) as HTMLElement[];
    const n = items.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // Precompute Fibonacci sphere unit coordinates
    const points = items.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
      };
    });

    let raf = 0;

    const render = () => {
      const rect = ul.getBoundingClientRect();
      const radius = Math.min(rect.width * 0.36, rect.height * 0.42, 340);

      if (!dragRef.current.active && !motionPaused) {
        rotRef.current.ry += rotRef.current.vy;
        rotRef.current.rx += rotRef.current.vx;
        // Dampen extra velocity back toward idle spin
        rotRef.current.vx = rotRef.current.vx * 0.96 + 0.0012 * 0.04;
        rotRef.current.vy = rotRef.current.vy * 0.96 + 0.0032 * 0.04;
      }

      const cosX = Math.cos(rotRef.current.rx);
      const sinX = Math.sin(rotRef.current.rx);
      const cosY = Math.cos(rotRef.current.ry);
      const sinY = Math.sin(rotRef.current.ry);

      for (let i = 0; i < n; i++) {
        const pt = points[i];
        // Rotate around Y then X
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.z * cosY + pt.x * sinY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + pt.y * sinX;

        const depth = (z2 + 1) / 2; // 0 (back) .. 1 (front)
        const scale = 0.68 + depth * 0.46;
        const px = x1 * radius;
        const py = y2 * radius * 0.85;

        const el = items[i];
        el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = (0.24 + depth * 0.76).toFixed(2);
        el.style.zIndex = String(Math.round(depth * 100));
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [motionPaused]);

  const onPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    rotRef.current.ry += dx * 0.006;
    rotRef.current.rx -= dy * 0.006;
    rotRef.current.vy = dx * 0.0025;
    rotRef.current.vx = -dy * 0.0025;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLUListElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <section className="toolkit" data-dots="globe" aria-label="Technology toolkit">
      <div className="shell toolkit-heading">
        <h2>My toolkit</h2>
        <p>Drag to spin it.</p>
      </div>

      <ul
        ref={sphereRef}
        className="skill-sphere"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {TOOLKIT_SKILLS.map((skill) => (
          <li key={skill}>
            <Code2 size={18} className="icon" />
            <span>{skill}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
