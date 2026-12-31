// Company settings. Nothing here is published until the owner supplies and approves it.

// Public contact details. Leave empty to show the enquiry form instead. Add only approved business details.
export const COMPANY = {
  name: 'Atlas DMC',
  email: '',
  phone: '', // international format, e.g. +44 20 0000 0000
  whatsapp: '', // digits only with country code, e.g. 442000000000
  // From an earlier website; unverified. Shown only when CLAIMS_VERIFIED is true.
  figures: [['25+', 'years of European travel experience'], ['170+', 'travel agent partners'], ['30K+', 'travellers served'], ['24/7', 'operations support']],
};
// Set to true only once the figures, offices, vehicle ownership and out-of-hours cover are confirmed.
export const CLAIMS_VERIFIED = false;
// Set to true only once the right to use the photographs in assets/img/fleet is evidenced.
export const PHOTO_RIGHTS_CONFIRMED = false;

export const contactLinks = (sep = ' · ') => [
  COMPANY.email && `<a href="mailto:${COMPANY.email}">${COMPANY.email}</a>`,
  COMPANY.phone && `<a href="tel:${COMPANY.phone.replace(/[^+\d]/g, '')}">${COMPANY.phone}</a>`,
  COMPANY.whatsapp && `<a href="https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent('Hello Atlas DMC, I am a travel professional and would like to discuss a programme.')}" rel="noopener">WhatsApp</a>`,
].filter(Boolean).join(sep) || '<a href="/request-quote/">Send us an enquiry</a>';
