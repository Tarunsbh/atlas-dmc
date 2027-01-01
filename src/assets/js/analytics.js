// Google Analytics, loaded only after the visitor accepts. Nothing typed into a form is sent.
import { ANALYTICS_ID } from './config.js';

const KEY = 'atlas-analytics';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* asked again next visit */ } };

function start() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ANALYTICS_ID);
  const s = document.createElement('script');
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
  document.head.append(s);
}

if (ANALYTICS_ID) {
  const choice = read();
  if (choice === 'yes') start();
  else if (choice !== 'no') {
    const bar = document.createElement('div');
    bar.className = 'consent'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Analytics cookies');
    bar.innerHTML = '<p>May we use analytics cookies to see which pages lead to enquiries? <a href="/privacy/">Details</a></p><div><button class="btn btn-sm" data-yes>Accept</button> <button class="btn btn-sm btn-line" data-no>Decline</button></div>';
    bar.addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      const yes = e.target.closest('[data-yes]'); save(yes ? 'yes' : 'no'); bar.remove(); if (yes) start();
    });
    document.body.append(bar);
  }
}
