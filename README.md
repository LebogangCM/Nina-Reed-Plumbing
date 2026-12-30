# Nina Reed Plumbing & Civils Supplies

A complete React + Express business website for a plumbing and civil construction materials wholesaler in Kya Sand, Randburg.

## Run locally

```bash
npm install
npm run dev
```

The preview listens on `0.0.0.0:5173`. The production bundle can be checked with:

```bash
npm run build
PORT=5174 npm start
```

## What is implemented

- Home, About, Products, Product Detail, Categories, Product Enquiries, Quote, Contact, FAQ, Privacy and Terms pages.
- Search, category filters, sorting, product-specific enquiry links and multi-product quotation requests.
- Private enquiry register with references, status updates and a live administrator overview.
- Administrator product CRUD, category creation, image uploads, business information and FAQ management.
- Light, Dark and System Default appearance modes with persistence and reduced-motion support.
- Scroll-driven Three.js pipe/fitting/valve assembly with static reduced-motion and no-WebGL fallbacks.
- Click-to-call, WhatsApp links, address directions and an approximate OpenStreetMap preview.
- Guided website assistant using only supplied business information and catalogue data.
- Dynamic sitemap, robots.txt, canonical metadata, Open Graph metadata and JSON-LD using verified business details.
- Security headers, rate limits, input validation, scrypt password verification, signed HTTP-only sessions and administrative request verification.

## Configuration

Copy or create an `.env` file outside public assets with the required values:

- `ADMIN_USERNAME` — administrator username.
- `ADMIN_PASSWORD_HASH` — `salt:hex` value generated with Node's `crypto.scryptSync(password, salt, 64)`.
- `SESSION_SECRET` — a long random secret for signing administrator sessions.
- `PUBLIC_SITE_URL` — the real production origin, when available, for absolute sitemap/robots URLs.
- `PORT` — optional, defaults to `5173`.
- `COOKIE_SECURE` — leave enabled for HTTPS production; set to `false` only for a local HTTP test.
- `DATA_FILE` — optional private JSON data-file path.

The preview administrator username is `admin`. Its preview password was supplied separately in the conversation and is not written to the README or public bundle. Replace the preview credentials and session secret before production.

## Data and media

- `data/store.json` is the private single-process data store. It is excluded by `.gitignore`.
- `data/uploads/` contains administrator-uploaded product images and is excluded by `.gitignore` except for `.gitkeep`.
- Generated warehouse/product images are illustrative. They are not confirmed inventory or actual business premises.
- `public/images/business-premises.jpg` is the image supplied with the project and requires owner confirmation of its current accuracy.

## GitHub and Render

See **`RENDER_SETUP.md`** for the complete GitHub push and Render Free deployment instructions. The free package includes:

- `render.yaml` — Render Free blueprint; preview/testing only because local data can be lost.
- `.env.example` — environment-variable template without credentials.

For real enquiries, a managed database or persistent storage is required. The current JSON store is not durable on Render Free.

## Important handover limitations

- Initial catalogue entries are example product types for enquiry structuring, not confirmed stock. Replace or confirm them through the administrator.
- Current prices, stock quantities, specifications and delivery information were not supplied.
- WhatsApp enablement of `072 073 8578` has not been tested. Links are constructed using `27720738578`; call if unsure.
- The supplied plot address did not geocode reliably. The map is labelled approximate; use the directions link for the exact address.
- The assistant is a guided rule-based website helper, not a hosted AI provider. Connect a verified AI provider if desired.
- The JSON store is intended for one Node process. Use a managed database and persistent file/backups for a multi-instance production deployment.
- There is one administrator role; multi-user permissions, password reset, external monitoring and backup/restore automation are not implemented.
- Privacy and terms pages require business-owner/legal review. No POPIA compliance certification is claimed.
- No public production domain or HTTPS deployment was configured. The Arena preview and local production-build test are not a public production deployment.

See `QA_REPORT.md` for the checks actually performed and their status.
