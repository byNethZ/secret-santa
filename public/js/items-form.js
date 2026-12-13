// Shared logic for the dynamic "wishlist item" rows used by both the create
// and edit pages, so adding/removing/collecting rows stays in one place.

const template = document.getElementById('item-template');

export function addItemRow(container, values = {}) {
  const fragment = template.content.cloneNode(true);
  const row = fragment.querySelector('.item-row');
  row.querySelector('.item-title').value = values.title ?? '';
  row.querySelector('.item-link').value = values.link ?? '';
  row.querySelector('.item-note').value = values.note ?? '';
  container.appendChild(fragment);
}

export function wireRemoveButtons(container) {
  container.addEventListener('click', (event) => {
    const button = event.target.closest('.remove-item');
    if (!button) return;
    const rows = container.querySelectorAll('.item-row');
    if (rows.length <= 1) return; // keep at least one row
    button.closest('.item-row').remove();
  });
}

export function collectItems(container) {
  return Array.from(container.querySelectorAll('.item-row')).map((row) => ({
    title: row.querySelector('.item-title').value.trim(),
    link: row.querySelector('.item-link').value.trim(),
    note: row.querySelector('.item-note').value.trim(),
  })).filter((item) => item.title.length > 0);
}
