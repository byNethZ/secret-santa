import { collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db } from './firebase-init.js';
import { addItemRow, collectItems, wireRemoveButtons } from './items-form.js';

const searchStep = document.getElementById('search-step');
const matchesStep = document.getElementById('matches-step');
const editStep = document.getElementById('edit-step');

const searchForm = document.getElementById('search-form');
const searchFeedback = document.getElementById('search-feedback');
const matchesList = document.getElementById('matches');

const editForm = document.getElementById('edit-form');
const itemsContainer = document.getElementById('items');
const addItemButton = document.getElementById('add-item');
const editFeedback = document.getElementById('edit-feedback');

wireRemoveButtons(itemsContainer);
addItemButton.addEventListener('click', () => addItemRow(itemsContainer));

let selectedId = null;

function showSearchFeedback(message, type) {
  searchFeedback.innerHTML = `<div class="feedback ${type}">${message}</div>`;
}

function showEditFeedback(message, type) {
  editFeedback.innerHTML = `<div class="feedback ${type}">${message}</div>`;
}

function openEditStep(id, wishlist) {
  selectedId = id;
  editForm.name.value = wishlist.name;
  itemsContainer.innerHTML = '';
  const items = Array.isArray(wishlist.items) && wishlist.items.length ? wishlist.items : [{}];
  items.forEach((item) => addItemRow(itemsContainer, item));

  matchesStep.hidden = true;
  editStep.hidden = false;
}

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  searchFeedback.innerHTML = '';
  matchesStep.hidden = true;
  editStep.hidden = true;

  const name = searchForm.name.value.trim();
  if (!name) return;

  try {
    const q = query(collection(db, 'wishlists'), where('nameLower', '==', name.toLowerCase()));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      showSearchFeedback('No encontramos una lista con ese nombre. ¿Quieres <a href="/create.html">crear una</a>?', 'error');
      return;
    }

    if (snapshot.size === 1) {
      const doc = snapshot.docs[0];
      openEditStep(doc.id, doc.data());
      return;
    }

    matchesList.innerHTML = '';
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      const itemCount = Array.isArray(data.items) ? data.items.length : 0;
      button.textContent = `${data.name} (${itemCount} deseo${itemCount === 1 ? '' : 's'})`;
      button.addEventListener('click', () => openEditStep(doc.id, data));
      li.appendChild(button);
      matchesList.appendChild(li);
    });
    matchesStep.hidden = false;
  } catch (err) {
    console.error('Error searching wishlist:', err);
    showSearchFeedback('No se pudo buscar tu lista. Intenta de nuevo.', 'error');
  }
});

editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  editFeedback.innerHTML = '';

  if (!selectedId) return;

  const name = editForm.name.value.trim();
  const pin = editForm.pin.value.trim();
  const items = collectItems(itemsContainer);

  if (!name) {
    showEditFeedback('Escribe tu nombre.', 'error');
    return;
  }
  if (!/^[0-9]{4,10}$/.test(pin)) {
    showEditFeedback('El código de acceso debe tener entre 4 y 10 dígitos.', 'error');
    return;
  }
  if (items.length === 0) {
    showEditFeedback('Agrega al menos un deseo.', 'error');
    return;
  }

  const submitButton = editForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/api/update-wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selectedId, name, pin, items }),
    });
    const data = await response.json();

    if (!response.ok) {
      showEditFeedback(data.error || 'No se pudo actualizar la lista.', 'error');
      return;
    }

    showEditFeedback('¡Lista actualizada!', 'success');
  } catch (err) {
    console.error('Error updating wishlist:', err);
    showEditFeedback('No se pudo conectar con el servidor. Intenta de nuevo.', 'error');
  } finally {
    submitButton.disabled = false;
  }
});
