import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Code2 } from 'lucide-react';
import { EXPERIENCES, PROFILE, TOOLKIT_SKILLS } from '../data/portfolio';
import FinaleCta from '../components/FinaleCta';

const ABOUT_STATEMENT =
  'I’m MD Sujon Mia, a Full-Stack Web Developer & AI Expert with 3+ years of professional experience building responsive, high-performance, and conversion-focused websites and web applications for international clients.'.split(
    ' '
  );

export default function AboutPage() {
  const row1 = TOOLKIT_SKILLS.slice(0, 13);
  const row2 = TOOLKIT_SKILLS.slice(13, 26);
  const row3 = TOOLKIT_SKILLS.slice(26);

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">Banasree, Rampura · Dhaka, Bangladesh</p>
          <h1>
            A developer.
            <br />
            An AI builder.
            <br />
            A <em>problem solver.</em>
          </h1>
          <p className="lede">
            I’m {PROFILE.brand} ({PROFILE.fullName}), a Full-Stack Web Developer and AI Expert based
            in {PROFILE.location}, {PROFILE.country}. I turn Figma designs and complex business
            ideas into fast, scalable digital products.
          </p>
        </div>
      </section>

      <section className="portrait-band">
        <div className="marquee" aria-hidden="true">
          <div>
            <span>Full-stack web developer</span>
            <span>AI expert</span>
            <span>Senior WordPress architect</span>
          </div>
          <div>
            <span>Full-stack web developer</span>
            <span>AI expert</span>
            <span>Senior WordPress architect</span>
          </div>
        </div>
        <figure data-tilt="true">
          <img src="/assets/sujon-hero.jpg" alt={PROFILE.fullName} />
          <figcaption>Banasree, Rampura · Dhaka, Bangladesh</figcaption>
        </figure>
      </section>

      <section className="shell manifesto" data-reveal="true">
        <span className="section-label">The person behind the work</span>
        <h2 className="sr-only">The person behind the work</h2>
        <p className="statement" data-p="view">
          {ABOUT_STATEMENT.map((word, idx) => (
            <span
              key={idx}
              style={{ '--w': (idx / ABOUT_STATEMENT.length).toFixed(3) } as React.CSSProperties}
            >
              {word}{' '}
            </span>
          ))}
        </p>
        <div className="about-notes">
          <p>
            My core strengths span full-stack frontend engineering (React, Next.js, TypeScript,
            HTML5, CSS3, JavaScript), WordPress &amp; WooCommerce (Elementor Pro, Crocoblock,
            JetEngine, ACF, CPTs), and AI-assisted development with Claude, Google Gemini, ChatGPT,
            and Google Antigravity.
          </p>
          <div>
            <p>
              Alongside agency roles at SparkTech Agency, Frontiar Labs, DesignSilc Digital, and
              Canadian Web Designs, I’ve delivered international projects on Fiverr &amp; Upwork.
              Read how I work in my <Link to="/blog">build notes</Link>.
            </p>
            <div className="page-actions">
              <Link className="button" to="/work">
                See my projects <ArrowRight size={18} className="icon" />
              </Link>
              <a
                className="button button-outline"
                href={PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp <ArrowUpRight size={18} className="icon" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="experience" className="shell experience-home" data-reveal="true">
        <div className="home-heading">
          <h2>Experience</h2>
          <Link className="text-link" to="/resume">
            View resume <ArrowRight size={18} className="icon" />
          </Link>
        </div>

        <ol className="timeline">
          {EXPERIENCES.map((exp) => (
            <li key={`${exp.company}-${exp.period}`}>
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

      <section className="skill-floor">
        <div className="shell home-heading">
          <h2>The tools behind the thinking</h2>
          <Link className="text-link" to="/resume">
            View full CV <ArrowRight size={18} className="icon" />
          </Link>
        </div>

        <div className="floor-view">
          <div className="floor" data-p="view">
            {[row1, row2, row3].map((row, idx) => (
              <ul key={idx}>
                {[...row, ...row].map((skill, sIdx) => (
                  <li key={`${skill}-${sIdx}`}>
                    <Code2 className="icon" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      <FinaleCta />
    </>
  );
}
