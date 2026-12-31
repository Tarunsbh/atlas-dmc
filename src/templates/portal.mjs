import { CURRENCIES } from '../assets/js/util.js';
import { logo, img } from './layout.mjs';
import { field, sends } from './public.mjs';
import { COMPANY, contactLinks } from '../assets/js/data/company.js';

const NAV = [['dashboard', 'Dashboard'], ['destinations', 'Destinations'], ['hotels', 'Hotels'], ['transfers', 'Transport'], ['experiences', 'Experiences'], ['itinerary-builder', 'Itinerary'], ['quotations', 'Quotations'], ['booking-requests', 'Requests']];

export const shell = (key, title, intro) => `<a class="skip" href="#main">Skip to content</a>
<header class="portal-header"><div class="portal-wrap portal-top">${logo('/partners/dashboard/')}<span class="demo-tag">Demonstration portal</span>
<div class="portal-tools"><label class="currency">Currency <select data-currency>${CURRENCIES.map((c) => `<option>${c}</option>`).join('')}</select></label>
<a class="btn btn-sm btn-line basket-link" href="/partners/enquiry/">Enquiry <b data-count>0</b></a><a class="link" href="/">Public site</a></div></div>
<nav class="portal-nav" aria-label="Partner portal"><div class="portal-wrap">${NAV.map(([k, t]) => `<a href="/partners/${k}/"${k === key ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div></nav></header>
<main id="main" class="portal-main"><div class="portal-wrap">
<div class="portal-title"><h1>${title}</h1>${intro ? `<p>${intro}</p>` : ''}</div>
<h2 class="sr-only">${title} results</h2><div id="app" data-page="${key}" aria-live="polite"><div class="loading" role="status">Loading…</div></div>
<noscript><p>The partner portal needs JavaScript.</p></noscript>
</div></main>
<footer class="portal-foot"><div class="portal-wrap"><span>Partner support: ${contactLinks()}</span><span>Demonstration data only. No live rates or availability.</span></div></footer>`;

const auth = (photo, alt, inner) => `<a class="skip" href="#main">Skip to content</a><div class="auth"><aside>${img(photo, alt, { eager: true })}<p>Europe, Beautifully Connected.</p></aside><main id="main"><div class="auth-inner">${logo()}${inner}</div></main></div>`;

export const login = () => auth('lucerne', 'Chapel Bridge in Lucerne', `<h1>Partner login</h1><p>Sign in to your agency workspace.</p>
<div class="notice">Demonstration only. There is no real authentication: do not use a real password.</div>
<form class="form" data-form="login" novalidate><div class="fields one">
${field('email', 'Business email', { type: 'email', required: true, attrs: 'autocomplete="username"' })}
${field('password', 'Password', { type: 'password', required: true, attrs: 'autocomplete="off" minlength="8"', hint: 'Any 8 or more characters. It is not stored or checked.' })}
</div><div class="row-between"><label class="check"><input type="checkbox" name="remember"> Remember me</label><button type="button" class="textbtn" data-forgot>Forgot password?</button></div>
<button class="btn">Enter demo portal</button></form>
<p>New to Atlas DMC? <a href="/partners/register/">Register your agency</a></p><p><a href="/contact/">Contact support</a> · <a href="/">Back to website</a></p>`);

export const register = () => auth('france', 'Red rock coastline on the Côte d’Azur', `<h1>Register your agency</h1><p>Trade accounts are verified by our team before access to trade terms is granted.</p>
<form class="form" data-form="register" novalidate>
<fieldset><legend>Agency</legend><div class="fields">
${field('agency', 'Agency name', { required: true, attrs: 'autocomplete="organization"' })}
${field('businessType', 'Business type', { required: true, options: ['Travel agency', 'Tour operator', 'Wholesaler', 'Luxury travel agency', 'Group organiser', 'FIT specialist', 'Corporate travel', 'MICE company'] })}
${field('country', 'Country', { required: true, attrs: 'autocomplete="country-name"' })}
${field('city', 'City', { required: true, attrs: 'autocomplete="address-level2"' })}
${field('website', 'Website', { type: 'url', attrs: 'placeholder="https://"' })}
${field('registration', 'Registration details', { required: true, hint: 'Company number, VAT, GST or trade licence.' })}
</div></fieldset>
<fieldset><legend>Contact</legend><div class="fields">
${field('contact', 'Contact person', { required: true, attrs: 'autocomplete="name"' })}
${field('email', 'Business email', { type: 'email', required: true, attrs: 'autocomplete="email"' })}
${field('phone', 'Phone or WhatsApp', { type: 'tel', required: true, attrs: 'autocomplete="tel"' })}
${field('destinations', 'Destinations of interest', { wide: true })}
${field('volume', 'Annual travellers to Europe', { options: ['Under 50', '50 to 200', '200 to 1,000', 'Over 1,000', 'Prefer not to say'] })}
${field('description', 'Business description', { type: 'textarea', required: true, wide: true, hint: 'Your market and the European programmes you sell.' })}
</div></fieldset>
<label class="check"><input type="checkbox" name="consent" required> I represent a travel business and agree to be contacted about this application.</label>
<input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off"><div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="fax_number" tabindex="-1" autocomplete="off"></label></div><button class="btn btn-accent">Submit application</button>${sends ? '<p class="hint">Your application is emailed to Atlas DMC, and an acknowledgement is sent to your address. <a href="/privacy/">How we handle it</a>.</p>' : ''}</form>
<p>Already registered? <a href="/partners/login/">Partner login</a></p>`);
