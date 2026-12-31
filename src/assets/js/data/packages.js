// Popular packages. Rates come from the demonstration catalogue (products.js), not from suppliers.
export const PACKAGES = [
  { slug: 'london-paris', name: 'London and Paris', img: 'paris', stops: [['london', 2], ['paris', 2]] },
  { slug: 'rome-florence', name: 'Florence and Rome', img: 'florence', stops: [['florence', 2], ['rome', 2]] },
  { slug: 'swiss-essentials', name: 'Swiss Essentials', img: 'interlaken', stops: [['lucerne', 2], ['interlaken', 2]] },
  { slug: 'amsterdam-brussels', name: 'Amsterdam and Brussels', img: 'amsterdam', stops: [['amsterdam', 2], ['brussels', 2]] },
  { slug: 'austria-highlights', name: 'Vienna and Salzburg', img: 'salzburg', stops: [['vienna', 2], ['salzburg', 2]] },
  { slug: 'spain-cities', name: 'Madrid and Barcelona', img: 'barcelona', stops: [['madrid', 2], ['barcelona', 2]] },
  { slug: 'norway-fjords', name: 'Oslo and Bergen', img: 'bergen', stops: [['oslo', 2], ['bergen', 2]] },
  { slug: 'london-break', name: 'London City Break', img: 'london', stops: [['london', 3]] },
  { slug: 'paris-break', name: 'Paris City Break', img: 'paris', stops: [['paris', 3]] },
  { slug: 'rome-break', name: 'Rome City Break', img: 'rome', stops: [['rome', 3]] },
  { slug: 'swiss-lakes', name: 'Swiss Lakes and Peaks', img: 'zurich', stops: [['zurich', 2], ['lucerne', 2], ['interlaken', 2]] },
  { slug: 'paris-switzerland', name: 'Paris and Switzerland', img: 'lucerne', stops: [['paris', 3], ['zurich', 1], ['lucerne', 2]] },
  { slug: 'italian-classics', name: 'Italian Classics', img: 'venice', stops: [['venice', 2], ['florence', 2], ['rome', 3]] },
  { slug: 'london-paris-swiss', name: 'London, Paris and Switzerland', img: 'london', stops: [['london', 3], ['paris', 2], ['zurich', 1], ['lucerne', 2]] },
  { slug: 'europe-explorer', name: 'Europe Explorer', img: 'milan', stops: [['paris', 2], ['zurich', 1], ['lucerne', 2], ['milan', 1], ['venice', 1], ['florence', 1], ['rome', 2]] },
  { slug: 'grand-europe', name: 'Grand Europe', img: 'venice', stops: [['london', 2], ['paris', 2], ['zurich', 1], ['lucerne', 2], ['milan', 1], ['venice', 1], ['florence', 1], ['rome', 2]] },
];
export const nightsOf = (p) => p.stops.reduce((n, [, x]) => n + x, 0);
export const duration = (nights) => `${nights}N / ${nights + 1}D`;
export const packageBySlug = (slug) => PACKAGES.find((p) => p.slug === slug);

// Government visa fees only; Atlas DMC's own assistance fee is on request. Checked 31 December 2026.
export const VISA = {
  checked: '31 December 2026',
  schengen: { name: 'Schengen short-stay visa', currency: 'EUR', adult: 90, child: 45, source: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy/applying-schengen-visa_en/' },
  uk: { name: 'UK Standard Visitor visa (6 months)', currency: 'GBP', adult: 135, child: 135, source: 'https://www.gov.uk/standard-visitor/apply-standard-visitor-visa' },
};
export const UK_CITIES = ['london', 'edinburgh', 'cotswolds'];
