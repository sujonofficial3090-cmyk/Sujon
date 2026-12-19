import nodemailer from 'nodemailer';

const ADMIN_EMAIL = 'sujonofficial3090@gmail.com';
const ADMIN_WHATSAPP = '8801942843090';

export interface BookingRecord {
  bookingRef: string;
  status: 'pending' | 'approved';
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

const g = globalThis as unknown as {
  __sujonBooked?: Record<string, string[]>;
  __sujonRecords?: BookingRecord[];
};
if (!g.__sujonBooked) g.__sujonBooked = {};
if (!g.__sujonRecords) g.__sujonRecords = [];

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function kvGetJson<T>(key: string): Promise<T | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    const data = (await res.json()) as { result?: string | null };
    if (!data.result) return null;
    return JSON.parse(data.result) as T;
  } catch {
    return null;
  }
}

async function kvSetJson<T>(key: string, value: T): Promise<boolean> {
  const kv = getKvConfig();
  if (!kv) return false;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(key)}/${encodeURIComponent(JSON.stringify(value))}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    return true;
  } catch {
    return false;
  }
}

async function getBookedSlots(date: string): Promise<{ slots: string[]; persistent: boolean }> {
  const kv = getKvConfig();
  if (kv) {
    const kvSlots = await kvGetJson<string[]>(`bookings:${date}`);
    return { slots: kvSlots || [], persistent: true };
  }
  return { slots: g.__sujonBooked![date] || [], persistent: false };
}

async function getAllRecords(): Promise<{ records: BookingRecord[]; persistent: boolean }> {
  const kv = getKvConfig();
  if (kv) {
    const kvRecords = await kvGetJson<BookingRecord[]>('bookings:records');
    return { records: kvRecords || [], persistent: true };
  }
  return { records: g.__sujonRecords || [], persistent: false };
}

async function saveBookingRecord(record: BookingRecord): Promise<boolean> {
  const kv = getKvConfig();
  if (kv) {
    const currentSlots = (await kvGetJson<string[]>(`bookings:${record.date}`)) || [];
    if (currentSlots.includes(record.slot)) return false;
    await kvSetJson(`bookings:${record.date}`, [...currentSlots, record.slot]);

    const records = (await kvGetJson<BookingRecord[]>('bookings:records')) || [];
    await kvSetJson('bookings:records', [record, ...records]);
    return true;
  }

  const current = g.__sujonBooked![record.date] || [];
  if (current.includes(record.slot)) return false;
  g.__sujonBooked![record.date] = [...current, record.slot];
  g.__sujonRecords = [record, ...(g.__sujonRecords || [])];
  return true;
}

async function approveBookingRecord(
  bookingRef: string,
  meetingLink?: string
): Promise<BookingRecord | null> {
  const kv = getKvConfig();
  let updatedRecord: BookingRecord | null = null;

  if (kv) {
    const records = (await kvGetJson<BookingRecord[]>('bookings:records')) || [];
    const next = records.map((r) => {
      if (r.bookingRef === bookingRef) {
        updatedRecord = { ...r, status: 'approved', meetingLink: meetingLink || r.meetingLink };
        return updatedRecord;
      }
      return r;
    });
    if (updatedRecord) await kvSetJson('bookings:records', next);
    return updatedRecord;
  }

  g.__sujonRecords = (g.__sujonRecords || []).map((r) => {
    if (r.bookingRef === bookingRef) {
      updatedRecord = { ...r, status: 'approved', meetingLink: meetingLink || r.meetingLink };
      return updatedRecord;
    }
    return r;
  });
  return updatedRecord;
}

async function removeBookingRecord(bookingRef: string, date: string, slot: string) {
  const kv = getKvConfig();
  if (kv) {
    const currentSlots = (await kvGetJson<string[]>(`bookings:${date}`)) || [];
    await kvSetJson(
      `bookings:${date}`,
      currentSlots.filter((s) => s !== slot)
    );
    const records = (await kvGetJson<BookingRecord[]>('bookings:records')) || [];
    await kvSetJson(
      'bookings:records',
      records.filter((r) => r.bookingRef !== bookingRef)
    );
    return;
  }

  g.__sujonBooked![date] = (g.__sujonBooked![date] || []).filter((s) => s !== slot);
  g.__sujonRecords = (g.__sujonRecords || []).filter((r) => r.bookingRef !== bookingRef);
}

