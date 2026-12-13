import { addItemRow, collectItems, wireRemoveButtons } from './items-form.js';

const form = document.getElementById('create-form');
const itemsContainer = document.getElementById('items');
const addItemButton = document.getElementById('add-item');
const feedback = document.getElementById('feedback');

addItemRow(itemsContainer);
wireRemoveButtons(itemsContainer);

addItemButton.addEventListener('click', () => addItemRow(itemsContainer));

function showFeedback(message, type) {
  feedback.innerHTML = `<div class="feedback ${type}">${message}</div>`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  feedback.innerHTML = '';

  const name = form.name.value.trim();
  const pin = form.pin.value.trim();
  const items = collectItems(itemsContainer);

  if (!name) {
    showFeedback('Escribe tu nombre.', 'error');
    return;
  }
  if (!/^[0-9]{4,10}$/.test(pin)) {
    showFeedback('El código de acceso debe tener entre 4 y 10 dígitos.', 'error');
    return;
  }
  if (items.length === 0) {
    showFeedback('Agrega al menos un deseo.', 'error');
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const response = await fetch('/api/create-wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, pin, items }),
    });
    const data = await response.json();

    if (!response.ok) {
      showFeedback(data.error || 'No se pudo guardar la lista.', 'error');
      return;
    }

    showFeedback('¡Lista guardada! Recuerda tu código de acceso para editarla más adelante.', 'success');
    form.reset();
    itemsContainer.innerHTML = '';
    addItemRow(itemsContainer);
  } catch (err) {
    console.error('Error creating wishlist:', err);
    showFeedback('No se pudo conectar con el servidor. Intenta de nuevo.', 'error');
  } finally {
    submitButton.disabled = false;
  }
});
