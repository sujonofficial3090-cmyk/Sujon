import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export default function PathwaysSection() {
  return (
    <section id="pathways-title" className="shell pathways" aria-labelledby="pathways-heading">
      <h2 id="pathways-heading" className="sr-only">
        Where would you like to start?
      </h2>

      <article>
        <span className="section-label">Hiring</span>
        <h3>See what I’ve shipped and how I work</h3>
        <ul>
          <li>
            <Link to="/resume">
              <span>Resume</span>
              <ArrowRight size={18} className="icon" />
            </Link>
          </li>
          <li>
            <a href="#experience">
              <span>Experience</span>
              <ArrowRight size={18} className="icon" />
            </a>
          </li>
          <li>
            <Link to="/work">
              <span>Case studies with architecture and decisions</span>
              <ArrowRight size={18} className="icon" />
            </Link>
          </li>
          <li>
            <a href="https://sujon-portfolio.vercel.app" target="_blank" rel="noopener noreferrer">
              <span>Portfolio</span>
              <ArrowUpRight size={18} className="icon" />
            </a>
          </li>
          <li>
            <a href="mailto:sujonofficial3090@gmail.com">
              <span>Email</span>
              <ArrowUpRight size={18} className="icon" />
            </a>
          </li>
        </ul>
      </article>

      <article>
        <span className="section-label">Building something</span>
        <h3>Tell me the problem, I’ll tell you what I’d build</h3>
        <ul>
          <li>
            <Link to="/services">
              <span>What I can build for you</span>
              <ArrowRight size={18} className="icon" />
            </Link>
          </li>
          <li>
            <a href="#projects">
              <span>Live products you can open</span>
              <ArrowRight size={18} className="icon" />
            </a>
          </li>
          <li>
            <Link to="/contact">
              <span>Start a project</span>
              <ArrowRight size={18} className="icon" />
            </Link>
          </li>
          <li>
            <a href="https://wa.me/8801942843090" target="_blank" rel="noopener noreferrer">
              <span>Message on WhatsApp</span>
              <ArrowUpRight size={18} className="icon" />
            </a>
          </li>
          <li>
            <Link to="/book-a-call">
              <span>Request a 1:1 session</span>
              <ArrowRight size={18} className="icon" />
            </Link>
          </li>
        </ul>
      </article>
    </section>
  );
}
