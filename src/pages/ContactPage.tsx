import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import FinaleCta from '../components/FinaleCta';

export default function ContactPage() {
  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">Contact</p>
          <h1>
            Say hello.
            <br />
            Let’s <em>talk.</em>
          </h1>
          <p className="lede">
            Work, a collaboration, or a custom web &amp; AI project. Email or WhatsApp is the best
            way to reach me.
          </p>

          <div className="page-actions">
            <a className="button" href={`mailto:${PROFILE.email}`}>
              <Mail size={18} className="icon" /> Send an email
            </a>
            <a
              className="button button-outline"
              href={PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} className="icon" /> WhatsApp
            </a>
            <Link className="text-link" to="/book-a-call">
              Request a 1:1 session <ArrowRight size={18} className="icon" />
            </Link>
          </div>
        </div>
      </section>

      <section className="services-home contact-rows" data-reveal="true">
        <div className="shell">
          <ul className="service-rows">
            <li>
              <a href={`mailto:${PROFILE.email}`}>
                <h2>{PROFILE.email}</h2>
                <p>A line or two about what you have in mind is plenty.</p>
                <Mail size={26} className="icon" />
              </a>
            </li>
            <li>
              <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <h2>Message me</h2>
                <p>WhatsApp, {PROFILE.phoneDisplay}</p>
                <MessageCircle size={26} className="icon" />
              </a>
            </li>
            <li>
              <a href={`tel:${PROFILE.phone}`}>
                <h2>{PROFILE.phoneDisplay}</h2>
                <p>Based in {PROFILE.location}, {PROFILE.country}.</p>
                <Phone size={26} className="icon" />
              </a>
            </li>
          </ul>

          <div className="more-section">
            <h2>Elsewhere on the internet</h2>
            <ul className="more-services">
              <li>
                <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer">
                  Portfolio <ArrowUpRight size={16} className="icon" style={{ marginLeft: 6 }} />
                </a>
              </li>
              <li>
                <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp <ArrowUpRight size={16} className="icon" style={{ marginLeft: 6 }} />
                </a>
              </li>
              <li>
                <a href={`mailto:${PROFILE.email}`}>
                  Email <ArrowUpRight size={16} className="icon" style={{ marginLeft: 6 }} />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <FinaleCta />
    </>
  );
}
