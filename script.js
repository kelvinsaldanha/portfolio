'use strict';

/* =============================================
   CONFIGURAÇÃO DO SITE
   ============================================= */
const SITE_CONFIG = Object.freeze({
    name: "Kelvin Saldanha Mateus",
    github: "https://github.com/kelvinsaldanha",
    linkedin: "https://www.linkedin.com/in/kelvin-saldanha-mateus/",
    email: "kelvinsaldanhaa@gmail.com",
    currentYear: new Date().getFullYear()
});

/* =============================================
   FUNÇÕES UTILITÁRIAS
   ============================================= */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

function safeGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (err) {
        return null;
    }
}

function safeSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (err) {
        /* modo privado / storage indisponível */
    }
}

/* =============================================
   FEATURE DETECTION
   ============================================= */
const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canHover =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* =============================================
   MENU MOBILE
   ============================================= */
const navToggle = $('#nav-toggle');
const navMenu = $('#nav-menu');
const nav = $('.nav');
const navOverlay = $('#nav-overlay');

if (navToggle && navMenu && nav) {
    let bodyOverflow = '';
    const mobileViewport = window.matchMedia('(max-width: 960px)');

    const toggleMenu = (force) => {
        const isOpen = force !== undefined
            ? force
            : !navMenu.classList.contains('active');

        if (isOpen) {
            bodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = bodyOverflow;
        }

        navMenu.classList.toggle('active', isOpen);
        nav.classList.toggle('active', isOpen);

        if (navOverlay) {
            navOverlay.classList.toggle('active', isOpen);
        }

        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute(
            'aria-label',
            isOpen ? 'Fechar menu' : 'Abrir menu'
        );
    };

    navToggle.addEventListener('click', () => toggleMenu());

    mobileViewport.addEventListener('change', (event) => {
        if (!event.matches && navMenu.classList.contains('active')) {
            toggleMenu(false);
        }
    });
    window.addEventListener('pageshow', () => {
        if (navMenu.classList.contains('active')) toggleMenu(false);
    });

    $$('.nav__link', navMenu).forEach((link) => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu(false);
                navToggle.focus();
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            toggleMenu(false);
            navToggle.focus();
        }
    });

    if (navOverlay) {
        navOverlay.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu(false);
            }
        });
    }
}

/* =============================================
   DARK MODE
   ============================================= */
const darkmodeToggle = $('#darkmode-toggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function getTheme() {
    const saved = safeGet('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return prefersDark.matches ? 'dark' : 'light';
}

function updateDarkModeIcon(theme) {
    if (!darkmodeToggle) return;

    darkmodeToggle.setAttribute(
        'aria-pressed',
        String(theme === 'dark')
    );

    darkmodeToggle.setAttribute(
        'aria-label',
        theme === 'dark'
            ? 'Mudar para modo claro'
            : 'Mudar para modo escuro'
    );

    darkmodeToggle.innerHTML = theme === 'dark'
        ? '<span aria-hidden="true">☀️</span>'
        : '<span aria-hidden="true">🌙</span>';
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    updateDarkModeIcon(theme);
}

applyTheme(getTheme());

prefersDark.addEventListener('change', (e) => {
    if (!safeGet('theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
    }
});

if (darkmodeToggle) {
    darkmodeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        safeSet('theme', next);
        applyTheme(next);
    });
}

/* =============================================
   SMOOTH SCROLL (âncoras internas)
   ============================================= */
$$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');

        if (targetId === '#' || this.classList.contains('skip-link')) return;

        const target = document.getElementById(targetId.slice(1));
        if (!target) return;

        e.preventDefault();

        target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
        });
    });
});

/* =============================================
   ANIMAÇÕES COM INTERSECTION OBSERVER + STAGGER
   ============================================= */
const animatedElements = $$(
    '.projeto-card, ' +
    '.area-card, ' +
    '.post-card, ' +
    '.timeline__item, ' +
    '.formacao-card, ' +
    '.contato-canal, ' +
    '.conquista-card, ' +
    '.certificado-card'
);

