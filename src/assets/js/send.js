// Delivers a submission through the Google Apps Script mailer.
// Returns 'acknowledged', 'sent', 'failed' or 'off'.
import { ENQUIRY_URL } from './config.js';

export const sendingOn = Boolean(ENQUIRY_URL);

export async function deliver(subject, fields) {
  if (!ENQUIRY_URL) return 'off';
  const filled = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== '' && v != null));
  try {
    // text/plain avoids a CORS preflight, which Apps Script cannot answer.
    const res = await fetch(ENQUIRY_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ subject, fields: filled }), signal: AbortSignal.timeout(20000) });
    const out = await res.json();
    if (out.success) globalThis.gtag?.('event', 'generate_lead', { page_path: globalThis.location?.pathname });
    return out.success ? (out.acknowledged ? 'acknowledged' : 'sent') : 'failed';
  } catch {
    return 'failed';
  }
}

// Notice shown after submitting, matching what actually happened.
export function deliveryNotice(result) {
  if (result === 'acknowledged') return '<p class="notice">Sent to the Atlas DMC team, and an acknowledgement has been emailed to you. A copy is kept in this browser.</p>';
  if (result === 'sent') return '<p class="notice">Sent to the Atlas DMC team by email. A copy is kept in this browser.</p>';
  if (result === 'failed') return '<p class="notice warn"><strong>This could not be sent.</strong> It is saved in this browser only. <button type="button" class="textbtn" data-resend>Try sending again</button>.</p>';
  return '<p class="notice">Demonstration: this is stored only in your browser. Nothing has been sent to Atlas DMC.</p>';
}

export function wireResend(root, subject, fields) {
  root.querySelector('[data-resend]')?.addEventListener('click', async (e) => {
    const box = e.target.closest('.notice');
    e.target.disabled = true;
    const result = await deliver(subject, fields);
    box.outerHTML = deliveryNotice(result);
    wireResend(root, subject, fields);
  });
}
