import { Link } from 'react-router-dom';
import { ArrowUp, Globe, Mail, MessageCircle, Phone } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function Footer() {
  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-columns">
          <div>
            <Link to="/" className="footer-name">
              {PROFILE.brand}
            </Link>
            <p>
              Full-Stack Web Developer &amp; AI Expert in Dhaka, Bangladesh, building web apps,
              WordPress systems, and AI-powered workflows.
            </p>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <a href={`tel:${PROFILE.phone}`}>{PROFILE.phoneDisplay}</a>
            <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp
            </a>
            <div className="social-links">
              <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer" aria-label="Portfolio">
                <Globe size={18} />
              </a>
              <a href={`mailto:${PROFILE.email}`} aria-label="Email">
                <Mail size={18} />
              </a>
              <a href={`tel:${PROFILE.phone}`} aria-label="Phone">
                <Phone size={18} />
              </a>
              <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          <div>
            <h2>Explore</h2>
            <Link to="/about">About</Link>
            <Link to="/work">Work</Link>
            <Link to="/resume">Resume</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/book-a-call">Book 1:1 session</Link>
            <Link to="/contact">Contact</Link>
            <a href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer">
              Portfolio
            </a>
          </div>

          <div>
            <h2>Services</h2>
            <Link to="/services/custom-software">Full-Stack Web Apps</Link>
            <Link to="/services/ai-integration">AI &amp; Automation</Link>
            <Link to="/services/wordpress-development">WordPress &amp; WooCommerce</Link>
            <Link to="/services/ui-ux">Figma to Frontend</Link>
            <Link to="/services/speed-seo">Speed &amp; On-Page SEO</Link>
            <Link to="/services/api-payment-integration">API &amp; Payments</Link>
            <Link to="/services">All services</Link>
          </div>

          <div>
            <h2>Selected projects</h2>
            <Link to="/work/al-naseem">Al Naseem</Link>
            <Link to="/work/alpha-apex">Alpha Apex</Link>
            <Link to="/work/the-open-book">The Open Book</Link>
            <Link to="/work/forge-studio">Forge Studio</Link>
            <Link to="/work/stream-guard">Stream Guard</Link>
            <Link to="/work/kathakkuttan">Kathakkuttan</Link>
            <Link to="/work">All projects</Link>

            <h2 className="footer-subheading">Based in</h2>
            <p>
              Banasree, Rampura
              <br />
              Dhaka, Bangladesh
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {PROFILE.fullName}. Built in Bangladesh.</span>
          <Link to="/privacy">Privacy Policy</Link>
          <a href="#top" onClick={scrollToTop}>
            Back to top <ArrowUp size={16} className="icon" />
          </a>
        </div>
      </div>
    </footer>
  );
}
