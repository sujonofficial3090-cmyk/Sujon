import nodemailer from 'nodemailer';

const ADMIN_EMAIL = 'sujonofficial3090@gmail.com';

// Fallback in-memory store for warm serverless instances when KV is not configured
const g = globalThis as unknown as { __sujonBooked?: Record<string, string[]> };
if (!g.__sujonBooked) g.__sujonBooked = {};

async function kvGet(date: string): Promise<string[] | null> {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(`bookings:${date}`)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as { result?: string | null };
    if (!data.result) return [];
    return JSON.parse(data.result);
  } catch {
    return null;
  }
}

async function kvSet(date: string, slots: string[]): Promise<boolean> {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return false;

  try {
    await fetch(`${url}/set/${encodeURIComponent(`bookings:${date}`)}/${encodeURIComponent(JSON.stringify(slots))}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return true;
  } catch {
    return false;
  }
}

async function getBookedSlots(date: string): Promise<{ slots: string[]; persistent: boolean }> {
  const kvSlots = await kvGet(date);
  if (kvSlots !== null) {
    return { slots: kvSlots, persistent: true };
  }
  return { slots: g.__sujonBooked![date] || [], persistent: false };
}

async function saveBookedSlot(date: string, slot: string): Promise<boolean> {
  const kvSlots = await kvGet(date);
  if (kvSlots !== null) {
    if (kvSlots.includes(slot)) return false;
    await kvSet(date, [...kvSlots, slot]);
    return true;
  }
  const current = g.__sujonBooked![date] || [];
  if (current.includes(slot)) return false;
  g.__sujonBooked![date] = [...current, slot];
  return true;
}

async function sendBookingEmails(payload: {
  bookingRef: string;
  sessionLabel: string;
  durationMin: number;
  platform: string;
  date: string;
  slot: string;
  localTime?: string;
  budget?: string;
  name: string;
  email: string;
  whatsapp?: string;
  notes?: string;
}) {
  const gmailUser = process.env.GMAIL_USER || ADMIN_EMAIL;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailPass) {
    return { sent: false, reason: 'GMAIL_APP_PASSWORD not configured' };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: gmailUser, pass: gmailPass },
  });

  const timeLine = payload.localTime
    ? `${payload.slot} Dhaka BST (${payload.localTime} client local)`
    : `${payload.slot} Dhaka BST`;

  // 1. Admin notification email
  await transporter.sendMail({
    from: `"Sujon Booking System" <${gmailUser}>`,
    to: ADMIN_EMAIL,
    replyTo: payload.email,
    subject: `New 1:1 Booking #${payload.bookingRef} — ${payload.name} (${payload.date} · ${payload.slot})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0b0c0a;color:#f4f4ed;border-radius:16px;">
        <h2 style="color:#cee49f;margin-top:0;">New 1:1 Session Booked (#${payload.bookingRef})</h2>
        <p style="color:#c2cabb;">A client has reserved a slot on your portfolio booking system.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px 0;color:#9ba392;">Client Name</td><td style="padding:8px 0;font-weight:bold;">${payload.name}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Email</td><td style="padding:8px 0;">${payload.email}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">WhatsApp / Phone</td><td style="padding:8px 0;">${payload.whatsapp || 'Not provided'}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Session</td><td style="padding:8px 0;">${payload.sessionLabel} (${payload.durationMin} min)</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Platform</td><td style="padding:8px 0;">${payload.platform}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Date & Time</td><td style="padding:8px 0;color:#cee49f;font-weight:bold;">${payload.date} · ${timeLine}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Budget</td><td style="padding:8px 0;">${payload.budget || 'Not specified'}</td></tr>
          <tr><td style="padding:8px 0;color:#9ba392;">Notes</td><td style="padding:8px 0;">${payload.notes || 'None'}</td></tr>
        </table>
      </div>
    `,
  });

  // 2. Customer confirmation email
  await transporter.sendMail({
    from: `"Sujon (MD Sujon Mia)" <${gmailUser}>`,
    to: payload.email,
    replyTo: ADMIN_EMAIL,
    subject: `Booking Confirmed #${payload.bookingRef} — 1:1 Session with Sujon`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0b0c0a;color:#f4f4ed;border-radius:16px;">
        <h2 style="color:#cee49f;margin-top:0;">Your 1:1 Session is Confirmed!</h2>
        <p style="color:#c2cabb;">Hi ${payload.name}, thanks for booking a session with Sujon. Here is your booking summary:</p>
        <div style="background:#10120f;border:1px solid #ffffff1a;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:6px 0;"><strong>Reference:</strong> #${payload.bookingRef}</p>
          <p style="margin:6px 0;"><strong>Session:</strong> ${payload.sessionLabel} (${payload.durationMin} min)</p>
          <p style="margin:6px 0;"><strong>Platform:</strong> ${payload.platform}</p>
          <p style="margin:6px 0;"><strong>Date & Time:</strong> ${payload.date} · ${timeLine}</p>
        </div>
        <p style="color:#9ba392;font-size:14px;">Need to reschedule or share files ahead of the call? Reply to this email or message on WhatsApp at +880 1942-843090.</p>
      </div>
    `,
  });

  return { sent: true };
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    const date = String(req.query?.date || '');
    if (!date) return res.status(400).json({ error: 'Missing date query parameter' });
    const { slots, persistent } = await getBookedSlots(date);
    return res.status(200).json({ bookedSlots: slots, persistent });
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { date, slot, name, email, sessionLabel, durationMin, platform, localTime, budget, whatsapp, notes } = body;

      if (!date || !slot || !name || !email) {
        return res.status(400).json({ error: 'Missing required booking fields.' });
      }

      const { slots } = await getBookedSlots(date);
      if (slots.includes(slot)) {
        return res.status(409).json({
          error: `Sorry, ${slot} on ${date} is already booked by another client. Please select a different time slot.`,
          bookedSlots: slots,
        });
      }

      const locked = await saveBookedSlot(date, slot);
      if (!locked) {
        return res.status(409).json({
          error: `Sorry, ${slot} on ${date} was just booked by another client. Please choose another slot.`,
          bookedSlots: slots,
        });
      }

      const bookingRef = `SJN-${Math.floor(1000 + Math.random() * 9000)}`;
      let emailSent = false;
      try {
        const emailResult = await sendBookingEmails({
          bookingRef,
          sessionLabel: sessionLabel || '1:1 Session',
          durationMin: Number(durationMin) || 30,
          platform: platform || 'Google Meet',
          date,
          slot,
          localTime,
          budget,
          name,
          email,
          whatsapp,
          notes,
        });
        emailSent = emailResult.sent;
      } catch (err) {
        console.error('Email send error:', err);
      }

      const updated = await getBookedSlots(date);
      return res.status(201).json({
        bookingRef,
        emailSent,
        bookedSlots: updated.slots,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Unable to process booking request.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
