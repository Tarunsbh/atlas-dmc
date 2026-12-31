// Popular packages. Rates come from the demonstration catalogue (products.js), not from suppliers.
export const PACKAGES = [
  { slug: 'london-paris', name: 'London and Paris', img: 'paris', stops: [['london', 3], ['paris', 3]] },
  { slug: 'swiss-lakes', name: 'Swiss Lakes and Peaks', img: 'interlaken', stops: [['zurich', 2], ['lucerne', 2], ['interlaken', 2]] },
  { slug: 'italian-classics', name: 'Italian Classics', img: 'venice', stops: [['venice', 2], ['florence', 2], ['rome', 3]] },
  { slug: 'paris-switzerland', name: 'Paris and Switzerland', img: 'lucerne', stops: [['paris', 3], ['zurich', 1], ['lucerne', 2]] },
  { slug: 'amsterdam-brussels', name: 'Amsterdam and Brussels', img: 'amsterdam', stops: [['amsterdam', 3], ['brussels', 2]] },
  { slug: 'austria-highlights', name: 'Vienna and Salzburg', img: 'salzburg', stops: [['vienna', 3], ['salzburg', 2]] },
];
export const packageBySlug = (slug) => PACKAGES.find((p) => p.slug === slug);

// Government visa fees only; Atlas DMC's own assistance fee is on request. Checked 31 December 2026.
export const VISA = {
  checked: '31 December 2026',
  schengen: { name: 'Schengen short-stay visa', currency: 'EUR', adult: 90, child: 45, source: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy/applying-schengen-visa_en/' },
  uk: { name: 'UK Standard Visitor visa (6 months)', currency: 'GBP', adult: 135, child: 135, source: 'https://www.gov.uk/standard-visitor/apply-standard-visitor-visa' },
};
export const UK_CITIES = ['london', 'edinburgh', 'cotswolds'];
