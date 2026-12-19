import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CORE_SERVICES, EXTRA_SERVICES } from '../data/portfolio';

export default function ServicesSection() {
  return (
    <section id="services" className="services-home">
      <div className="shell">
        <div className="home-heading">
          <h2>What I can build for you</h2>
          <Link className="text-link" to="/services">
            All 18 services <ArrowRight size={18} className="icon" />
          </Link>
        </div>

        <ul className="service-rows">
          {CORE_SERVICES.map((service) => (
            <li key={service.slug}>
              <Link to={`/services/${service.slug}`}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ArrowUpRight size={26} className="icon" />
              </Link>
            </li>
          ))}
        </ul>

        <ul className="more-services" aria-label="Additional services">
          {EXTRA_SERVICES.slice(0, 6).map((item) => (
            <li key={item.slug}>
              <Link to={`/services/${item.slug}`}>{item.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
