/* Bean Boutique - Main Site Script */
(function() {
  'use strict';

  function select(selector, root = document) {
    return root.querySelector(selector);
  }
  function selectAll(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function initNavToggle() {
    const toggleBtn = select('[data-js="nav-toggle"]');
    const menu = select('[data-js="nav-menu"]');
    if (!toggleBtn || !menu) return;
    toggleBtn.addEventListener('click', () => {
      const isOpen = menu.getAttribute('data-open') === 'true';
      const next = String(!isOpen);
      menu.setAttribute('data-open', next);
      toggleBtn.setAttribute('aria-expanded', next);
    });
  }

  function initMicroModal() {
    if (!window.MicroModal) return;
    window.MicroModal.init({
      openTrigger: 'data-micromodal-trigger',
      disableScroll: true,
      awaitOpenAnimation: true,
      awaitCloseAnimation: true
    });

    const firstVisitKey = 'bb_first_visit_dismissed';
    const hasSeen = localStorage.getItem(firstVisitKey) === '1';
    if (!hasSeen) {
      try {
        window.MicroModal.show('newsletter-modal');
      } catch (e) {}
    }

    const modal = select('#newsletter-modal');
    if (!modal) return;

    const form = select('#newsletter-form', modal);
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = select('#newsletter-email', form);
      const email = emailInput?.value?.trim();
      if (email) {
        localStorage.setItem('bb_first_visit_dismissed', '1');
        const confirmation = select('#newsletter-confirmation', modal);
        if (confirmation) {
          confirmation.textContent = 'Thanks! Check your inbox for a 10% discount.';
          confirmation.setAttribute('role', 'status');
          confirmation.setAttribute('aria-live', 'polite');
        }
        setTimeout(() => { window.MicroModal.close('newsletter-modal'); }, 900);
      }
    });

    const closeBtns = selectAll('[data-micromodal-close]', modal);
    closeBtns.forEach(btn => btn.addEventListener('click', () => {
      localStorage.setItem('bb_first_visit_dismissed', '1');
    }));
  }

  function initCarousel() {
    const el = select('.glide');
    if (!el || !window.Glide) return;
    const glide = new window.Glide(el, {
      type: 'carousel',
      startAt: 0,
      autoplay: 4000,
      hoverpause: true,
      perView: 1,
      animationDuration: 700,
      animationTimingFunc: 'ease'
    });
    glide.mount();
  }

  function initAOS() {
    if (!window.AOS) return;
    window.AOS.init({
      once: true,
      duration: 600,
      easing: 'ease-out-cubic'
    });
  }

  function initSkipLink() {
    const link = select('.skip-link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      const target = select(link.getAttribute('href'));
      target?.setAttribute('tabindex', '-1');
      target?.focus({ preventScroll: false });
      setTimeout(() => target?.removeAttribute('tabindex'), 50);
    });
  }

  function initCartBridge() {
    document.addEventListener('bb:add-to-cart', (event) => {
      if (!window.BBCart) return;
      const detail = event.detail || {};
      if (!detail.id) return;
      window.BBCart.addItem({
        id: String(detail.id),
        name: String(detail.name || 'Item'),
        price: Number(detail.price || 0),
        quantity: Number(detail.quantity || 1),
        image: String(detail.image || '')
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    initMicroModal();
    initCarousel();
    initAOS();
    initSkipLink();
    initCartBridge();
  });
})();