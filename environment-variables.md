# Required environment variables

Set these for local `netlify dev` (in a local, gitignored `.env` file) and in the
Netlify site dashboard (Site configuration > Environment variables) for deploys.
Never commit the real value.

- `FIREBASE_SERVICE_ACCOUNT` — the full JSON downloaded from Firebase console >
  Project settings > Service accounts > Generate new private key, collapsed to a
  single line of text. Used only by the Netlify Functions (Admin SDK), never sent
  to the browser.
