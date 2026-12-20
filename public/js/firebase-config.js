/**
 * Public Firebase Web App configuration for Math Quest (project: math-quest-f1fd9).
 * Firebase Web SDK config values are public client identifiers by design;
 * access control is enforced by Firebase Authentication and firestore.rules.
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCRme3nWo50Klx19QxJGOzY6zJ0GLLY5FA',
  authDomain: 'math-quest-f1fd9.firebaseapp.com',
  projectId: 'math-quest-f1fd9',
  storageBucket: 'math-quest-f1fd9.firebasestorage.app',
  messagingSenderId: '941628925427',
  appId: '1:941628925427:web:4a753ebcc5480b7c13de86',
};

export function isFirebaseConfigured(config = FIREBASE_CONFIG) {
  return Boolean(
    config &&
      typeof config.apiKey === 'string' &&
      config.apiKey.trim().length > 0 &&
      typeof config.projectId === 'string' &&
      config.projectId.trim().length > 0 &&
      typeof config.appId === 'string' &&
      config.appId.trim().length > 0
  );
}
