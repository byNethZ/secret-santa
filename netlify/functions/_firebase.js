const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

// Lazily initializes the Firebase Admin SDK once per function instance and
// returns a Firestore handle. The Admin SDK bypasses Firestore Security
// Rules, which is why only these server-side functions may write data.
function getDb() {
  if (getApps().length === 0) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) {
      throw new Error('Missing FIREBASE_SERVICE_ACCOUNT environment variable.');
    }
    let serviceAccount;
    try {
      serviceAccount = JSON.parse(raw);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON.');
    }
    initializeApp({ credential: cert(serviceAccount) });
  }
  return getFirestore();
}

module.exports = { getDb };
