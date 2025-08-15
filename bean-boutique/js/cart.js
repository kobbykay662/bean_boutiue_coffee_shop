/* Bean Boutique - Cart API */
(function() {
  'use strict';

  const STORAGE_KEY = 'bb_cart_v1';

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { items: [] };
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return { items: [] };
      return { items: parsed.items.map(normalizeItem) };
    } catch (e) {
      return { items: [] };
    }
  }

  function normalizeItem(item) {
    return {
      id: String(item.id),
      name: String(item.name || 'Item'),
      price: Number(item.price || 0),
      quantity: Math.max(1, Number(item.quantity || 1)),
      image: String(item.image || '')
    };
  }

  function saveCart(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }));
    } catch (e) {}
  }

  function computeSummary(state) {
    const itemCount = state.items.reduce((sum, it) => sum + it.quantity, 0);
    const subtotal = state.items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    return { itemCount, subtotal };
  }

  let state = loadCart();

  function emitChange() {
    saveCart(state);
    const detail = { items: state.items.slice(), summary: computeSummary(state) };
    window.dispatchEvent(new CustomEvent('bb:cart:change', { detail }));
  }

  function addItem(payload) {
    const newItem = normalizeItem(payload);
    const existing = state.items.find(it => it.id === newItem.id);
    if (existing) {
      existing.quantity += newItem.quantity;
    } else {
      state.items.push(newItem);
    }
    emitChange();
  }

  function removeItem(id) {
    const next = state.items.filter(it => it.id !== String(id));
    state.items = next;
    emitChange();
  }

  function updateQuantity(id, qty) {
    const item = state.items.find(it => it.id === String(id));
    if (!item) return;
    const nextQty = Math.max(0, Math.floor(Number(qty) || 0));
    if (nextQty <= 0) {
      removeItem(id);
      return;
    }
    item.quantity = nextQty;
    emitChange();
  }

  function clear() {
    state.items = [];
    emitChange();
  }

  window.BBCart = {
    addItem,
    removeItem,
    updateQuantity,
    clear,
    getItems: () => state.items.slice(),
    getSummary: () => computeSummary(state)
  };
})();