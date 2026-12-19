import { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(
    'Hi Sujon, I saw your portfolio and wanted to discuss a project.'
  );

  const sendWhatsApp = () => {
    const encoded = encodeURIComponent(message.trim() || 'Hi Sujon!');
    window.open(`${PROFILE.whatsappUrl}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="wa" data-open={open ? 'true' : undefined}>
      {open && (
        <div className="wa-card" role="dialog" aria-label="WhatsApp quick message">
          <div className="wa-head">
            <div className="wa-avatar">
              <MessageCircle size={20} />
            </div>
            <p>
              <strong>{PROFILE.brand}</strong>
              <span>Typically replies within a few hours</span>
            </p>
            <button
              type="button"
              aria-label="Close WhatsApp chat"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
          <div className="wa-body">
            <p className="wa-bubble">
              Hey! Have a website, web app, WordPress build, or AI workflow in mind? Drop a quick note below.
            </p>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="Message for Sujon on WhatsApp"
            />
          </div>
          <div className="wa-foot">
            <button type="button" className="button" onClick={sendWhatsApp}>
              <Send size={16} />
              Start chat on WhatsApp
            </button>
            <p>{PROFILE.phoneDisplay} · Dhaka, Bangladesh</p>
          </div>
        </div>
      )}

      {!open && (
        <div className="wa-hint">
          Chat on WhatsApp <span className="wa-long">· {PROFILE.phoneDisplay}</span>
        </div>
      )}

      <button
        type="button"
        className="floating-whatsapp"
        aria-label={open ? 'Close WhatsApp widget' : 'Open WhatsApp chat'}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={24} /> : <MessageCircle size={26} />}
        {!open && <span className="wa-badge">1</span>}
      </button>
    </div>
  );
}