if (prefersReducedMotion) {
    animatedElements.forEach((el) => el.classList.add('visible'));
} else if ('IntersectionObserver' in window) {
    const staggerSelectors = [
        '.projeto-card',
        '.post-card',
        '.area-card',
        '.certificado-card'
    ];

    let staggerIndex = 0;
    const staggerIndexMap = new WeakMap();

    animatedElements.forEach((el) => {
        el.classList.add('fade-in');

        if (staggerSelectors.some((s) => el.matches(s))) {
            staggerIndexMap.set(el, staggerIndex++);
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            if (staggerIndexMap.has(entry.target)) {
                entry.target.style.transitionDelay =
                    ((staggerIndexMap.get(entry.target) % 6) * 0.05) + 's';
            }

            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach((el) => observer.observe(el));
}

/* =============================================
   TRATAMENTO DE ERROS DE IMAGEM
   ============================================= */
function handleImageError(img) {
    if (img.classList.contains('post-media__image')) {
        const frame = img.closest('.post-media');
        if (frame) {
            frame.classList.add('is-unavailable');
            frame.style.setProperty('--media-image', 'none');
        }
        img.hidden = true;
        return;
    }
    if (img.hasAttribute('data-image-frame-fallback')) {
        img.closest('.mp-image-frame')?.classList.add('is-empty');
        return;
    }
    if (img.hasAttribute('data-hide-on-media-error')) {
        img.parentElement.hidden = true;
        return;
    }
    if (img.hasAttribute('data-team-photo')) {
        img.hidden = true;
        return;
    }
    const parent = img.parentElement;
    if (!parent) return;

    const wrappers = [
        'hero__image-wrapper',
        'projeto-card__image-wrapper',
        'post-card__image-wrapper',
        'conquista-card__imagem',
        'certificado-card__imagem',
        'figura-card__imagem'
    ];

    if (!wrappers.some((className) => parent.classList.contains(className))) {
        return;
    }

    img.remove();
    parent.classList.add('img-error');
    parent.setAttribute('aria-label', 'Imagem indisponível');
}

$$('img').forEach((img) => {
    if (!img.hasAttribute('src') && !img.hasAttribute('srcset')) return;
    if (img.complete && !img.naturalWidth) handleImageError(img);
    else img.addEventListener('error', () => handleImageError(img), { once: true });
});

/* =============================================
   ANO AUTOMÁTICO NO FOOTER
   ============================================= */
const anoElement = $('#ano-atual');
if (anoElement) {
    anoElement.textContent = SITE_CONFIG.currentYear;
}

/* =============================================
   BOTÃO VOLTAR AO TOPO
   ============================================= */
const backToTopBtn = $('#back-to-top');

if (backToTopBtn) {
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            backToTopBtn.classList.toggle('visible', window.scrollY > 300);
            ticking = false;
        });
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    });
}

/* =============================================
   LIGHTBOX
   ============================================= */
