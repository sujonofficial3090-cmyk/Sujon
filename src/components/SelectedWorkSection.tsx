import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SELECTED_PROJECTS } from '../data/portfolio';

export function ForgeWindowVisual() {
  return (
    <div className="forge-visual">
      <div className="forge-window">
        <div className="forge-toolbar">
          <b>Forge</b>
          <span>428 rows · A4 · 10-up</span>
        </div>
        <div className="forge-body">
          <aside>
            Template: Student ID
            <br />
            Faces: Auto-crop
            <br />
            Sheet: A4 Duplex
            <br />
            Export: Print PDF
          </aside>
          <div className="forge-canvas">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="id-card">
                <span className="id-stripe" />
                <span className="id-avatar" />
                <span className="id-lines">
                  <i style={{ width: '80%' }} />
                  <i style={{ width: '60%' }} />
                  <i style={{ width: '70%' }} />
                </span>
                <span className="id-barcode" />
              </div>
            ))}
          </div>
        </div>
        <div className="forge-caption">Rust · egui · Native Executable</div>
      </div>
    </div>
  );
}

export default function SelectedWorkSection() {
  return (
    <section id="projects" className="work-home">
      <div className="shell">
        <div className="home-heading" data-reveal="true">
          <h2>Selected work</h2>
          <Link className="text-link" to="/work">
            All 28 projects <ArrowRight size={18} className="icon" />
          </Link>
        </div>

        <div className="work-stack">
          {SELECTED_PROJECTS.map((project, idx) => (
            <div key={project.slug} className="work-card" data-p="cover">
              <article className={`work-inner tone-${project.tone}`}>
                <div className="work-copy">
                  <p className="work-category">
                    <span>{project.category}</span>
                    <span>
                      {idx + 1}/{SELECTED_PROJECTS.length}
                    </span>
                  </p>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <p className="work-stack-tags">{project.tags.join(' · ')}</p>
                  <Link className="work-link" to={`/work/${project.slug}`}>
                    View project <ArrowRight size={18} className="icon" />
                  </Link>
                </div>

                <div className="work-stage" data-tilt="true">
                  <div className="work-visual">
                    {project.isForgeVisual ? (
                      <ForgeWindowVisual />
                    ) : (
                      <img
                        src={project.image}
                        alt={`${project.title} project preview`}
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
