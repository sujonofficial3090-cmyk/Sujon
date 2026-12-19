import { Link } from 'react-router-dom';
import { ArrowRight, CreditCard, Mic, Trophy, Workflow } from 'lucide-react';
import { BUILD_NOTES } from '../data/portfolio';

const ICON_MAP: Record<string, React.ReactNode> = {
  Mic: <Mic size={28} className="journal-icon" />,
  Trophy: <Trophy size={28} className="journal-icon" />,
  Workflow: <Workflow size={28} className="journal-icon" />,
  CreditCard: <CreditCard size={28} className="journal-icon" />,
};

export default function BuildNotesSection() {
  const featured = BUILD_NOTES.filter((n) => n.featured);

  const handleGridMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const cards = e.currentTarget.querySelectorAll('a');
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--gx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--gy', `${e.clientY - rect.top}px`);
    });
  };

  return (
    <section className="shell journal-home">
      <div className="home-heading">
        <h2>Build notes</h2>
        <Link className="text-link" to="/blog">
          Read all notes <ArrowRight size={18} className="icon" />
        </Link>
      </div>

      <div className="journal-grid" data-spotlight="true" onMouseMove={handleGridMove}>
        {featured.map((note) => (
          <Link key={note.slug} to={`/blog/${note.slug}`}>
            {ICON_MAP[note.iconName]}
            <span>{note.category}</span>
            <h3>{note.title}</h3>
            <p>
              <time dateTime={note.dateIso}>{note.date}</time>
              <ArrowRight size={18} className="icon" />
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
