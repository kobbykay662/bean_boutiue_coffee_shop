/* Bean Boutique - Coffee Search */
(function() {
  'use strict';

  const resultsContainer = document.getElementById('coffee-results');
  const searchInput = document.getElementById('coffee-search');
  const countEl = document.getElementById('results-count');

  if (!resultsContainer || !searchInput || !Array.isArray(window.BBCoffeeData)) return;

  const fuse = new window.Fuse(window.BBCoffeeData, {
    includeMatches: true,
    threshold: 0.35,
    keys: [
      { name: 'name', weight: 0.5 },
      { name: 'origin', weight: 0.2 },
      { name: 'tastingNotes', weight: 0.2 },
      { name: 'roastLevel', weight: 0.1 },
      { name: 'process', weight: 0.1 },
      { name: 'brewMethods', weight: 0.1 }
    ]
  });

  function asCurrency(value) {
    return `$${value.toFixed(2)}`;
  }

  function renderList(items) {
    resultsContainer.innerHTML = '';
    const fragment = document.createDocumentFragment();

    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card';
      card.setAttribute('aria-labelledby', `title-${item.id}`);
      card.innerHTML = `
        <img class="card__media" src="${item.image}" alt="${item.name} coffee" loading="lazy" />
        <div class="card__body">
          <h3 id="title-${item.id}" class="card__title">${item.name}</h3>
          <p class="card__meta"><span class="badge">${item.roastLevel}</span> • ${item.origin} • ${item.process}</p>
          <p class="form__hint">Tasting: ${item.tastingNotes.join(', ')}<br>Best for: ${item.brewMethods.join(', ')}</p>
        </div>
        <div class="card__footer">
          <span class="price" aria-label="Price">${asCurrency(item.price)}</span>
          <button class="btn btn--primary js-add" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">Add to cart</button>
        </div>
      `;
      fragment.appendChild(card);
    });

    resultsContainer.appendChild(fragment);

    // Add-to-cart wiring
    resultsContainer.querySelectorAll('.js-add').forEach(btn => {
      btn.addEventListener('click', () => {
        const detail = {
          id: btn.getAttribute('data-id'),
          name: btn.getAttribute('data-name'),
          price: Number(btn.getAttribute('data-price')),
          image: btn.getAttribute('data-image'),
          quantity: 1
        };
        document.dispatchEvent(new CustomEvent('bb:add-to-cart', { detail }));
      });
    });
  }

  function highlight(term) {
    if (!term) return;
    const instance = new window.Mark(resultsContainer);
    instance.unmark({ done: () => instance.mark(term) });
  }

  function updateCount(n) {
    if (countEl) countEl.textContent = String(n);
  }

  function search(term) {
    const query = term.trim();
    if (!query) {
      renderList(window.BBCoffeeData);
      updateCount(window.BBCoffeeData.length);
      return;
    }
    const results = fuse.search(query).map(r => r.item);
    renderList(results);
    highlight(query);
    updateCount(results.length);
  }

  // Initial render
  renderList(window.BBCoffeeData);
  updateCount(window.BBCoffeeData.length);

  // Input handler (debounced)
  let t;
  searchInput.addEventListener('input', () => {
    window.clearTimeout(t);
    const value = searchInput.value || '';
    t = window.setTimeout(() => search(value), 120);
  });
})();