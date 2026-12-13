const NAME_MAX = 80;
const PIN_MIN = 4;
const PIN_MAX = 10;
const ITEMS_MAX = 50;
const TITLE_MAX = 200;
const NOTE_MAX = 500;

function isNonEmptyString(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function validateName(name) {
  if (!isNonEmptyString(name, NAME_MAX)) {
    return `El nombre es obligatorio (máximo ${NAME_MAX} caracteres).`;
  }
  return null;
}

function validatePin(pin) {
  if (typeof pin !== 'string' || !/^[0-9]{4,10}$/.test(pin)) {
    return `El código de acceso debe tener entre ${PIN_MIN} y ${PIN_MAX} dígitos.`;
  }
  return null;
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 'La lista debe tener al menos un deseo.';
  }
  if (items.length > ITEMS_MAX) {
    return `La lista no puede tener más de ${ITEMS_MAX} deseos.`;
  }
  for (const item of items) {
    if (!item || !isNonEmptyString(item.title, TITLE_MAX)) {
      return `Cada deseo necesita un título (máximo ${TITLE_MAX} caracteres).`;
    }
    if (item.link !== undefined && item.link !== '' && !isValidHttpUrl(item.link)) {
      return 'El enlace de un deseo debe ser una URL http(s) válida.';
    }
    if (item.note !== undefined && item.note !== '' &&
        (typeof item.note !== 'string' || item.note.length > NOTE_MAX)) {
      return `La nota de un deseo no puede superar ${NOTE_MAX} caracteres.`;
    }
  }
  return null;
}

function sanitizeItems(items) {
  return items.map((item) => ({
    title: item.title.trim(),
    link: typeof item.link === 'string' ? item.link.trim() : '',
    note: typeof item.note === 'string' ? item.note.trim() : '',
  }));
}

module.exports = { validateName, validatePin, validateItems, sanitizeItems };
