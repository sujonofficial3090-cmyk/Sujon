import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';

interface BookingRecord {
  bookingRef: string;
  status?: 'pending' | 'approved';
  meetingLink?: string;
  date: string;
  slot: string;
  localTime?: string;
  sessionLabel: string;
  durationMin: number;
  platform: string;
  budget?: string;
  name: string;
  email: string;
  whatsapp?: string;
  notes?: string;
  createdAt: string;
}

const ADMIN_PASS_KEY = 'sujon_admin_pass';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [authedPass, setAuthedPass] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ADMIN_PASS_KEY);
    } catch {
      return null;
    }
  });
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [persistent, setPersistent] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [whatsappConfigured, setWhatsappConfigured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');

  const fetchBookings = async (pass: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/bookings?admin=1', {
        headers: { 'x-admin-password': pass },
      });
      if (res.status === 401) {
        setError('Invalid admin password.');
        setAuthedPass(null);
        sessionStorage.removeItem(ADMIN_PASS_KEY);
        return;
      }
      const data = await res.json();
      setBookings(data.bookings || []);
      setPersistent(Boolean(data.persistent));
      setEmailConfigured(Boolean(data.config?.emailConfigured));
      setWhatsappConfigured(Boolean(data.config?.whatsappConfigured));
      setAuthedPass(pass);
      sessionStorage.setItem(ADMIN_PASS_KEY, pass);
    } catch {
      setError('Could not connect to /api/bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authedPass) {
      fetchBookings(authedPass);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    fetchBookings(password.trim());
  };

  const handleApproveBooking = async (b: BookingRecord) => {
    if (!authedPass) return;
    const meetingLink = window.prompt(
      `Optional: paste a ${b.platform} link for ${b.name} (or leave blank):`,
      b.meetingLink || ''
    );
    if (meetingLink === null) return;

    try {
      const res = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': authedPass,
        },
        body: JSON.stringify({
          bookingRef: b.bookingRef,
          meetingLink: meetingLink.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
        setToast(
          data.emailSent
            ? `Approved #${b.bookingRef} and emailed ${b.email}!`
            : `Approved #${b.bookingRef}! (Add GMAIL_APP_PASSWORD in Vercel for auto-email, or click WhatsApp/Email below)`
        );
        setTimeout(() => setToast(''), 5000);
      }
    } catch {
      // ignore
    }
  };

  const handleCancelBooking = async (b: BookingRecord) => {
    if (!authedPass) return;
    if (
      !window.confirm(
        `Cancel booking #${b.bookingRef} (${b.name}) and unlock ${b.date} · ${b.slot}?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch('/api/bookings', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': authedPass,
        },
        body: JSON.stringify({
          bookingRef: b.bookingRef,
          date: b.date,
          slot: b.slot,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch {
      // ignore
    }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_PASS_KEY);
    setAuthedPass(null);
    setPassword('');
    setBookings([]);
  };

  const filtered = bookings.filter((b) => {
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      b.name.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.bookingRef.toLowerCase().includes(q) ||
      b.date.includes(q) ||
      b.sessionLabel.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">Admin Dashboard</p>
          <h1>
            Client <em>bookings.</em>
          </h1>
          <p className="lede">
            Approve client requests, send confirmation alerts, or unlock cancelled time slots.
          </p>
        </div>
      </section>

      <section className="shell page-section">
        {!authedPass ? (
          <form
            className="session-form"
            style={{ maxWidth: 460, marginInline: 'auto' }}
            onSubmit={handleLogin}
          >
            <span className="booking-step-label">
              <Lock size={14} className="icon" style={{ marginRight: 6 }} />
              Admin Sign-In
            </span>
            <div className="form-field">
              <label htmlFor="admin-pass">Admin password</label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                placeholder="Enter ADMIN_PASSWORD"
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="field-error">{error}</p>}
            </div>
            <button type="submit" className="button" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Checking...' : 'Unlock Dashboard'}
            </button>
            <p className="form-note">
              Default password is <code>sujon2026</code> unless you set <code>ADMIN_PASSWORD</code>{' '}
              in Vercel Environment Variables.
            </p>
          </form>
        ) : (
          <div>
            {toast && (
              <div
                style={{
                  background: 'color-mix(in srgb, var(--accent) 16%, var(--card))',
                  border: '1px solid var(--accent)',
                  color: 'var(--white)',
                  borderRadius: 14,
                  padding: '12px 18px',
                  marginBottom: 20,
                  fontWeight: 600,
                }}
              >
                {toast}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 24,
              }}
            >
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="pill">Total: {bookings.length}</span>
                <span className="pill">
                  Storage: {persistent ? 'Persistent KV' : 'Memory (Add KV)'}
                </span>
                <span className="pill">
                  Email: {emailConfigured ? 'Auto Ready' : 'Add GMAIL_APP_PASSWORD'}
                </span>
                <span className="pill">
                  WhatsApp: {whatsappConfigured ? 'Auto Ready' : 'Add CALLMEBOT_APIKEY'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--muted)',
                    }}
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name, email, ref..."
                    style={{
                      background: 'var(--card)',
                      border: '1px solid var(--line)',
                      borderRadius: 10,
                      padding: '9px 14px 9px 36px',
                      color: 'var(--white)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="button button-outline"
                  style={{ minHeight: 42, padding: '8px 14px' }}
                  onClick={() => fetchBookings(authedPass)}
                >
                  <RefreshCw size={16} className="icon" /> Refresh
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  style={{ minHeight: 42, padding: '8px 14px' }}
                  onClick={logout}
                >
                  <LogOut size={16} className="icon" /> Lock
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="session-form" style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--soft)' }}>
                  {bookings.length === 0
                    ? 'No bookings recorded yet. New bookings submitted on /book-a-call will appear here.'
                    : 'No bookings match your search.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 16 }}>
                {filtered.map((b) => {
                  const isApproved = b.status === 'approved';
                  const approvalWaText = `Hi ${b.name}, your 1:1 session (#${b.bookingRef}) with Sujon for ${b.sessionLabel} on ${b.date} at ${b.slot} BST via ${b.platform} is Approved!${
                    b.meetingLink ? ` Join here: ${b.meetingLink}` : ''
                  }`;

                  return (
                    <article
                      key={b.bookingRef}
                      className="session-form"
                      style={{ padding: 24, display: 'grid', gap: 14 }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 10,
                          alignItems: 'center',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            gap: 10,
                            alignItems: 'center',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span className="booking-ticket-badge">#{b.bookingRef}</span>
                          <span
                            className="pill"
                            style={{
                              borderColor: isApproved ? 'var(--accent)' : '#f0c98d',
                              color: isApproved ? 'var(--accent)' : '#f0c98d',
                            }}
                          >
                            {isApproved ? 'Approved' : 'Pending Approval'}
                          </span>
                          <strong style={{ fontSize: '1.15rem' }}>{b.name}</strong>
                          <span className="pill">
                            {b.sessionLabel} ({b.durationMin}m)
                          </span>
                          <span className="pill">{b.platform}</span>
                          {b.budget && <span className="pill">{b.budget}</span>}
                        </div>

                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {!isApproved && (
                            <button
                              type="button"
                              className="button"
                              style={{ minHeight: 38, padding: '6px 14px', fontSize: '.85rem' }}
                              onClick={() => handleApproveBooking(b)}
                            >
                              <CheckCircle2 size={15} className="icon" /> Approve &amp; Notify
                            </button>
                          )}
                          {b.whatsapp && (
                            <a
                              className="button button-outline"
                              style={{ minHeight: 38, padding: '6px 12px', fontSize: '.85rem' }}
                              href={`https://wa.me/${b.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                                approvalWaText
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageCircle size={15} className="icon" /> Notify WA
                            </a>
                          )}
                          <button
                            type="button"
                            className="button button-outline"
                            style={{ minHeight: 38, padding: '6px 12px', fontSize: '.85rem' }}
                            onClick={() => handleCancelBooking(b)}
                          >
                            <Trash2 size={15} className="icon" /> Cancel &amp; Unlock
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '8px 24px',
                          color: 'var(--soft)',
                          fontSize: '.95rem',
                        }}
                      >
                        <span>
                          <strong style={{ color: 'var(--accent)' }}>When:</strong> {b.date} ·{' '}
                          {b.slot} BST
                          {b.localTime ? ` (${b.localTime})` : ''}
                        </span>
                        <a href={`mailto:${b.email}`} style={{ textDecoration: 'underline' }}>
                          <Mail size={14} className="icon" style={{ marginRight: 5 }} />
                          {b.email}
                        </a>
                        {b.whatsapp && (
                          <a
                            href={`https://wa.me/${b.whatsapp.replace(/[^\d]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ textDecoration: 'underline' }}
                          >
                            <MessageCircle size={14} className="icon" style={{ marginRight: 5 }} />
                            {b.whatsapp}
                          </a>
                        )}
                      </div>

                      {b.notes && (
                        <p style={{ color: 'var(--muted)', fontSize: '.92rem', margin: 0 }}>
                          Notes: {b.notes}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
