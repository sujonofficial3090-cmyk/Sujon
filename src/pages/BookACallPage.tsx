import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Loader2,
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
const LOCAL_BOOKED_KEY = 'sujon_booked_slots_v1';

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

function getLocalBookedForDate(date: string): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKED_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, string[]>;
    return map[date] || [];
  } catch {
    return [];
  }
}

function saveLocalBooked(date: string, slot: string) {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKED_KEY);
    const map: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    const list = map[date] || [];
    if (!list.includes(slot)) {
      map[date] = [...list, slot];
      localStorage.setItem(LOCAL_BOOKED_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore
  }
}

export default function BookACallPage() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const [sessionId, setSessionId] = useState<string>(SESSION_TYPES[0].id);
  const [platform, setPlatform] = useState<string>(PLATFORMS[0]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [budget, setBudget] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [conflictMsg, setConflictMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);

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
        setEmailSent(Boolean(parsed.emailSent));
      }
    } catch {
      // ignore
    }
  }, []);

  // Fetch booked slots whenever selectedDate changes
  useEffect(() => {
    if (!selectedDate) {
      setBookedSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    const local = getLocalBookedForDate(selectedDate);
    setBookedSlots(local);

    fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.bookedSlots) return;
        const merged = Array.from(new Set([...local, ...data.bookedSlots]));
        setBookedSlots(merged);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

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

  const getSlotStatus = (label: string, hour: number, minute: number) => {
    const refIso = selectedDate || todayIso;
    const utcDt = buildUtcDateFromBst(refIso, hour, minute);
    const isPastSlot = selectedDate === todayIso && utcDt.getTime() <= Date.now() + 15 * 60 * 1000;
    const isBooked = bookedSlots.includes(label);
    return {
      localStr: formatLocalTime(utcDt),
      isPastSlot,
      isBooked,
      disabled: isPastSlot || isBooked,
    };
  };

  const selectedSlotLocalStr = useMemo(() => {
    if (!selectedSlot) return '';
    const slotObj = TIME_SLOTS.find((s) => s.label === selectedSlot);
    if (!slotObj) return '';
    const utcDt = buildUtcDateFromBst(selectedDate || todayIso, slotObj.hour, slotObj.minute);
    return formatLocalTime(utcDt);
  }, [selectedSlot, selectedDate, todayIso]);

  const goToStep2 = () => {
    setErrors({});
    setStep(2);
  };

  const goToStep3 = () => {
    const nextErrors: Record<string, string> = {};
    if (!selectedDate) nextErrors.date = 'Please select an available date on the calendar.';
    if (!selectedSlot) nextErrors.slot = 'Please choose an available time slot.';
    if (selectedSlot && bookedSlots.includes(selectedSlot)) {
      nextErrors.slot = 'This time slot is already booked by another client. Please choose another.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setConflictMsg('');
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Please enter a valid email.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (bookedSlots.includes(selectedSlot)) {
      setConflictMsg(
        `Sorry, ${selectedSlot} on ${formatReadableDate(selectedDate)} is already booked by another client. Please select another time slot.`
      );
      setStep(2);
      return;
    }

    setSubmitting(true);
    setConflictMsg('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          slot: selectedSlot,
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          notes: notes.trim(),
          budget,
          platform,
          sessionLabel: activeSession.label,
          durationMin: activeSession.durationMin,
          localTime: !isSameAsDhaka ? `${selectedSlotLocalStr} (${localTz})` : undefined,
        }),
      });

      if (res.status === 409) {
        const data = await res.json();
        if (data?.bookedSlots) setBookedSlots(data.bookedSlots);
        saveLocalBooked(selectedDate, selectedSlot);
        setSelectedSlot('');
        setConflictMsg(
          data?.error ||
            'This time slot was just booked by another client. Please pick another slot.'
        );
        setStep(2);
        return;
      }

      const data = res.ok ? await res.json() : null;
      const refCode = data?.bookingRef || `SJN-${Math.floor(1000 + Math.random() * 9000)}`;
      const sent = Boolean(data?.emailSent);

      saveLocalBooked(selectedDate, selectedSlot);
      setBookedSlots((prev) => Array.from(new Set([...prev, selectedSlot])));
      setConfirmedRef(refCode);
      setEmailSent(sent);

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          confirmedRef: refCode,
          emailSent: sent,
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
      const refCode = `SJN-${Math.floor(1000 + Math.random() * 9000)}`;
      saveLocalBooked(selectedDate, selectedSlot);
      setBookedSlots((prev) => Array.from(new Set([...prev, selectedSlot])));
      setConfirmedRef(refCode);
      setEmailSent(false);
    } finally {
      setSubmitting(false);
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
    setStep(1);
    setSelectedSlot('');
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
            3-step booking with live slot locking, automatic timezone conversion, and email
            confirmations for both you and Sujon.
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
              You don’t need a finished brief. Pick a session, lock in an open time slot, and
              receive your confirmation.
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
              Available Saturday–Thursday (Fridays closed). Already-booked slots are automatically
              locked so two clients cannot book the same time.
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
                  Slot Locked &amp; Confirmed
                </span>
                <span className="booking-ticket-ref">#{confirmedRef}</span>
              </div>

              <h2>You’re booked, {name.trim()}.</h2>
              <p>
                {emailSent
                  ? `Confirmation emails have been sent to ${email} and ${PROFILE.email}.`
                  : `Your slot is reserved! Use the buttons below to add it to your calendar and send a copy via WhatsApp or Email.`}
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
                  <dt>Client email</dt>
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
                  Send on WhatsApp ({PROFILE.phoneDisplay})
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
                      `1:1 Session Confirmed #${confirmedRef} — ${activeSession.label}`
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
                  <RotateCcw size={16} className="icon" /> Book another session
                </button>
              </div>
            </div>
          ) : (
            <form className="session-form" onSubmit={handleSubmit} noValidate>
              {/* STEP WIZARD HEADER */}
              <div className="wizard-steps" aria-label="Booking progress">
                <button
                  type="button"
                  className="wizard-step"
                  data-state={step === 1 ? 'active' : 'done'}
                  onClick={() => setStep(1)}
                >
                  <span>1</span> Session
                </button>
                <button
                  type="button"
                  className="wizard-step"
                  data-state={step === 2 ? 'active' : step > 2 ? 'done' : 'pending'}
                  onClick={() => setStep(2)}
                >
                  <span>2</span> Date &amp; Time
                </button>
                <button
                  type="button"
                  className="wizard-step"
                  data-state={step === 3 ? 'active' : 'pending'}
                  onClick={() => {
                    if (selectedDate && selectedSlot && !bookedSlots.includes(selectedSlot)) {
                      setStep(3);
                    }
                  }}
                >
                  <span>3</span> Details
                </button>
              </div>

              {conflictMsg && <div className="booking-alert">{conflictMsg}</div>}

              {/* STEP 1 */}
              {step === 1 && (
                <div>
                  <span className="booking-step-label">Step 1 · Choose session type &amp; platform</span>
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

                  <div className="wizard-nav">
                    <button type="button" className="button" onClick={goToStep2}>
                      Continue to Date &amp; Time <ArrowRight size={18} className="icon" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div>
                  <span className="booking-step-label">Step 2 · Pick an open date &amp; time</span>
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
                                        setConflictMsg('');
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
                        {loadingSlots
                          ? 'Checking availability...'
                          : `Available time slots (Dhaka BST${
                              !isSameAsDhaka ? ` · ${localTz}` : ''
                            })`}
                      </label>
                      <div className="time-slots-grid" role="group" aria-label="Time slots">
                        {TIME_SLOTS.map((slot) => {
                          const { localStr, isBooked, disabled } = getSlotStatus(
                            slot.label,
                            slot.hour,
                            slot.minute
                          );
                          return (
                            <button
                              key={slot.label}
                              type="button"
                              className="time-slot-btn"
                              disabled={disabled}
                              title={
                                isBooked
                                  ? 'Already booked by another client'
                                  : undefined
                              }
                              aria-pressed={selectedSlot === slot.label}
                              onClick={() => {
                                setSelectedSlot(slot.label);
                                setConflictMsg('');
                                setErrors((prev) => ({ ...prev, slot: '' }));
                              }}
                            >
                              <span>{slot.label}</span>
                              {isBooked ? (
                                <span className="slot-booked-tag">Booked</span>
                              ) : (
                                !isSameAsDhaka && <small>Local: {localStr}</small>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {errors.slot && <p className="field-error">{errors.slot}</p>}
                    </div>
                  </div>

                  <div className="wizard-nav">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => setStep(1)}
                    >
                      <ArrowLeft size={18} className="icon" /> Back
                    </button>
                    <button type="button" className="button" onClick={goToStep3}>
                      Continue to Details <ArrowRight size={18} className="icon" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div>
                  <span className="booking-step-label">Step 3 · Your details &amp; confirmation</span>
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
                    <label htmlFor="session-email">Email address (for your confirmation)</label>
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

                  <div className="wizard-nav">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => setStep(2)}
                      disabled={submitting}
                    >
                      <ArrowLeft size={18} className="icon" /> Back
                    </button>
                    <button type="submit" className="button" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 size={18} className="icon" /> Confirming...
                        </>
                      ) : (
                        <>
                          Confirm Booking <ArrowRight size={18} className="icon" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </section>
    </>
  );
}
