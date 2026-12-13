# Secret Santa Wishlist

Objective: small static website (Netlify) + Firestore DB where each person saves their own wishlist (name + PIN, no real login) and can browse everyone else's wishlists read-only.
Branch: feat/secret-santa-wishlist. Delivery strategy: ask-on-risk. Test runner: none (no test framework available for static HTML/JS site in this scope); Netlify Functions use plain Node, checked via manual invocation (`netlify dev` not available in this sandbox) and structural/code review.

## Specs

- S1: "Crea un pequeño sitio web que permita guardar una lista de deseos y ver la lista de deseos de otras personas." → a public page lists every participant's name; clicking/expanding shows their wishlist items (title, optional link, optional note) read-only.
- S2: "El sitio se desplegará en Netlify" → static site served from a `public/` (or `dist/`) folder Netlify can publish as-is, plus Netlify Functions for any server-side logic, with `netlify.toml` configuring build/publish/functions.
- S3: "la base de datos será con Firestore" → all wishlist data persisted in Cloud Firestore via the Firebase client SDK (reads) and Firebase Admin SDK (writes from Netlify Functions).
- S4 (from clarification): identification mechanism is "Nombre + código de acceso" — each person creates their list with their name and a short PIN; to edit later they must re-enter the matching PIN. No full login system.
- S5 (derived security requirement, since S4 must be real protection, not cosmetic): the PIN must not be recoverable/forgeable by a third party who can already read the public wishlist data. This requires: (a) PIN stored only as a bcrypt hash, (b) the hash kept in a Firestore collection with `allow read, write: if false` (never exposed to clients), (c) all writes (create/update) go through Netlify Functions using the Firebase Admin SDK, which verifies the submitted PIN against the stored hash server-side before writing; direct client writes to Firestore are denied by security rules (`allow write: if false` on the public collection too).
- S6 (assumption, not in original request, flagged as such): wishlist item fields are `title` (required), `link` (optional URL), `note` (optional short text); duplicate participant names are tolerated (edit flow disambiguates by showing matches).

## Tasks

- [x] T1 — Project scaffold: git init, package.json, .gitignore, README skeleton, netlify.toml. Route: inline. S2,S3.
- [x] T2 — Firestore rules (`firestore.rules`) + `firebase.json` implementing S5 (public collection read-only for clients, auth collection fully locked). Route: inline. S5.
- [x] T3 — Netlify Functions: `create-wishlist.js`, `update-wishlist.js` (bcrypt hash/compare, validation, Firebase Admin SDK writes). Route: inline. S4,S5.
- [x] T4 — Static site: `index.html` (public list view, S1), `create.html` + `js/create.js` (S4), `edit.html` + `js/edit.js` (S4), shared `js/firebase-config.js` + `css/style.css`. Route: inline. S1,S4,S6.
- [x] T5 — README with exact Firebase/Netlify setup & deploy steps (service account, env vars, firestore rules deploy, netlify env vars). Route: inline. S2,S3.
- [x] T6 — Structural/manual verification pass (rules logic, function validation, PIN flow trace) given Risk item 2 (security). Route: inline self-check; independent verifier if available.

Risk: item 2 (security: PIN protection, credentials/service-account handling, Firestore permission rules) — applies to T2, T3. Verification trigger fires: independent check required after implementation.

## Log

- L1 (user, verbatim): "Crea un pequeño sitio web que permita guardar una lista de deseos y ver la lista de deseos de otras personas. El sitio se desplegará en Netlify y la base de datos será con Firestore."
- L2: Clarification asked: identification mechanism for editing own list. User chose "Nombre + código de acceso" (name + access PIN), not plain honor-system name-only, not a secret link.
- L3: Design decision — a pure client+Firestore app cannot make "name+PIN" real protection using Firestore Security Rules alone (any publicly-readable field used for verification is trivially copyable by an attacker who already reads the public document). Chosen architecture: public `wishlists/{id}` collection (client-read only, no client writes) + private `wishlist_auth/{id}` collection (pinHash, fully inaccessible to clients) + two Netlify Functions using firebase-admin to perform the actual bcrypt-verified writes. This keeps the site "pequeño" while making the PIN protection real rather than cosmetic.
