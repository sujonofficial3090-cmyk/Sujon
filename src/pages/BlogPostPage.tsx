import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BUILD_NOTES } from '../data/portfolio';
import FinaleCta from '../components/FinaleCta';

export default function BlogPostPage() {
  const { slug } = useParams();
  const idx = BUILD_NOTES.findIndex((n) => n.slug === slug);
  const note = idx >= 0 ? BUILD_NOTES[idx] : BUILD_NOTES[0];
  const nextNote = BUILD_NOTES[(idx + 1) % BUILD_NOTES.length];

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">
            {note.category} · {note.date}
          </p>
          <h1>{note.title}</h1>
          <p className="lede">{note.summary}</p>
        </div>
      </section>

      <section className="shell page-section">
        <article className="prose article">
          {note.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          {note.codeSnippet && (
            <pre>
              <code>{note.codeSnippet}</code>
            </pre>
          )}

          <div className="page-actions">
            <Link className="button button-outline" to="/blog">
              <ArrowLeft size={18} className="icon" /> All build notes
            </Link>
            <Link className="button" to={`/blog/${nextNote.slug}`}>
              Next: {nextNote.category} <ArrowRight size={18} className="icon" />
            </Link>
          </div>
        </article>
      </section>

      <FinaleCta />
    </>
  );
}
