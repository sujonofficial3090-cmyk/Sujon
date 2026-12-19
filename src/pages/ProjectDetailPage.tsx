import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ALL_PROJECTS } from '../data/portfolio';
import { ForgeWindowVisual } from '../components/SelectedWorkSection';
import FinaleCta from '../components/FinaleCta';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const idx = ALL_PROJECTS.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? ALL_PROJECTS[idx] : ALL_PROJECTS[0];
  const nextProject = ALL_PROJECTS[(idx + 1) % ALL_PROJECTS.length];

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="lede">{project.summary}</p>
          <div className="page-actions">
            <Link className="button button-outline" to="/work">
              <ArrowLeft size={18} className="icon" /> All projects
            </Link>
            {project.repoUrl && (
              <a
                className="button"
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on GitHub <ArrowUpRight size={18} className="icon" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="shell">
        <div className={`project-stand tone-${project.tone}`}>
          <div data-p="enter">
            {project.isForgeVisual ? (
              <ForgeWindowVisual />
            ) : project.image ? (
              <img src={project.image} alt={`${project.title} screenshot`} />
            ) : (
              <div className="project-placeholder">
                <span className="pill">{project.category}</span>
                <strong>{project.title}</strong>
                <b>{project.summary}</b>
                <small>{project.tags.join(' · ')}</small>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="shell doc">
        <aside className="doc-side">
          <nav className="doc-nav" aria-label="Case study sections">
            <p>On this page</p>
            <ol>
              <li>
                <a href="#overview" aria-current="true">
                  Overview
                </a>
              </li>
              {project.features && (
                <li>
                  <a href="#features">Key capabilities</a>
                </li>
              )}
              {project.decisions && (
                <li>
                  <a href="#decisions">Architecture decisions</a>
                </li>
              )}
            </ol>
          </nav>

          <div className="doc-links">
            <Link className="button" to="/book-a-call">
              Discuss a similar project
            </Link>
          </div>
        </aside>

        <div className="doc-body">
          <div className="doc-glance">
            <div>
              <span>At a glance</span>
              <strong>{project.title}</strong>
              <p>{project.outcome || project.summary}</p>
            </div>
            <dl>
              <div>
                <dt>Category</dt>
                <dd>{project.category}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{project.role || 'Full-Stack Developer'}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{project.year || '2025 – 2026'}</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd>{project.stack || project.tags.join(', ')}</dd>
              </div>
            </dl>
          </div>

          <section id="overview" className="doc-section">
            <h2>Overview</h2>
            <p>{project.overview || project.summary}</p>
            <div className="tag-list" style={{ marginTop: 24 }}>
              {project.tags.map((t) => (
                <span key={t} className="pill">
                  {t}
                </span>
              ))}
            </div>
          </section>

          {project.features && (
            <section id="features" className="doc-section">
              <h2>Key capabilities</h2>
              <div className="doc-features">
                {project.features.map((f) => (
                  <article key={f.title}>
                    <h3>{f.title}</h3>
                    <p>{f.detail}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {project.decisions && (
            <section id="decisions" className="doc-section">
              <h2>Architecture decisions</h2>
              <dl className="doc-decisions">
                {project.decisions.map((d) => (
                  <div key={d.title}>
                    <dt>{d.title}</dt>
                    <dd>{d.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </section>

      <section className="shell next-link">
        <Link className={`tone-${nextProject.tone}`} to={`/work/${nextProject.slug}`} data-tilt="true">
          <span>Next project</span>
          <strong>{nextProject.title}</strong>
          <div>
            {nextProject.image ? (
              <img src={nextProject.image} alt="" />
            ) : (
              <ArrowRight size={64} className="icon" />
            )}
          </div>
        </Link>
      </section>

      <FinaleCta />
    </>
  );
}
