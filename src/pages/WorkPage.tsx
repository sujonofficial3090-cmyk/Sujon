import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ALL_PROJECTS } from '../data/portfolio';
import { ForgeWindowVisual } from '../components/SelectedWorkSection';
import FinaleCta from '../components/FinaleCta';

const FILTERS = ['All work', 'Websites', 'Web apps', 'Tools'] as const;

export default function WorkPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All work');

  const visible =
    filter === 'All work'
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((p) => p.filterGroup === filter);

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">Selected &amp; shipped work</p>
          <h1>
            Things I’ve <em>built.</em>
          </h1>
          <p className="lede">
            Web apps, websites and software tools. Many are live, and most of the code is on GitHub.
          </p>
        </div>
      </section>

      <section className="shell page-section" data-reveal="true">
        <div className="work-controls">
          <div className="filters" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter${filter === f ? ' active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <a
            className="text-link"
            href="https://sujon-portfolio.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Portfolio <ArrowUpRight size={18} className="icon" />
          </a>
        </div>

        <div className="project-grid2 work-grid">
          {visible.map((project) => (
            <article key={project.slug} className="project-card">
              <Link to={`/work/${project.slug}`}>
                <div className={`project-image tone-${project.tone}`} data-tilt="true">
                  <span>
                    {project.isForgeVisual ? (
                      <ForgeWindowVisual />
                    ) : project.image ? (
                      <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
                    ) : (
                      <div className="project-placeholder">
                        <span className="pill">{project.category}</span>
                        <strong>{project.title}</strong>
                        <b>{project.summary}</b>
                        <small>{project.tags.join(' · ')}</small>
                      </div>
                    )}
                  </span>
                </div>

                <div className="project-card-copy">
                  <span className="section-label" style={{ marginBottom: 8 }}>
                    {project.category}
                  </span>
                  <h3>
                    {project.title} <ArrowRight size={20} className="icon" />
                  </h3>
                  <p>{project.summary}</p>
                  <div className="tag-list">
                    {project.tags.map((tag) => (
                      <span key={tag} className="pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <FinaleCta />
    </>
  );
}