function isAuthorizedAdmin(req: any): boolean {
  const expected = process.env.ADMIN_PASSWORD || 'sujon2026';
  const provided = String(req.headers?.['x-admin-password'] || '');
  return provided === expected;
}

function getTransporter() {
  const gmailUser = process.env.GMAIL_USER || ADMIN_EMAIL;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;
  if (!gmailPass) return null;
  return {
    gmailUser,
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: gmailPass },
    }),
  };
}

async function sendAdminWhatsAppAlert(payload: BookingRecord): Promise<boolean> {
  const apiKey = process.env.CALLMEBOT_APIKEY;
  if (!apiKey) return false;
  const msg = [
    `New Booking #${payload.bookingRef}`,
    `Client: ${payload.name}`,
    `Session: ${payload.sessionLabel} (${payload.platform})`,
    `When: ${payload.date} at ${payload.slot} BST`,
    `Email: ${payload.email}`,
    payload.whatsapp ? `WA: ${payload.whatsapp}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(
      `https://api.callmebot.com/whatsapp.php?phone=${ADMIN_WHATSAPP}&text=${encodeURIComponent(
        msg
      )}&apikey=${encodeURIComponent(apiKey)}`
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function sendBookingEmails(payload: BookingRecord) {
  const mailer = getTransporter();
  if (!mailer) return { sent: false };

  const timeLine = payload.localTime
    ? `${payload.slot} Dhaka BST (${payload.localTime} client local)`
    : `${payload.slot} Dhaka BST`;

  await mailer.transporter.sendMail({
    from: `"Sujon Booking System" <${mailer.gmailUser}>`,
    to: ADMIN_EMAIL,
    replyTo: payload.email,
    subject: `New 1:1 Booking #${payload.bookingRef} — ${payload.name} (${payload.date} · ${payload.slot})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0b0c0a;color:#f4f4ed;border-radius:16px;">
        <h2 style="color:#cee49f;margin-top:0;">New 1:1 Session Booked (#${payload.bookingRef})</h2>
        <p style="color:#c2cabb;">A client has requested a slot on your portfolio booking system. Open /admin to approve.</p>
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

  await mailer.transporter.sendMail({
    from: `"Sujon (MD Sujon Mia)" <${mailer.gmailUser}>`,
    to: payload.email,
    replyTo: ADMIN_EMAIL,
    subject: `Booking Request Received #${payload.bookingRef} — 1:1 Session with Sujon`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0b0c0a;color:#f4f4ed;border-radius:16px;">
        <h2 style="color:#cee49f;margin-top:0;">Booking Request Received!</h2>
        <p style="color:#c2cabb;">Hi ${payload.name}, your slot is reserved and awaiting Sujon's approval. Here is your summary:</p>
        <div style="background:#10120f;border:1px solid #ffffff1a;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:6px 0;"><strong>Reference:</strong> #${payload.bookingRef}</p>
          <p style="margin:6px 0;"><strong>Session:</strong> ${payload.sessionLabel} (${payload.durationMin} min)</p>
          <p style="margin:6px 0;"><strong>Platform:</strong> ${payload.platform}</p>
          <p style="margin:6px 0;"><strong>Date & Time:</strong> ${payload.date} · ${timeLine}</p>
        </div>
        <p style="color:#9ba392;font-size:14px;">You will receive another email as soon as Sujon approves your session. WhatsApp: +880 1942-843090.</p>
      </div>
    `,
  });

  return { sent: true };
}

async function sendApprovalEmail(payload: BookingRecord) {
  const mailer = getTransporter();
  if (!mailer) return { sent: false };

  const timeLine = payload.localTime
    ? `${payload.slot} Dhaka BST (${payload.localTime} client local)`
    : `${payload.slot} Dhaka BST`;

  await mailer.transporter.sendMail({
    from: `"Sujon (MD Sujon Mia)" <${mailer.gmailUser}>`,
    to: payload.email,
    replyTo: ADMIN_EMAIL,
    subject: `Approved! #${payload.bookingRef} — Your 1:1 Session with Sujon is Confirmed`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0b0c0a;color:#f4f4ed;border-radius:16px;">
        <h2 style="color:#cee49f;margin-top:0;">Your 1:1 Session is Approved!</h2>
        <p style="color:#c2cabb;">Hi ${payload.name}, Sujon has approved your booking (#${payload.bookingRef}). We look forward to speaking with you!</p>
        <div style="background:#10120f;border:1px solid #cee49f44;border-radius:12px;padding:16px;margin:16px 0;">
          <p style="margin:6px 0;"><strong>Session:</strong> ${payload.sessionLabel} (${payload.durationMin} min)</p>
          <p style="margin:6px 0;"><strong>Platform:</strong> ${payload.platform}</p>
          <p style="margin:6px 0;"><strong>Date & Time:</strong> ${payload.date} · ${timeLine}</p>
          ${payload.meetingLink ? `<p style="margin:10px 0 0;"><strong>Meeting Link:</strong> <a href="${payload.meetingLink}" style="color:#cee49f;">${payload.meetingLink}</a></p>` : ''}
        </div>
        <p style="color:#9ba392;font-size:14px;">Questions before the call? Reply to this email or message +880 1942-843090 on WhatsApp.</p>
      </div>
    `,
  });

  return { sent: true };
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    if (req.query?.admin === '1') {
      if (!isAuthorizedAdmin(req)) {
        return res.status(401).json({ error: 'Invalid admin password.' });
      }
      const { records, persistent } = await getAllRecords();
      return res.status(200).json({
        bookings: records,
        persistent,
        config: {
          emailConfigured: Boolean(process.env.GMAIL_APP_PASSWORD),
          whatsappConfigured: Boolean(process.env.CALLMEBOT_APIKEY),
        },
      });
    }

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

      const bookingRef = `SJN-${Math.floor(1000 + Math.random() * 9000)}`;
      const record: BookingRecord = {
        bookingRef,
        status: 'pending',
        date,
        slot,
        localTime,
        sessionLabel: sessionLabel || '1:1 Session',
        durationMin: Number(durationMin) || 30,
        platform: platform || 'Google Meet',
        budget,
        name,
        email,
        whatsapp,
        notes,
        createdAt: new Date().toISOString(),
      };

      const saved = await saveBookingRecord(record);
      if (!saved) {
        return res.status(409).json({
          error: `Sorry, ${slot} on ${date} was just booked by another client. Please choose another slot.`,
          bookedSlots: slots,
        });
      }

      let emailSent = false;
      let whatsappSent = false;
      try {
        const [emailRes, waRes] = await Promise.all([
          sendBookingEmails(record),
          sendAdminWhatsAppAlert(record),
        ]);
        emailSent = emailRes.sent;
        whatsappSent = waRes;
      } catch (err) {
        console.error('Notification error:', err);
      }

      const updated = await getBookedSlots(date);
      return res.status(201).json({
        bookingRef,
        emailSent,
        whatsappSent,
        bookedSlots: updated.slots,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to process booking request.' });
    }
  }

  if (req.method === 'PATCH') {
    if (!isAuthorizedAdmin(req)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { bookingRef, meetingLink } = body;
      if (!bookingRef) {
        return res.status(400).json({ error: 'Missing bookingRef.' });
      }
      const updatedRecord = await approveBookingRecord(bookingRef, meetingLink);
      if (!updatedRecord) {
        return res.status(404).json({ error: 'Booking not found.' });
      }

      let emailSent = false;
      try {
        const resMail = await sendApprovalEmail(updatedRecord);
        emailSent = resMail.sent;
      } catch (err) {
        console.error('Approval email error:', err);
      }

      const { records } = await getAllRecords();
      return res.status(200).json({ bookings: records, emailSent });
    } catch {
      return res.status(500).json({ error: 'Failed to approve booking.' });
    }
  }

  if (req.method === 'DELETE') {
    if (!isAuthorizedAdmin(req)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { bookingRef, date, slot } = body;
      if (!bookingRef || !date || !slot) {
        return res.status(400).json({ error: 'Missing bookingRef, date, or slot.' });
      }
      await removeBookingRecord(bookingRef, date, slot);
      const { records, persistent } = await getAllRecords();
      return res.status(200).json({ bookings: records, persistent });
    } catch {
      return res.status(500).json({ error: 'Failed to cancel booking.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
