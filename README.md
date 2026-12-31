# Atlas DMC: B2B platform prototype

Frontend only. HTML, CSS and vanilla JavaScript, no dependencies.

```sh
node build.mjs    # writes dist/
node serve.mjs    # http://localhost:4173
node --test tests/unit.mjs
node tests/journeys.mjs   # with the server running; needs Google Chrome and Node 22+
```

## Layout
- `src/assets/js/data/`: destinations, services, company facts, demonstration products
- `src/templates/`: page templates used by `build.mjs`
- `src/assets/js/`: browser modules (portal, itinerary builder, enquiry)

## Integration points for a backend
| Now | Replace with |
|---|---|
| `store.js` (browser storage) | Enquiry, itinerary and request APIs |
| `data/products.js`, `searchProducts()` | Contracted rates and supplier APIs |
| Demo login and registration (`forms.js`) | Real authentication and partner verification |
| Simulation buttons (`requests.js`) | Status updates from DMC staff |
| `FX` in `util.js` | Dated exchange-rate source |

Products, rates and statuses are demonstration data.

## Enquiries by email
1. Signed in to the Gmail that should receive enquiries, create a project at https://script.google.com and paste in `google-apps-script/enquiries.gs`.
2. Deploy → New deployment → Web app; execute as **Me**, access **Anyone**. Authorise it.
3. Put the web app URL in `src/assets/js/config.js` and push.

Each enquiry is emailed to you, and the requester gets an acknowledgement. A gmail.com account can send to 100 recipients a day (about 50 enquiries). With no URL, nothing leaves the browser.

## Before launch
- Confirm the company figures and claims shown on the site.
- Approve or replace the concept logo.
- Review photography licences; consider commissioned images.
- Add legal pages (privacy, terms, cancellation) written for trade partners.
- When hosting under a subfolder, build with `BASE_PATH` (the GitHub Pages workflow sets it).

## Publish on GitHub Pages
1. Create an empty repository on GitHub, then push this folder to its `main` branch.
2. In the repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Each push to `main` tests, builds and publishes, with canonical tags, `sitemap.xml` and structured data. Partner portal pages are `noindex`. Build with `DEMO=1` to keep a whole preview out of search engines.

To check a subfolder build locally: `BASE_PATH=/name node build.mjs && BASE_PATH=/name node serve.mjs`.

## Content
FAQ, glossary, guides and resources live in `src/content/`. Company claims stay hidden until `CLAIMS_VERIFIED` in `src/assets/js/data/company.js` is true. See `docs/`. Site checks: `node build.mjs && node --test tests/site.mjs`.