(function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const imagem = document.getElementById('lightbox-imagem');
    const legenda = document.getElementById('lightbox-legenda');
    const contador = document.getElementById('lightbox-contador');
    const fechar = document.getElementById('lightbox-fechar');
    const anterior = document.getElementById('lightbox-anterior');
    const proximo = document.getElementById('lightbox-proximo');

    if (!imagem || !legenda || !contador || !fechar) return;

    let itens = [];
    let indiceAtual = 0;
    let elementoAnterior = null;
    let lightboxBodyOverflow = '';
    let background = [];
    const scrollArea = document.getElementById('lightbox-image-scroll');
    const actions = document.getElementById('lightbox-actions');
    const download = document.getElementById('lightbox-download');

    function mostrarImagem(index) {
        if (!itens.length) return;

        if (index < 0) index = itens.length - 1;
        if (index >= itens.length) index = 0;

        indiceAtual = index;
        const item = itens[indiceAtual];

        imagem.src = item.src;
        imagem.alt = item.alt || '';
        legenda.textContent = item.legenda || item.alt || 'Imagem';
        const certificate = Boolean(item.download);
        lightbox.classList.toggle('lightbox--certificado', certificate);
        actions.hidden = !certificate;
        if (certificate) download.href = item.download;
        else download.removeAttribute('href');
        contador.hidden = itens.length < 2;
        if (anterior) anterior.hidden = itens.length < 2;
        if (proximo) proximo.hidden = itens.length < 2;
        scrollArea.scrollTo(0, 0);
        contador.textContent = `${indiceAtual + 1} / ${itens.length}`;

    }

    function abrirLightbox(index, trigger) {
        if (!itens.length) return;
        mostrarImagem(index);
        if (lightbox.classList.contains('lightbox--ativo')) return;

        elementoAnterior = trigger || document.activeElement;
        lightboxBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        background = Array.from(document.body.children)
            .filter((element) => element !== lightbox && !element.inert && !['SCRIPT', 'STYLE'].includes(element.tagName));
        background.forEach((element) => { element.inert = true; });
        lightbox.hidden = false;
        lightbox.classList.add('lightbox--ativo');
        fechar.focus();
    }

    function fecharLightbox() {
        lightbox.classList.remove('lightbox--ativo');
        lightbox.hidden = true;
        background.forEach((element) => { element.inert = false; });
        background = [];
        document.body.style.overflow = lightboxBodyOverflow;

        if (elementoAnterior && typeof elementoAnterior.focus === 'function') {
            elementoAnterior.focus();
        }
        elementoAnterior = null;
    }

    function navegar(delta) {
        mostrarImagem(indiceAtual + delta);
    }

    function configurarListaPadrao() {
        const imagens = document.querySelectorAll(
            '.post-card__image, .figura-card img, img[data-zoom-image]'
        );

        itens = Array.from(imagens)
            .filter((img) => !img.closest('.carrossel-container') && img.getAttribute('src') && !(img.complete && !img.naturalWidth))
            .map((img) => ({
                src: img.dataset.fullSrc || img.src,
                alt: img.alt || '',
                legenda:
                    img.getAttribute('data-legenda') ||
                    img.closest('figure')?.querySelector('figcaption')?.textContent.trim() ||
                    img.alt ||
                    ''
            }));
    }

    fechar.addEventListener('click', fecharLightbox);

    document.querySelectorAll('[data-certificate]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            itens = [{
                src: trigger.href,
                alt: trigger.querySelector('img').alt,
                legenda: trigger.dataset.legenda,
                download: trigger.dataset.download
            }];
            abrirLightbox(0, trigger);
        });
    });

    if (anterior) {
        anterior.addEventListener('click', (e) => {
            e.stopPropagation();
            navegar(-1);
        });
    }

    if (proximo) {
        proximo.addEventListener('click', (e) => {
            e.stopPropagation();
            navegar(1);
        });
    }

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) fecharLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('lightbox--ativo')) return;

        if (e.key === 'Escape') fecharLightbox();
        if (itens.length < 2) return;
        if (e.key === 'ArrowLeft') navegar(-1);
        if (e.key === 'ArrowRight') navegar(1);
    });

    lightbox.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;

        const focaveis = Array.from(lightbox.querySelectorAll(
            'button:not(:disabled), [href], input, [tabindex]:not([tabindex="-1"])'
        )).filter((element) => element.getClientRects().length > 0);
        if (!focaveis.length) return;

        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];

        if (e.shiftKey && document.activeElement === primeiro) {
            e.preventDefault();
            ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
            e.preventDefault();
            primeiro.focus();
        }
    });

    window.addEventListener('pageshow', () => {
        if (!lightbox.hidden) fecharLightbox();
    });

    /* Abertura por CustomEvent (usada pelo carrossel) */
    document.addEventListener('lightbox:open', (e) => {
        const detail = e.detail || {};
        if (!Array.isArray(detail.items) || !detail.items.length) return;

        itens = detail.items;
        abrirLightbox(detail.index || 0, detail.trigger);
    });

    /* Clique nas imagens normais (posts e figuras) */
    document
        .querySelectorAll('.post-card__image, .figura-card img, img[data-zoom-image]')
        .forEach((img) => {
            if (img.closest('.carrossel-container')) return;

            if (img.closest('a, button')) return;
            img.classList.add('gallery-trigger');
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', 'Ampliar imagem: ' + img.alt);

            const openImage = () => {
                configurarListaPadrao();
                const index = itens.findIndex((item) => item.src === (img.dataset.fullSrc || img.src));
                if (index !== -1) abrirLightbox(index, img);
            };
            img.addEventListener('click', openImage);
            img.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                openImage();
            });
        });
})();

/* =============================================
   PARALLAX NO HERO
   ============================================= */
if (canHover && !prefersReducedMotion) {
    const heroImage = $('.hero__image-wrapper');

    if (heroImage) {
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;

            requestAnimationFrame(() => {
                heroImage.style.transform =
                    `translateY(${window.scrollY * 0.08}px)`;
                ticking = false;
            });
        }, { passive: true });
    }
}

/* =============================================
   SCROLL PROGRESS BAR
   ============================================= */
