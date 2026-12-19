import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Mail,
  MessageCircle,
  RotateCcw,
  Video,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface SessionType {
  id: string;
  label: string;
  durationMin: number;
}

const SESSION_TYPES: SessionType[] = [
  { id: 'fullstack', label: 'Full-Stack Web App', durationMin: 45 },
  { id: 'wordpress', label: 'WordPress & WooCommerce', durationMin: 30 },
  { id: 'ai', label: 'AI Workflow & Automation', durationMin: 45 },
  { id: 'audit', label: 'Site Audit, Speed & SEO', durationMin: 30 },
  { id: 'custom', label: 'Custom Consultation', durationMin: 30 },
];

const TIME_SLOTS = [
  { label: '10:00 AM', hour: 10, minute: 0 },
  { label: '11:30 AM', hour: 11, minute: 30 },
  { label: '02:00 PM', hour: 14, minute: 0 },
  { label: '04:30 PM', hour: 16, minute: 30 },
  { label: '07:00 PM', hour: 19, minute: 0 },
  { label: '09:00 PM', hour: 21, minute: 0 },
];

const PLATFORMS = ['Google Meet', 'Zoom', 'WhatsApp Call'] as const;
const BUDGET_OPTIONS = ['< $300', '$300 – $800', '$800 – $2k', '$2k+'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const STORAGE_KEY = 'sujon_last_booking';

function toIsoDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatReadableDate(iso: string) {
  if (!iso) return 'Not selected';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function buildUtcDateFromBst(isoDate: string, hour: number, minute: number) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hour - 6, minute, 0));
}

