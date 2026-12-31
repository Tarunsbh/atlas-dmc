// Daily ECB reference rates via frankfurter.dev. On any failure the built-in rates in util.js stay in use.
import { setRates } from './util.js';

const KEY = 'atlas-rates-v1';
const day = () => new Date().toISOString().slice(0, 10);
const changed = () => document.dispatchEvent(new CustomEvent('atlas:change'));

export async function refreshRates() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* ignore */ }
  if (saved?.rates) { setRates(saved.rates); changed(); }
  if (saved?.day === day() || ['localhost', '127.0.0.1'].includes(location.hostname)) return; // local previews and tests stay offline
  try {
    const res = await fetch('https://api.frankfurter.dev/v1/latest?base=GBP', { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return;
    const { rates } = await res.json();
    setRates(rates); changed();
    localStorage.setItem(KEY, JSON.stringify({ day: day(), rates }));
  } catch { /* offline or blocked: keep the current rates */ }
}
