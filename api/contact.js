'use strict';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const hits = new Map(); // best-effort, per warm serverless instance

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '');
const oneLine = (v, max) => clean(v, max).replace(/[\r\n]+/g, ' ');

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return res.status(403).json({ ok: false, error: 'Forbidden.' });
    } catch (e) {
      return res.status(403).json({ ok: false, error: 'Forbidden.' });
    }
  }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot: bots fill this field

  const name = oneLine(body.name, 120);
  const business = oneLine(body.business, 160);
  const email = oneLine(body.email, 200);
  const phone = oneLine(body.phone, 40);
  const service = oneLine(body.service, 120);
  const budget = oneLine(body.budget, 80);
  const message = clean(body.message, 4000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 10) {
    return res.status(400).json({ ok: false, error: 'Please provide your name, a valid email address and a message of at least 10 characters.' });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !to || !from) {
    console.error('Contact form is missing RESEND_API_KEY, CONTACT_TO_EMAIL or CONTACT_FROM_EMAIL.');
    return res.status(500).json({ ok: false, error: 'The contact service is not configured. Please email us directly.' });
  }

  const rows = [['Name', name], ['Business', business], ['Email', email], ['Phone', phone], ['Service needed', service], ['Budget', budget]].filter((r) => r[1]);
  const text = rows.map((r) => r[0] + ': ' + r[1]).join('\n') + '\n\nMessage:\n' + message;
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111">' +
    '<h2 style="margin:0 0 12px">New website enquiry</h2>' +
    '<table cellpadding="6" style="border-collapse:collapse">' +
    rows.map((r) => '<tr><td style="color:#555"><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>').join('') +
    '</table><p style="margin:16px 0 4px"><b>Message</b></p><p style="white-space:pre-wrap;margin:0">' + esc(message) + '</p></div>';

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        reply_to: email,
        subject: 'New website enquiry: ' + (business || name),
        text,
        html,
      }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text());
      return res.status(502).json({ ok: false, error: 'We could not send your message. Please email us directly.' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed', err);
    return res.status(502).json({ ok: false, error: 'We could not send your message. Please email us directly.' });
  }
};
