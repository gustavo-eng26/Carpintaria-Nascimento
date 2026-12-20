// common.js - Scripts usados em todas as páginas

document.addEventListener('DOMContentLoaded', () => {
  initGlobalMobileMenu();
  initRevealOnScroll();
});

/* ---- Animações de entrada ao rolar a página (todas as páginas) ----
   Títulos, textos, imagens e cards abaixo da primeira tela aparecem suavemente
   ao rolar. É automático: não precisa marcar nada no HTML.
   Para uma página/trecho NÃO animar, coloque data-sem-animacao no elemento.
   Também aceita marcação manual: class="rv" (+ data-d="1..4" para atrasar). */
function initRevealOnScroll() {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const suporta = 'IntersectionObserver' in window;
  if (reduzir || !suporta) {
    document.querySelectorAll('.rv, .rv-img, .rule').forEach(el => el.classList.add('in'));
    return;
  }

  document.documentElement.classList.add('js');
  autoMarcarElementos();

  const items = document.querySelectorAll('.rv, .rv-img, .rule');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');
      observer.unobserve(el); // anima só uma vez
      if (!el.classList.contains('rule')) {
        // depois da animação, devolve o elemento ao estado normal (mantém hovers originais)
        setTimeout(() => {
          el.classList.remove('rv', 'rv-img', 'in');
          el.style.transitionDelay = '';
        }, 1300);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  items.forEach(el => observer.observe(el));
}

function autoMarcarElementos() {
  const EXCLUIR = 'nav, footer, .hero, #lightbox, #photo-section, #video-section, [data-sem-animacao]';
  const limite = window.innerHeight * 0.92; // o que já está visível ao abrir não anima
  const pode = (el) =>
    !el.closest(EXCLUIR) &&
    !el.closest('.rv, .rv-img') &&
    el.getBoundingClientRect().top > limite;

  // 1) blocos em grade (cards, colunas): aparecem em sequência
  document.querySelectorAll('section .grid > *, section > div.max-w-7xl').forEach(el => {
    if (!pode(el)) return;
    const posicao = Array.from(el.parentElement.children).indexOf(el);
    el.classList.add('rv');
    el.style.transitionDelay = ((posicao % 3) * 0.12) + 's';
  });

  // 2) títulos, textos, listas e imagens soltos
  document.querySelectorAll('section h1, section h2, section h3, section p, section ul, section img').forEach(el => {
    if (pode(el)) el.classList.add('rv');
  });
}

/* ---- Menu hambúrguer no celular ----
   O botão é criado aqui, então não precisa mexer no HTML das páginas. */
function initGlobalMobileMenu() {
  const nav = document.querySelector('nav');
  const menu = document.getElementById('main-nav');
  const brand = nav ? nav.querySelector(':scope > a') : null;
  if (!nav || !menu || !brand) return;

  // agrupa logo + botão na mesma linha
  const top = document.createElement('div');
  top.className = 'nav-top';
  nav.insertBefore(top, brand);
  top.appendChild(brand);

  const toggle = document.createElement('button');
  toggle.id = 'nav-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Abrir menu');
  toggle.setAttribute('aria-controls', 'main-nav');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML =
    '<svg class="ico-bars" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
    '<svg class="ico-x" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  top.appendChild(toggle);

  document.documentElement.classList.add('menu-js');

  const setOpen = (open) => {
    menu.classList.toggle('aberto', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('aberto')));

  // fecha ao clicar fora, ao escolher uma página ou apertar Esc
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('aberto') && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 768) setOpen(false); });
}