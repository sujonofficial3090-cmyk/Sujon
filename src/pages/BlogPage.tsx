import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BUILD_NOTES } from '../data/portfolio';
import FinaleCta from '../components/FinaleCta';

export default function BlogPage() {
  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">Journal &amp; architecture</p>
          <h1>
            Build notes <em>from my desk.</em>
          </h1>
          <p className="lede">
            Short write-ups of how my own projects work inside: the decisions, the trade-offs, and
            the parts that were harder than they looked.
          </p>
        </div>
      </section>

      <section className="shell page-section">
        <div className="journal-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(290px, 100%), 1fr))' }}>
          {BUILD_NOTES.map((note) => (
            <Link key={note.slug} to={`/blog/${note.slug}`}>
              <span>{note.category}</span>
              <h3>{note.title}</h3>
              <p style={{ color: 'var(--soft)', marginBottom: 20, fontSize: '0.95rem', display: 'block' }}>
                {note.summary}
              </p>
              <p>
                <time dateTime={note.dateIso}>{note.date}</time>
                <ArrowRight size={18} className="icon" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <FinaleCta />
    </>
  );
}
