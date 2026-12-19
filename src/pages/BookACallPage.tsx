import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';

const TOPICS = [
  'New website',
  'Web application or custom tool',
  'Existing website review',
  'Design & development direction',
  'Something else',
];

export default function BookACallPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Please enter a valid email.';
    if (!topic) nextErrors.topic = 'Please choose a topic.';
    if (!date) nextErrors.date = 'Please pick a preferred date.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const text = [
      `Hi Sujon, I’d like to request a 1:1 session.`,
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Topic: ${topic}`,
      `Preferred date: ${date}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/8801942843090?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">1:1 Session</p>
          <h1>
            A little clarity.
            <br />A good <em>next step.</em>
          </h1>
          <p className="lede">
            Let’s talk through your project, your existing website, or the idea you want to explore.
            Send a session request and we’ll agree on a time.
          </p>
        </div>
      </section>

      <section className="shell page-section">
        <div className="inner-columns session-layout">
          <div className="prose">
            <h2>
              Bring your idea.
              <br />
              Let’s unpack it.
            </h2>
            <p>
              You don’t need a finished brief. A description of what you are working on and the
              questions you have is enough to get the conversation started.
            </p>
            <ul className="session-topics">
              <li>A new business website or web application</li>
              <li>An existing website you would like to improve</li>
              <li>A workflow that could use a custom tool</li>
              <li>Design and development direction</li>
            </ul>
            <p className="project-note">
              This is a request, not a confirmed booking. Your preferred date helps us plan; the
              session time and any scope or fees will be agreed directly.
            </p>
            <a className="text-link" href="mailto:sujonofficial3090@gmail.com">
              Prefer to email? <ArrowRight size={18} className="icon" />
            </a>
          </div>

          <form className="session-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="session-name">Your name</label>
              <input
                id="session-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="session-email">Email address</label>
              <input
                id="session-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="session-topic">What would you like to discuss?</label>
              <select
                id="session-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-invalid={!!errors.topic}
              >
                <option value="">Choose a topic</option>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.topic && <p className="field-error">{errors.topic}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="session-date">Preferred date</label>
              <input
                id="session-date"
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={!!errors.date}
              />
              <p className="form-note">A preference only. We’ll confirm the date and time together.</p>
              {errors.date && <p className="field-error">{errors.date}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="session-notes">A little about your idea (optional)</label>
              <textarea
                id="session-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share a quick summary or link..."
              />
            </div>

            <button type="submit" className="button" style={{ width: '100%' }}>
              <MessageCircle size={18} className="icon" /> Request on WhatsApp
            </button>
            <p className="form-note">
              Opens WhatsApp with your request ready to review. You choose when to send it.
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
