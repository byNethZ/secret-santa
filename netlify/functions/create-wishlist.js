const bcrypt = require('bcryptjs');
const { getDb } = require('./_firebase');
const { validateName, validatePin, validateItems, sanitizeItems } = require('./_validate');

const PIN_SALT_ROUNDS = 10;

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Método no permitido.' }) };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'JSON inválido.' }) };
  }

  const { name, pin, items } = payload;
  const error = validateName(name) || validatePin(pin) || validateItems(items);
  if (error) {
    return { statusCode: 400, body: JSON.stringify({ error }) };
  }

  let db;
  try {
    db = getDb();
  } catch (err) {
    console.error('Firebase Admin init failed:', err.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'Error de configuración del servidor.' }) };
  }

  const docRef = db.collection('wishlists').doc();
  const pinHash = await bcrypt.hash(pin, PIN_SALT_ROUNDS);
  const now = new Date();

  try {
    await db.runTransaction(async (tx) => {
      tx.set(docRef, {
        name: name.trim(),
        nameLower: name.trim().toLowerCase(),
        items: sanitizeItems(items),
        createdAt: now,
        updatedAt: now,
      });
      tx.set(db.collection('wishlist_auth').doc(docRef.id), { pinHash });
    });
  } catch (err) {
    console.error('Failed to create wishlist:', err.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'No se pudo guardar la lista.' }) };
  }

  return {
    statusCode: 201,
    body: JSON.stringify({ id: docRef.id }),
  };
};