function formatGCalStamp(dt: Date) {
  return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function formatLocalTime(dt: Date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
}

export default function BookACallPage() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const [sessionId, setSessionId] = useState<string>(SESSION_TYPES[0].id);
  const [platform, setPlatform] = useState<string>(PLATFORMS[0]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [budget, setBudget] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore saved booking ticket if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (parsed?.confirmedRef && parsed?.selectedDate && parsed?.selectedSlot) {
        setSessionId(parsed.sessionId || SESSION_TYPES[0].id);
        setPlatform(parsed.platform || PLATFORMS[0]);
        setSelectedDate(parsed.selectedDate);
        setSelectedSlot(parsed.selectedSlot);
        setBudget(parsed.budget || '');
        setName(parsed.name || '');
        setEmail(parsed.email || '');
        setWhatsapp(parsed.whatsapp || '');
        setNotes(parsed.notes || '');
        setConfirmedRef(parsed.confirmedRef);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const activeSession = SESSION_TYPES.find((s) => s.id === sessionId) || SESSION_TYPES[0];

  const calendarWeeks = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const weeks: (number | null)[][] = [];
    let currentWeek: (number | null)[] = Array(firstDay).fill(null);

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }
    return weeks;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const prevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const localTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'Local time';
    }
  }, []);

  const isSameAsDhaka = localTz === 'Asia/Dhaka';

  const getSlotLocalDisplay = (hour: number, minute: number) => {
    const refIso = selectedDate || todayIso;
    const utcDt = buildUtcDateFromBst(refIso, hour, minute);
    const isPastSlot = selectedDate === todayIso && utcDt.getTime() <= Date.now() + 15 * 60 * 1000;
    return {
      localStr: formatLocalTime(utcDt),
      isPastSlot,
    };
  };

  const selectedSlotLocalStr = useMemo(() => {
    if (!selectedSlot) return '';
    const slotObj = TIME_SLOTS.find((s) => s.label === selectedSlot);
    if (!slotObj) return '';
    const utcDt = buildUtcDateFromBst(selectedDate || todayIso, slotObj.hour, slotObj.minute);
    return formatLocalTime(utcDt);
  }, [selectedSlot, selectedDate, todayIso]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!selectedDate) nextErrors.date = 'Please select an available date on the calendar.';
    if (!selectedSlot) nextErrors.slot = 'Please choose a time slot.';
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Please enter a valid email.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const refCode = `SJN-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(refCode);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          confirmedRef: refCode,
          sessionId,
          platform,
          selectedDate,
          selectedSlot,
          budget,
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          notes: notes.trim(),
        })
      );
    } catch {
      // ignore storage errors
    }
  };

  const buildSummaryText = (refCode: string) =>
    [
      `1:1 Session Request (${refCode})`,
      `Topic: ${activeSession.label} (${activeSession.durationMin} min)`,
      `Platform: ${platform}`,
      `Date: ${formatReadableDate(selectedDate)}`,
      `Time: ${selectedSlot} Dhaka BST${!isSameAsDhaka && selectedSlotLocalStr ? ` (${selectedSlotLocalStr} ${localTz})` : ''}`,
      budget ? `Budget: ${budget}` : '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      whatsapp.trim() ? `WhatsApp: ${whatsapp.trim()}` : '',
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const getCalendarUrls = () => {
    const slotObj = TIME_SLOTS.find((s) => s.label === selectedSlot) || TIME_SLOTS[0];
    const start = buildUtcDateFromBst(selectedDate, slotObj.hour, slotObj.minute);
    const end = new Date(start.getTime() + activeSession.durationMin * 60 * 1000);
    const title = `1:1 Session with Sujon — ${activeSession.label}`;
    const details = buildSummaryText(confirmedRef || 'SJN');
    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      title
    )}&dates=${formatGCalStamp(start)}/${formatGCalStamp(end)}&details=${encodeURIComponent(
      details
    )}&location=${encodeURIComponent(platform)}`;
    return { start, end, title, details, googleUrl };
  };

  const downloadIcs = () => {
    const { start, end, title, details } = getCalendarUrls();
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Sujon Portfolio//Booking//EN',
      'BEGIN:VEVENT',
      `UID:${confirmedRef || 'booking'}@sujon-webdeveloper.vercel.app`,
      `DTSTAMP:${formatGCalStamp(new Date())}`,
      `DTSTART:${formatGCalStamp(start)}`,
      `DTEND:${formatGCalStamp(end)}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${details.replace(/\n/g, '\\n')}`,
      `LOCATION:${platform}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sujon-session-${confirmedRef || 'booking'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copySummary = async () => {
    if (!confirmedRef) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(confirmedRef));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const resetBooking = () => {
    setConfirmedRef(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <section className="page-intro">
        <div className="shell">
          <p className="intro-label">1:1 Session Booking</p>
          <h1>
            A little clarity.
            <br />A good <em>next step.</em>
          </h1>
          <p className="lede">
            Pick a session type, meeting platform, date, and time slot — automatically converted to
            your local timezone.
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
              You don’t need a finished brief. A quick overview of what you’re building and your
              goals is enough to start.
            </p>

            <div className="live-summary">
              <h3>Live booking summary</h3>
              <dl>
                <div>
                  <dt>Session</dt>
                  <dd>
                    {activeSession.label} ({activeSession.durationMin}m)
                  </dd>
                </div>
                <div>
                  <dt>Meeting via</dt>
                  <dd>{platform}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{formatReadableDate(selectedDate)}</dd>
                </div>
                <div>
                  <dt>Time (Dhaka BST)</dt>
                  <dd>{selectedSlot || 'Not selected'}</dd>
                </div>
                {!isSameAsDhaka && selectedSlotLocalStr && (
                  <div>
                    <dt>Your local time</dt>
                    <dd>
                      {selectedSlotLocalStr} ({localTz})
                    </dd>
                  </div>
                )}
                {budget && (
                  <div>
                    <dt>Estimated budget</dt>
                    <dd>{budget}</dd>
                  </div>
                )}
              </dl>
            </div>

            <p className="project-note">
              Available Saturday–Thursday (Fridays closed). Slots are anchored in Dhaka time (BST,
              UTC+6) and shown alongside your local time.
            </p>
            <a className="text-link" href={`mailto:${PROFILE.email}`}>
              Prefer direct email? <ArrowRight size={18} className="icon" />
            </a>
          </div>

          {confirmedRef ? (
            <div className="booking-ticket">
              <div className="booking-ticket-head">
                <span className="booking-ticket-badge">
                  <CheckCircle2 size={15} className="icon" style={{ marginRight: 6 }} />
                  Booking Request Ready
                </span>
                <span className="booking-ticket-ref">#{confirmedRef}</span>
              </div>

              <h2>You’re all set, {name.trim()}.</h2>
              <p>
                Your 1:1 session details are saved below. Send them to Sujon on WhatsApp or Email
                and add the invite to your calendar.
              </p>

              <dl className="booking-ticket-details">
                <div>
                  <dt>Session type</dt>
                  <dd>
                    {activeSession.label} ({activeSession.durationMin} min)
                  </dd>
                </div>
                <div>
                  <dt>Meeting platform</dt>
                  <dd>{platform}</dd>
                </div>
                <div>
                  <dt>Date &amp; Time</dt>
                  <dd>
                    {formatReadableDate(selectedDate)} · {selectedSlot} BST
                    {!isSameAsDhaka && selectedSlotLocalStr ? ` (${selectedSlotLocalStr} local)` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Your email</dt>
                  <dd>{email}</dd>
                </div>
              </dl>

              <div className="booking-ticket-actions">
                <a
                  className="button"
                  href={`${PROFILE.whatsappUrl}?text=${encodeURIComponent(
                    buildSummaryText(confirmedRef)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} className="icon" />
                  Confirm via WhatsApp ({PROFILE.phoneDisplay})
                </a>

                <a
                  className="button button-outline"
                  href={getCalendarUrls().googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <CalendarPlus size={18} className="icon" />
                  Add to Google Calendar
                </a>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  <button type="button" className="button button-outline" onClick={downloadIcs}>
                    <Download size={16} className="icon" />
                    .ics
                  </button>
                  <a
                    className="button button-outline"
                    href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                      `1:1 Session Request #${confirmedRef} — ${activeSession.label}`
                    )}&body=${encodeURIComponent(buildSummaryText(confirmedRef))}`}
                  >
                    <Mail size={16} className="icon" />
                    Email
                  </a>
                  <button type="button" className="button button-outline" onClick={copySummary}>
                    {copied ? <Check size={16} className="icon" /> : <Copy size={16} className="icon" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <button
                  type="button"
                  className="text-link"
                  style={{ justifySelf: 'center', marginTop: 10 }}
                  onClick={resetBooking}
                >
                  <RotateCcw size={16} className="icon" /> Edit booking details
                </button>
              </div>
            </div>
          ) : (
            <form className="session-form" onSubmit={handleSubmit} noValidate>
              <span className="booking-step-label">1 · Choose session type &amp; platform</span>
              <div className="session-types-grid" role="group" aria-label="Session type">
                {SESSION_TYPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="session-type-card"
                    aria-pressed={sessionId === s.id}
                    onClick={() => setSessionId(s.id)}
                  >
                    <strong>{s.label}</strong>
                    <span>
                      <Clock size={12} className="icon" style={{ marginRight: 4 }} />
                      {s.durationMin} min
                    </span>
                  </button>
                ))}
              </div>

              <div className="form-field">
                <label>
                  <Video size={14} className="icon" style={{ marginRight: 6 }} />
                  Preferred meeting platform
                </label>
                <div className="budget-pills" role="group" aria-label="Meeting platform">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="budget-pill"
                      aria-pressed={platform === p}
                      onClick={() => setPlatform(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <span className="booking-step-label">2 · Pick a date &amp; time</span>
              <div className="booking-calendar-wrap">
                <div className="calendar">
                  <div className="calendar-header">
                    <button
                      type="button"
                      onClick={prevMonth}
                      disabled={!canGoPrevMonth}
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={16} className="icon" />
                    </button>
                    <strong>
                      {MONTHS[viewMonth]} {viewYear}
                    </strong>
                    <button type="button" onClick={nextMonth} aria-label="Next month">
                      <ChevronRight size={16} className="icon" />
                    </button>
                  </div>

                  <table>
                    <thead>
                      <tr>
                        {WEEKDAYS.map((wd) => (
                          <th key={wd} scope="col">
                            {wd}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {calendarWeeks.map((week, wIdx) => (
                        <tr key={wIdx}>
                          {week.map((day, dIdx) => {
                            if (!day) return <td key={dIdx} />;
                            const cellDate = new Date(viewYear, viewMonth, day);
                            const cellIso = toIsoDate(cellDate);
                            const isPast = cellDate < today;
                            const isFriday = cellDate.getDay() === 5;
                            const isDisabled = isPast || isFriday;
                            const isSelected = selectedDate === cellIso;
                            const isToday = cellIso === todayIso;
                            return (
                              <td
                                key={dIdx}
                                aria-selected={isSelected ? 'true' : undefined}
                              >
                                <button
                                  type="button"
                                  className="calendar-day"
                                  disabled={isDisabled}
                                  title={isFriday ? 'Fridays closed' : undefined}
                                  aria-current={isToday ? 'date' : undefined}
                                  onClick={() => {
                                    setSelectedDate(cellIso);
                                    setSelectedSlot('');
                                    setErrors((prev) => ({ ...prev, date: '' }));
                                  }}
                                >
                                  {day}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {errors.date && <p className="field-error">{errors.date}</p>}

                <div style={{ marginTop: 18 }}>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block' }}>
                    Available time slots (Dhaka BST{!isSameAsDhaka ? ` · converted to ${localTz}` : ''})
                  </label>
                  <div className="time-slots-grid" role="group" aria-label="Time slots">
                    {TIME_SLOTS.map((slot) => {
                      const { localStr, isPastSlot } = getSlotLocalDisplay(slot.hour, slot.minute);
                      return (
                        <button
                          key={slot.label}
                          type="button"
                          className="time-slot-btn"
                          disabled={isPastSlot}
                          aria-pressed={selectedSlot === slot.label}
                          onClick={() => {
                            setSelectedSlot(slot.label);
                            setErrors((prev) => ({ ...prev, slot: '' }));
                          }}
                        >
                          <span>{slot.label}</span>
                          {!isSameAsDhaka && <small>Local: {localStr}</small>}
                        </button>
                      );
                    })}
                  </div>
                  {errors.slot && <p className="field-error">{errors.slot}</p>}
                </div>
              </div>

              <span className="booking-step-label">3 · Your details</span>
              <div className="form-field">
                <label htmlFor="session-name">Your name</label>
                <input
                  id="session-name"
                  type="text"
                  value={name}
                  placeholder="e.g. Alex Rahman"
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
                  placeholder="you@example.com"
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="form-field">
                <label htmlFor="session-wa">WhatsApp / Phone (optional)</label>
                <input
                  id="session-wa"
                  type="tel"
                  value={whatsapp}
                  placeholder="+880..."
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Estimated project budget (optional)</label>
                <div className="budget-pills" role="group" aria-label="Budget range">
                  {BUDGET_OPTIONS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className="budget-pill"
                      aria-pressed={budget === b}
                      onClick={() => setBudget((prev) => (prev === b ? '' : b))}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="session-notes">Project brief or link (optional)</label>
                <textarea
                  id="session-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share what you want to build or improve..."
                />
              </div>

              <button type="submit" className="button" style={{ width: '100%' }}>
                Confirm Session Request <ArrowRight size={18} className="icon" />
              </button>
              <p className="form-note">
                Saves your booking ticket locally with Google Calendar, `.ics`, Copy, WhatsApp, and
                Email confirmation options.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
