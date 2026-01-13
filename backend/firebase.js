// ⚠️ IMPORTANT : CE FICHIER EST POUR LE BACKEND (NODE.JS) UNIQUEMENT ⚠️
// NE PAS coller le code de configuration du Frontend (apiKey, authDomain, import ...) ici.
// Le Backend utilise "firebase-admin" pour avoir les droits d'écriture dans la base de données.

const admin = require('firebase-admin');
const serviceAccount = require('./stepcalorieapp-firebase-adminsdk-fbsvc-da4b6f058e.json');

// Initialisation du SDK Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

module.exports = { db, auth, admin };
