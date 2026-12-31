// Delivers a submission by email through Web3Forms. Returns 'sent', 'failed' or 'off'.
import { ENQUIRY_KEY } from './config.js';

export const sendingOn = Boolean(ENQUIRY_KEY);

export async function deliver(subject, fields) {
  if (!ENQUIRY_KEY) return 'off';
  const body = { access_key: ENQUIRY_KEY, subject, from_name: 'Atlas DMC website' };
  for (const [name, value] of Object.entries(fields)) if (value !== '' && value != null) body[name] = value;
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    return (await res.json()).success ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

// Notice shown after submitting, matching what actually happened.
export function deliveryNotice(result) {
  if (result === 'sent') return '<p class="notice">Sent to the Atlas DMC team by email. A copy is kept in this browser.</p>';
  if (result === 'failed') return '<p class="notice warn"><strong>This could not be sent.</strong> It is saved in this browser only. <button type="button" class="textbtn" data-resend>Try sending again</button> or call +44 7404 641048.</p>';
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
