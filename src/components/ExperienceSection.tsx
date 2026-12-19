import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolio';

export default function ExperienceSection() {
  const featured = EXPERIENCES.slice(0, 2);

  return (
    <section id="experience" className="shell experience-home">
      <div className="home-heading">
        <h2>Experience</h2>
        <Link className="text-link" to="/resume">
          Resume <ArrowRight size={18} className="icon" />
        </Link>
      </div>

      <ol className="timeline">
        {featured.map((exp) => (
          <li key={exp.company}>
            <p className="timeline-when">{exp.period}</p>
            <div>
              <h3>
                {exp.role}
                <span>
                  {exp.company} · {exp.meta}
                </span>
              </h3>
              <p className="timeline-type">{exp.type}</p>
              <p>{exp.summary}</p>
              <ul>
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              {exp.caseStudySlug && (
                <Link className="text-link" to={`/work/${exp.caseStudySlug}`}>
                  Read the {exp.caseStudyLabel} case study <ArrowRight size={18} className="icon" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