(function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    progressBar.setAttribute('role', 'presentation');
    document.body.appendChild(progressBar);

    let ticking = false;

    function updateProgress() {
        if (ticking) return;
        ticking = true;

        requestAnimationFrame(() => {
            const h =
                document.documentElement.scrollHeight - window.innerHeight;

            progressBar.style.width =
                (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';

            ticking = false;
        });
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    document.addEventListener('DOMContentLoaded', updateProgress);
})();

/* Iluminação discreta limitada ao hero da Home. Conteúdo permanece estático. */
(function initHomeSpotlight() {
    const hero = document.querySelector('.home-hero');
    if (!hero || !canHover || prefersReducedMotion) return;
    let frame = 0;
    hero.addEventListener('pointermove', (event) => {
        if (frame) return;
        const x = event.clientX;
        const y = event.clientY;
        frame = requestAnimationFrame(() => {
            const rect = hero.getBoundingClientRect();
            hero.style.setProperty('--home-spot-x', `${x - rect.left}px`);
            hero.style.setProperty('--home-spot-y', `${y - rect.top}px`);
            frame = 0;
        });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        hero.style.removeProperty('--home-spot-x');
        hero.style.removeProperty('--home-spot-y');
    });
})();

/* =============================================
   CARROSSEL (com swipe e teclado)
   ============================================= */
document.querySelectorAll('.carrossel-container').forEach((container) => {
    const slides = container.querySelectorAll('.carrossel-slide');
    const contador = container.querySelector('.carrossel-contador');
    const btnEsq = container.querySelector('.carrossel-btn-esquerda');
    const btnDir = container.querySelector('.carrossel-btn-direita');

    if (!slides.length) return;

    let index = 0;
    const total = slides.length;
    let suppressClick = false;

    function atualizarCarrossel() {
        slides.forEach((slide, i) => {
            const active = i === index;
            slide.classList.toggle('active', active);
            slide.setAttribute('aria-hidden', String(!active));
        });

        if (contador) {
            contador.textContent = `${index + 1} / ${total}`;
        }
    }

    function irPara(direcao) {
        index = (index + direcao + total) % total;
        atualizarCarrossel();
    }

    function abrirLightboxCarrossel(trigger) {
        const listaCarrossel = [];
        let lightboxIndex = -1;

        slides.forEach((slide, slideIndex) => {
            const img = slide.querySelector('img');
            if (!img) return;
            const src = img.dataset.fullSrc || img.getAttribute('src');
            const alt = img.getAttribute('alt') || '';
            const legenda = img.getAttribute('data-legenda') || alt;

            if (src && !(img.complete && !img.naturalWidth)) {
                if (slideIndex === index) lightboxIndex = listaCarrossel.length;
                listaCarrossel.push({ src, alt, legenda });
            }
        });

        if (lightboxIndex === -1) return;

        document.dispatchEvent(
            new CustomEvent('lightbox:open', {
                detail: { items: listaCarrossel, index: lightboxIndex, trigger }
            })
        );
    }

    /* Clique na imagem ativa (abre lightbox); ignora se for swipe */
    container.addEventListener('click', (e) => {
        if (suppressClick) {
            suppressClick = false;
            return;
        }

        if (
            e.target.closest('.carrossel-btn') ||
            e.target.closest('.carrossel-contador')
        ) {
            return;
        }

        if (e.target.closest('.carrossel-slide')) {
            e.preventDefault();
            e.stopPropagation();
            abrirLightboxCarrossel(container);
        }
    });

    if (btnEsq) {
        btnEsq.addEventListener('click', (e) => {
            e.stopPropagation();
            irPara(-1);
        });
    }

    if (btnDir) {
        btnDir.addEventListener('click', (e) => {
            e.stopPropagation();
            irPara(1);
        });
    }

    /* Swipe (touch / pen) */
    let startX = 0;
    let isDragging = false;

    container.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;

        startX = e.clientX;
        isDragging = true;
        suppressClick = false;
    });

    container.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;

        const delta = e.clientX - startX;
        if (Math.abs(delta) < 40) return;

        irPara(delta > 0 ? -1 : 1);
        suppressClick = true;
    });

    container.addEventListener('pointercancel', () => {
        isDragging = false;
    });

    /* Navegação por teclado */
    container.tabIndex = 0;
    container.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Enter Space');

    container.addEventListener('keydown', (e) => {
        if (e.target === container && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            abrirLightboxCarrossel(container);
        }
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            irPara(-1);
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            irPara(1);
        }
    });

    atualizarCarrossel();
});
/* Ilustrações da página Habilidades: toque alterna a prévia sem bloquear a rolagem. */
(() => {
    const grid = document.querySelector('.habilidades-page .habilidades-grid');
    if (!grid) return;
    let touchStart = null;
    grid.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch') touchStart = { x: event.clientX, y: event.clientY };
    });
    grid.addEventListener('pointerup', (event) => {
        if (event.pointerType !== 'touch' || !touchStart) return;
        const moved = Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y) > 10;
        touchStart = null;
        if (moved) return;
        const card = event.target.closest('.habilidade-card--animated');
        if (!card || !grid.contains(card)) return;
        const active = card.classList.contains('is-playing');
        grid.querySelectorAll('.is-playing').forEach((item) => item.classList.remove('is-playing'));
        if (!active) card.classList.add('is-playing');
    });
    grid.addEventListener('pointercancel', () => { touchStart = null; });
    document.addEventListener('pointerdown', (event) => {
        if (!grid.contains(event.target)) {
            grid.querySelectorAll('.is-playing').forEach((item) => item.classList.remove('is-playing'));
        }
    });
})();
