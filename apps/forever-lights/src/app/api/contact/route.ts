import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

export const runtime = 'edge';

const HOSTNAME = 'foreverlights.ca';

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }

  // Honeypot: pretend success so bots stop retrying.
  if (body.website) return NextResponse.json({ ok: true, emailed: false, stored: false });

  const isSeasonal = body.kind === 'seasonal';
  // Seasonal list sign-ups only ask for an email (first name optional).
  const name = String(body.name ?? '').trim().slice(0, 120) || (isSeasonal ? 'Spring install list sign-up' : '');
  const email = String(body.email ?? '').trim().slice(0, 200);
  const phone = String(body.phone ?? '').trim().slice(0, 40);
  const address = String(body.address ?? '').trim().slice(0, 200);
  const city = String(body.city ?? '').trim().slice(0, 80);
  // Which form sent it (e.g. home-hero, cost-estimator, seasonal-popup). The
  // lead row has no source column, so it is written as the first message line.
  const formSource = String(body.source ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  const rawMessage = String(body.message ?? '').trim().slice(0, 3000);
  const message = formSource ? `Lead source: ${formSource}${rawMessage ? `\n${rawMessage}` : ''}` : rawMessage;
  const token = String(body.token ?? '');
  // Ad click IDs / UTM tags captured on landing, kept so leads can be matched
  // back to Google Ads clicks (offline conversion upload of booked/sold jobs).
  const attr = body.attribution && typeof body.attribution === 'object' ? (body.attribution as Record<string, unknown>) : {};
  const attribution = Object.entries(attr)
    .filter(([k, v]) => /^[a-z_]{2,20}$/.test(k) && typeof v === 'string' && v)
    .slice(0, 12)
    .map(([k, v]) => `${k}: ${String(v).slice(0, 200)}`)
    .join('\n');
  const source = attr.gclid || attr.gbraid || attr.wbraid ? 'Google Ads' : attr.utm_source ? String(attr.utm_source).slice(0, 40) : '';
  const isDealer = body.kind === 'dealer';
  const isKit = body.kind === 'kit';

  // Quote leads need a name and at least one way to reach them (the short
  // form asks for "phone or email"). Dealer and kit forms still send both.
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const phoneOk = phone.replace(/\D/g, '').length >= 10;
  if (isSeasonal ? !emailOk || body.consent !== true : !name || (!emailOk && !phoneOk)) {
    return NextResponse.json({ ok: false, error: 'Missing required fields' }, { status: 400 });
  }

  // Turnstile verification — fail closed.
  try {
    const verifyRes = await fetch((process.env.TURNSTILE_VERIFY_ENDPOINT ?? 'https://turnstile.masterdecker.com'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, hostname: HOSTNAME }),
    });
    const verify = await verifyRes.json();
    if (!verify.success) {
      return NextResponse.json({ ok: false, error: 'Captcha failed' }, { status: 400 });
    }
  } catch (err) {
    console.error('Turnstile verify error:', err);
    return NextResponse.json({ ok: false, error: 'Captcha failed' }, { status: 400 });
  }

  // 1) Email is the critical path.
  let emailed = false;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL!,
      to: process.env.CONTACT_TO_EMAIL!,
      ...(emailOk ? { replyTo: email } : {}),
      subject: isSeasonal
        ? `New spring install list sign-up - ${email}${source ? ` [${source}]` : ''}`
        : isDealer
        ? `New DEALER inquiry - ${name} (${address || 'company n/a'}, ${city || 'territory n/a'})`
        : isKit
          ? `New DIY KIT request - ${name} (${city || 'province n/a'})${source ? ` [${source}]` : ''}`
          : `New Forever Lights quote request - ${name} (${city || 'London'})${source ? ` [${source}]` : ''}`,
      html: `
        <h2 style="font-family:sans-serif">${isSeasonal ? 'New spring install list sign-up (CASL consent given)' : isDealer ? 'New dealer inquiry' : isKit ? 'New DIY kit request' : 'New quote request'} — Forever Lights</h2>
        <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
          <tr><td><strong>Name</strong></td><td>${esc(name)}</td></tr>
          <tr><td><strong>Phone</strong></td><td>${phone ? `<a href="tel:${esc(phone.replace(/\D/g, ''))}">${esc(phone)}</a>` : '—'}</td></tr>
          <tr><td><strong>Email</strong></td><td>${email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '—'}</td></tr>
          <tr><td><strong>${isDealer ? 'Company' : isKit ? 'Ship to' : 'Address'}</strong></td><td>${esc(address) || '—'}</td></tr>
          <tr><td><strong>${isDealer ? 'Territory' : isKit ? 'Province' : 'City'}</strong></td><td>${esc(city) || '—'}</td></tr>
          <tr><td valign="top"><strong>Message</strong></td><td>${esc(message).replace(/\n/g, '<br>') || '—'}</td></tr>
          ${attribution ? `<tr><td valign="top"><strong>Ad source</strong></td><td style="font-size:12px;color:#555">${esc(attribution).replace(/\n/g, '<br>')}</td></tr>` : ''}
        </table>
        <p style="font-family:sans-serif;font-size:12px;color:#888">Sent from ${HOSTNAME} at ${new Date().toISOString()}</p>
      `,
    });
    if (error) console.error('Resend error:', error);
    emailed = !error;
  } catch (err) {
    console.error('Resend exception:', err);
  }

  // 2) Database row via the shared forms Worker is the backup.
  let stored = false;
  try {
    const formsEndpoint = process.env.FORMS_SUBMIT_ENDPOINT ?? 'https://forms.masterdecker.com';
    const insertRes = await fetch(formsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostname: HOSTNAME,
        row: { name, email, phone, address, city, message: attribution ? `${message}\n\n--- Ad source ---\n${attribution}` : message, created_at: new Date().toISOString() },
      }),
    });
    stored = insertRes.ok;
    if (!insertRes.ok) console.error('Forms worker insert error:', insertRes.status, await insertRes.text());
  } catch (err) {
    console.error('Forms worker exception:', err);
  }

  if (!emailed && !stored) {
    return NextResponse.json({ ok: false, emailed, stored, error: 'Failed to deliver request' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, emailed, stored });
}
