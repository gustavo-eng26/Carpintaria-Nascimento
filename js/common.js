// common.js - Scripts usados em todas as páginas

document.addEventListener('DOMContentLoaded', () => {
  initGlobalMobileMenu();
  initRevealOnScroll();
});

/* ---- Animações de entrada ao rolar a página ----
   Qualquer elemento com class="rv", "rv-img" ou "rule" aparece suavemente
   quando entra na tela. Use data-d="1..4" para atrasar e criar sequência. */
function initRevealOnScroll() {
  const items = document.querySelectorAll('.rv, .rv-img, .rule');
  if (!items.length) return;

  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduzir || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target); // anima só uma vez
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  items.forEach(el => observer.observe(el));
}

/* ---- Menu mobile (mantido como estava) ---- */
function initGlobalMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('main-nav');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('hidden');
  });

  document.addEventListener('click', (event) => {
    if (!menu.classList.contains('hidden') && !menu.contains(event.target) && !toggle.contains(event.target)) {
      menu.classList.add('hidden');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 768) {
        menu.classList.add('hidden');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
}