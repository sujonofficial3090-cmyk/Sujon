import { Globe, Mail, MessageCircle } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function FinaleCta() {
  return (
    <section className="finale" id="contact" data-dots="hills">
      <div className="shell" data-reveal="true">
        <h2>
          Got an idea?
          <br />
          <em>Let’s build it.</em>
        </h2>
        <span className="magnet-area">
          <a className="button" data-magnet="true" href={`mailto:${PROFILE.email}`}>
            Say hello <Mail size={18} className="icon" />
          </a>
        </span>
        <ul>
          <li>
            <a href={`mailto:${PROFILE.email}`}>
              <Mail size={18} className="icon" />
              {PROFILE.email}
            </a>
          </li>
          <li>
            <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} className="icon" />
              WhatsApp
            </a>
          </li>
          <li>
            <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer">
              <Globe size={18} className="icon" />
              Portfolio
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
