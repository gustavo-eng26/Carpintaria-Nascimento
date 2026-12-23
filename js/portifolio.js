// portifolio.js - Galeria com filtros, "Ver mais" e lightbox
// Depende de js/portfolio-dados.js (lista PORTFOLIO_FOTOS)

document.addEventListener('DOMContentLoaded', () => {
    // ---------- Configurações fáceis de mudar ----------
    const POR_PAGINA = 12;                 // quantas fotos aparecem por vez
    const MOSTRAR_OUTROS_NO_TODOS = true;  // false = fotos "outros" só aparecem se você tiver um filtro para elas
    const CATEGORIAS = [
        { id: 'todos',      nome: 'Todos' },
        { id: 'telhados',   nome: 'Telhados coloniais' },
        { id: 'lazer',      nome: 'Pergolados e decks' },
        { id: 'estruturas', nome: 'Estruturas' },
        { id: 'detalhes',   nome: 'Detalhes e processo' },
        { id: 'outros',     nome: 'Outros' }
    ];
    const LEGENDAS = {
        telhados: 'Telhado colonial',
        lazer: 'Pergolado e deck',
        estruturas: 'Estrutura em madeira',
        detalhes: 'Detalhes e processo',
        outros: 'Obra Carpintaria Nascimento'
    };
    const ORDEM = ['telhados', 'estruturas', 'lazer', 'detalhes', 'outros']; // ordem no filtro "Todos"

    // ---------- Elementos ----------
    const galleryContainer = document.getElementById('gallery-container');
    const filtrosEl = document.getElementById('filtros');
    const verMaisBtn = document.getElementById('ver-mais');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('close-lightbox');
    const prevBtn = document.getElementById('prev-lightbox');
    const nextBtn = document.getElementById('next-lightbox');
    const tabPhotosBtn = document.getElementById('tab-photos-btn');
    const tabVideosBtn = document.getElementById('tab-videos-btn');
    const photoSection = document.getElementById('photo-section');
    const videoSection = document.getElementById('video-section');

    // ---------- Dados ----------
    const fotos = (typeof PORTFOLIO_FOTOS !== 'undefined' ? PORTFOLIO_FOTOS : []).map(f => ({
        n: f.n,
        cat: f.cat || 'outros',
        destaque: !!f.destaque,
        obra: f.obra || null,
        legenda: f.legenda || LEGENDAS[f.cat || 'outros'],
        alt: f.alt || LEGENDAS[f.cat || 'outros'],
        src: f.arquivo ? `../imagens/${f.arquivo}` : `../imagens/portifolio (${f.n}).jpeg`
    }));

    let lista = [];
    let mostrados = 0;
    let filtroAtual = 'todos';
    let currentIndex = 0;
    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealObserver = !movimentoReduzido && 'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const item = entry.target;
                item.classList.add('in');
                revealObserver.unobserve(item);
                setTimeout(() => {
                    item.classList.remove('rv', 'in');
                    item.style.transitionDelay = '';
                }, 1300);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
        : null;

    function montarLista(cat) {
        let base = cat === 'todos'
            ? fotos.filter(f => MOSTRAR_OUTROS_NO_TODOS || f.cat !== 'outros')
            : fotos.filter(f => f.cat === cat);
        // destaques primeiro; no "Todos", depois segue a ordem das categorias
        return base.slice().sort((a, b) => {
            if (a.obra !== b.obra) return a.obra ? 1 : -1;
            if (a.obra) return 0;
            if (a.destaque !== b.destaque) return a.destaque ? -1 : 1;
            if (cat === 'todos') return ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat);
            return 0;
        });
    }

    function contar(cat) {
        return cat === 'todos'
            ? fotos.filter(f => MOSTRAR_OUTROS_NO_TODOS || f.cat !== 'outros').length
            : fotos.filter(f => f.cat === cat).length;
    }

    // ---------- Filtros ----------
    function renderFiltros() {
        if (!filtrosEl) return;
        filtrosEl.innerHTML = '';
        CATEGORIAS.forEach(c => {
            const total = contar(c.id);
            if (c.id !== 'todos' && total === 0) return;
            const b = document.createElement('button');
            b.type = 'button';
            const ativo = c.id === filtroAtual;
            b.className = 'px-5 py-2 rounded-full border text-xs md:text-sm font-semibold uppercase tracking-widest transition ' +
                (ativo ? 'bg-amber-700 border-amber-500 text-white'
                       : 'border-stone-700 text-stone-300 hover:border-amber-500 hover:text-white');
            b.textContent = `${c.nome} (${total})`;
            b.addEventListener('click', () => aplicarFiltro(c.id));
            filtrosEl.appendChild(b);
        });
    }

    function aplicarFiltro(cat) {
        filtroAtual = cat;
        lista = montarLista(cat);
        mostrados = 0;
        if (revealObserver) revealObserver.disconnect();
        galleryContainer.innerHTML = '';
        renderFiltros();
        mostrarMais();
    }

    // ---------- Galeria (mural sem corte) ----------
    function mostrarMais() {
        const fim = Math.min(mostrados + POR_PAGINA, lista.length);
        for (let i = mostrados; i < fim; i++) galleryContainer.appendChild(criarItem(lista[i], i));
        mostrados = fim;
        const restantes = lista.length - mostrados;
        if (verMaisBtn) {
            verMaisBtn.classList.toggle('hidden', restantes <= 0);
            verMaisBtn.textContent = `Ver mais obras (${restantes})`;
        }
    }

    function criarItem(foto, index) {
        const item = document.createElement('div');
        item.className = 'gallery-item break-inside-avoid mb-4 relative cursor-pointer group';
        item.setAttribute('aria-label', `${foto.alt}. Abrir imagem ampliada.`);
        item.innerHTML = `
            <img src="${foto.src}" alt="${foto.alt}" class="w-full block min-h-[160px] bg-stone-800" loading="lazy">
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <p class="text-white font-bold uppercase text-xs tracking-widest">${foto.obra ? `Obra ${foto.obra} · ` : ''}${foto.legenda}</p>
            </div>`;
        if (revealObserver && item.getBoundingClientRect().top > window.innerHeight * 0.92) {
            item.classList.add('rv');
            item.style.transitionDelay = `${(index % 3) * 0.12}s`;
            revealObserver.observe(item);
        }
        item.addEventListener('click', () => openLightbox(index));
        return item;
    }

    // ---------- Lightbox (navega dentro do filtro atual) ----------
    function openLightbox(index) {
        currentIndex = index;
        const foto = lista[index];
        lightboxImg.src = foto.src;
        lightboxImg.alt = foto.alt;
        lightboxCaption.textContent = `${foto.obra ? `Obra ${foto.obra} · ` : ''}${foto.legenda} · ${index + 1} de ${lista.length}`;
        lightbox.classList.remove('hidden');
        lightbox.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    }
    function closeLightboxModal() {
        lightbox.classList.add('hidden');
        lightbox.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
        lightboxImg.src = '';
    }
    function showNextImage() { openLightbox((currentIndex + 1) % lista.length); }
    function showPreviousImage() { openLightbox((currentIndex - 1 + lista.length) % lista.length); }

    // ---------- Vídeos ----------
    function renderVideoGrid() {
        const videoGrid = document.getElementById('video-grid');
        if (!videoGrid) return;
        const videoFiles = [
            ...['video (1).mp4', 'video (2).mp4', 'video (3).mp4', 'video (4).mp4', 'video (5).mp4', 'video (6).mp4', 'video7.mp4']
                .map((fileName, index) => ({
                    fileName,
                    title: `Processo em Vídeo ${index + 1}`,
                    description: 'Acompanhe detalhes de acabamento e montagem da madeira.'
                })),
            {
                fileName: 'obra-rosilene.mp4',
                title: 'Obra Rosilene',
                description: 'Registro em vídeo da obra Rosilene.'
            }
        ];
        videoGrid.innerHTML = '';
        videoFiles.forEach(({ fileName, title, description }) => {
            const videoCard = document.createElement('div');
            videoCard.className = 'bg-[var(--bg-gallery-card)] p-4 border border-stone-800 rounded-sm';
            videoCard.innerHTML = `
                <video controls preload="metadata" class="w-full rounded-lg mb-4 bg-black">
                    <source src="../VIDEO/${fileName}" type="video/mp4">
                    Seu navegador não suporta vídeo HTML5.
                </video>
                <h4 class="text-white font-bold uppercase text-sm tracking-widest">${title}</h4>
                <p class="text-stone-400 text-xs mt-2">${description}</p>`;
            videoGrid.appendChild(videoCard);
        });
    }

    // ---------- Abas (Fotos / Vídeos) ----------
    function setupTabs() {
        if (!tabPhotosBtn || !tabVideosBtn) return;
        tabPhotosBtn.addEventListener('click', () => {
            photoSection.classList.remove('hidden');
            videoSection.classList.add('hidden');
            document.querySelectorAll('video').forEach(v => v.pause());
            tabPhotosBtn.classList.add('text-amber-500', 'border-amber-500');
            tabPhotosBtn.classList.remove('text-stone-500');
            tabVideosBtn.classList.remove('text-amber-500', 'border-amber-500');
            tabVideosBtn.classList.add('text-stone-500');
        });
        tabVideosBtn.addEventListener('click', () => {
            videoSection.classList.remove('hidden');
            photoSection.classList.add('hidden');
            tabVideosBtn.classList.add('text-amber-500', 'border-amber-500');
            tabVideosBtn.classList.remove('text-stone-500');
            tabPhotosBtn.classList.remove('text-amber-500', 'border-amber-500');
            tabPhotosBtn.classList.add('text-stone-500');
        });
    }

    // ---------- Início ----------
    if (galleryContainer) {
        galleryContainer.className = 'columns-1 sm:columns-2 lg:columns-3 gap-4';
        if (!fotos.length) {
            galleryContainer.innerHTML = '<p class="text-stone-400 text-center">Lista de fotos não encontrada (js/portfolio-dados.js).</p>';
        } else {
            aplicarFiltro('todos');
        }
    }
    renderVideoGrid();
    setupTabs();

    if (verMaisBtn) verMaisBtn.addEventListener('click', mostrarMais);
    closeBtn.addEventListener('click', closeLightboxModal);
    prevBtn.addEventListener('click', showPreviousImage);
    nextBtn.addEventListener('click', showNextImage);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightboxModal(); });

    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('flex')) {
            if (e.key === 'Escape') closeLightboxModal();
            else if (e.key === 'ArrowRight') showNextImage();
            else if (e.key === 'ArrowLeft') showPreviousImage();
        }
    });

    // Deslizar o dedo no celular troca de foto
    let toqueX = null;
    lightbox.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
        if (toqueX === null) return;
        const dx = e.changedTouches[0].clientX - toqueX;
        if (Math.abs(dx) > 50) (dx < 0 ? showNextImage : showPreviousImage)();
        toqueX = null;
    });

    // Pausa os outros vídeos ao dar play em um
    document.addEventListener('play', (e) => {
        if (e.target.tagName === 'VIDEO') {
            document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); });
        }
    }, true);
});