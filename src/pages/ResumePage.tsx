import { Link } from 'react-router-dom';
import { ArrowRight, Printer } from 'lucide-react';
import { CORE_SERVICES, EXPERIENCES, PROFILE, SELECTED_PROJECTS, TOOLKIT_SKILLS } from '../data/portfolio';

export default function ResumePage() {
  return (
    <div className="shell resume-page">
      <header>
        <h1>{PROFILE.fullName}</h1>
        <p className="lede">
          {PROFILE.role} · {PROFILE.location}, {PROFILE.country}
        </p>

        <div className="resume-meta">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <a href={`tel:${PROFILE.phone}`}>{PROFILE.phoneDisplay}</a>
          <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp: {PROFILE.phoneDisplay}
          </a>
          <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer">
            sujon-portfolio.vercel.app
          </a>
        </div>

        <div className="page-actions no-print">
          <button type="button" className="button" onClick={() => window.print()}>
            <Printer size={18} className="icon" />
            Download PDF / Print
          </button>
          <Link className="button button-outline" to="/contact">
            Contact me
          </Link>
        </div>
      </header>

      <h2>Professional Summary</h2>
      <p>
        Full-Stack Web Developer, AI Expert, and Senior WordPress Developer with 3+ years of
        professional experience building responsive, high-performance, and conversion-focused
        websites for international clients. Specialized in React, Next.js, TypeScript, WordPress,
        Elementor Pro, WooCommerce, Crocoblock, JetEngine, custom post types, and AI-assisted
        development with ChatGPT, Claude, Google Gemini, and Google Antigravity.
      </p>

      <h2>Experience</h2>
      <ol className="timeline">
        {EXPERIENCES.map((exp) => (
          <li key={`${exp.company}-${exp.period}`}>
            <p className="timeline-when">{exp.period}</p>
            <div>
              <h3>
                {exp.role}
                <span>
                  {exp.company} · {exp.meta} ({exp.type})
                </span>
              </h3>
              <p>{exp.summary}</p>
              <ul>
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              {exp.caseStudySlug && (
                <Link className="text-link no-print" to={`/work/${exp.caseStudySlug}`}>
                  Read the {exp.caseStudyLabel} case study <ArrowRight size={18} className="icon" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>

      <h2>Selected projects</h2>
      <ul className="resume-projects">
        {SELECTED_PROJECTS.map((p) => (
          <li key={p.slug}>
            <b>
              <Link to={`/work/${p.slug}`}>{p.title}</Link>
            </b>
            : {p.summary} <span className="dim">({p.tags.join(', ')})</span>
          </li>
        ))}
      </ul>

      <h2>What I build</h2>
      <ul className="resume-skills">
        {CORE_SERVICES.map((s) => (
          <li key={s.slug}>{s.title}</li>
        ))}
      </ul>

      <h2>Education</h2>
      <ul className="resume-projects">
        <li>
          <b>Bachelor of Arts (B.A.) — Honors (Running)</b>, Government Islampur College
        </li>
        <li>
          <b>Higher Secondary Certificate (HSC)</b>, Dewanganj High School · 2022 – 2023
        </li>
      </ul>

      <h2>Languages</h2>
      <p>Bangla (Native), English (Professional Working Proficiency), Hindi (Fluent)</p>

      <h2>Core Skills</h2>
      <ul className="resume-skills">
        {TOOLKIT_SKILLS.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    </div>
  );
}
