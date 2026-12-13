import { collection, getDocs, orderBy, query } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db } from './firebase-init.js';

const container = document.getElementById('wishlists');

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  // The textContent -> innerHTML round-trip only escapes &, <, > for
  // text-node context; it does not escape quotes. This function is also
  // used to interpolate values into HTML attributes (e.g. href="..."), so
  // quotes must be escaped too, or an attacker-supplied link containing a
  // double quote could break out of the attribute and inject markup/events.
  return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderItem(item) {
  const link = item.link
    ? ` <a class="item-link" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">🔗 enlace</a>`
    : '';
  const note = item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : '';
  return `<li><span class="item-title">${escapeHtml(item.title)}</span>${link}${note}</li>`;
}

function renderWishlist(wishlist) {
  const items = Array.isArray(wishlist.items) ? wishlist.items : [];
  const itemsHtml = items.length
    ? `<ul class="wishlist-items">${items.map(renderItem).join('')}</ul>`
    : '<p class="empty">Todavía no hay deseos en esta lista.</p>';

  return `
    <details class="card wishlist-card">
      <summary>${escapeHtml(wishlist.name)}</summary>
      ${itemsHtml}
    </details>
  `;
}

async function loadWishlists() {
  try {
    const q = query(collection(db, 'wishlists'), orderBy('nameLower'));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      container.innerHTML = '<p class="empty">Todavía nadie ha creado su lista. ¡Sé la primera persona!</p>';
      return;
    }

    container.innerHTML = snapshot.docs.map((doc) => renderWishlist(doc.data())).join('');
  } catch (err) {
    console.error('Error loading wishlists:', err);
    container.innerHTML = '<p class="error">No se pudieron cargar las listas. Intenta recargar la página.</p>';
  }
}

loadWishlists();
