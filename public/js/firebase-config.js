// Public Firebase Web App configuration. This is safe to commit: it is not a
// secret, it only tells the Firebase client SDK which project to talk to.
// Access control is enforced by firestore.rules and the Netlify Functions,
// not by keeping this object private.
//
// Get these values from: Firebase console > Project settings > General >
// "Your apps" > the web app (</> icon) > SDK setup and configuration.
export const firebaseConfig = {
  apiKey: 'REPLACE_WITH_YOUR_API_KEY',
  authDomain: 'REPLACE_WITH_YOUR_PROJECT.firebaseapp.com',
  projectId: 'REPLACE_WITH_YOUR_PROJECT_ID',
  storageBucket: 'REPLACE_WITH_YOUR_PROJECT.appspot.com',
  messagingSenderId: 'REPLACE_WITH_YOUR_SENDER_ID',
  appId: 'REPLACE_WITH_YOUR_APP_ID',
};
