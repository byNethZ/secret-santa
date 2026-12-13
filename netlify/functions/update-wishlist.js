const bcrypt = require('bcryptjs');
const { getDb } = require('./_firebase');
const { validateName, validatePin, validateItems, sanitizeItems } = require('./_validate');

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

  const { id, pin, name, items } = payload;

  if (typeof id !== 'string' || id.trim().length === 0) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Falta el identificador de la lista.' }) };
  }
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

  const authRef = db.collection('wishlist_auth').doc(id);
  const wishlistRef = db.collection('wishlists').doc(id);

  let authSnap;
  try {
    authSnap = await authRef.get();
  } catch (err) {
    console.error('Failed to read auth record:', err.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'No se pudo verificar el código de acceso.' }) };
  }

  if (!authSnap.exists) {
    return { statusCode: 404, body: JSON.stringify({ error: 'No existe una lista con ese identificador.' }) };
  }

  const { pinHash } = authSnap.data();
  const matches = typeof pinHash === 'string' && await bcrypt.compare(pin, pinHash);
  if (!matches) {
    return { statusCode: 403, body: JSON.stringify({ error: 'Código de acceso incorrecto.' }) };
  }

  try {
    await wishlistRef.update({
      name: name.trim(),
      nameLower: name.trim().toLowerCase(),
      items: sanitizeItems(items),
      updatedAt: new Date(),
    });
  } catch (err) {
    console.error('Failed to update wishlist:', err.message);
    return { statusCode: 500, body: JSON.stringify({ error: 'No se pudo actualizar la lista.' }) };
  }

  return { statusCode: 200, body: JSON.stringify({ success: true }) };
};
