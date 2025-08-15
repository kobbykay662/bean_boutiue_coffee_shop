/* Bean Boutique - Cart Page */
(function() {
  'use strict';

  const container = document.getElementById('cart-contents');
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');
  const emptyEl = document.getElementById('cart-empty');

  if (!container || !window.BBCart) return;

  function asCurrency(value) {
    return `$${value.toFixed(2)}`;
  }

  function render() {
    const items = window.BBCart.getItems();
    const summary = window.BBCart.getSummary();

    container.innerHTML = '';

    if (items.length === 0) {
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      const table = document.createElement('table');
      table.className = 'table';
      table.innerHTML = `
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Subtotal</th>
            <th scope="col"><span class="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody></tbody>
      `;
      const tbody = table.querySelector('tbody');

      items.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div class="cluster">
              ${item.image ? `<img src="${item.image}" alt="${item.name}" class="thumb" />` : ''}
              <span>${item.name}</span>
            </div>
          </td>
          <td>${asCurrency(item.price)}</td>
          <td>
            <label class="visually-hidden" for="qty-${item.id}">Quantity for ${item.name}</label>
            <input id="qty-${item.id}" class="form__input qty-input" type="number" min="0" step="1" value="${item.quantity}" data-id="${item.id}" />
          </td>
          <td>${asCurrency(item.price * item.quantity)}</td>
          <td><button class="btn btn--outline js-remove" data-id="${item.id}">Remove</button></td>
        `;
        tbody.appendChild(tr);
      });
      container.appendChild(table);

      // Wire events
      container.querySelectorAll('.qty-input').forEach(input => {
        input.addEventListener('change', () => {
          const id = input.getAttribute('data-id');
          const qty = Number(input.value);
          window.BBCart.updateQuantity(id, qty);
        });
      });
      container.querySelectorAll('.js-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          window.BBCart.removeItem(id);
        });
      });
    }

    if (totalEl) totalEl.textContent = asCurrency(summary.subtotal);
    if (countEl) countEl.textContent = String(summary.itemCount);
  }

  // Initial render
  render();

  // Sync on changes
  window.addEventListener('bb:cart:change', render);
})();