import { Link } from 'react-router-dom';
import { ArrowRight, FileCheck2, MessageSquareText, Mic } from 'lucide-react';
import { AI_SHOWCASE } from '../data/portfolio';

const ICON_MAP: Record<string, React.ReactNode> = {
  Mic: <Mic size={28} className="icon" />,
  MessageSquareText: <MessageSquareText size={28} className="icon" />,
  FileCheck2: <FileCheck2 size={28} className="icon" />,
};

export default function AIShowcaseSection() {
  return (
    <section id="ai" className="shell ai-work">
      <div className="home-heading">
        <h2>AI in the products I’ve built</h2>
        <Link className="text-link" to="/services/ai-integration">
          AI services <ArrowRight size={18} className="icon" />
        </Link>
      </div>

      <ul>
        {AI_SHOWCASE.map((item) => (
          <li key={item.slug}>
            {ICON_MAP[item.iconName]}
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <Link className="text-link" to={`/work/${item.slug}`}>
              {item.linkLabel} case study <ArrowRight size={18} className="icon" />
            </Link>
          </li>
        ))}
      </ul>

      <p className="ai-note">
        Core AI toolkit: ChatGPT, Claude, Google Gemini, Google Antigravity, AI-assisted coding
        and development, and AI-powered workflow optimization for production web teams.
      </p>
    </section>
  );
}
