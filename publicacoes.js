/* Interações progressivas da página de Publicações. O HTML permanece completo sem JS. */
(() => {
    'use strict';
    const page = document.getElementById('publicacoes-page');
    if (!page) return;

    const cards = [...page.querySelectorAll('.post-card')];
    const filters = [...page.querySelectorAll('.publicacoes-filter')];
    const search = document.getElementById('publicacoes-busca');
    const more = document.getElementById('btn-ver-mais');
    const status = document.getElementById('publicacoes-results');
    const empty = document.getElementById('publicacoes-empty');
    const batch = 6;
    const normalize = (value) => (value || '').normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
    const params = new URLSearchParams(location.search);
    let category = filters.some((f) => f.dataset.category === params.get('categoria'))
        ? params.get('categoria') || '' : '';
    let query = params.get('q') || '';
    let limit = batch;
    search.value = query;

    function syncURL() {
        const url = new URL(location.href);
        if (category) url.searchParams.set('categoria', category);
        else url.searchParams.delete('categoria');
        if (query.trim()) url.searchParams.set('q', query.trim());
        else url.searchParams.delete('q');
        history.replaceState(null, '', url);
    }

    function matches(card) {
        return (!category || card.dataset.category === category) &&
            (!query || normalize(card.dataset.search).includes(normalize(query)));
    }

    function render() {
        const matching = cards.filter(matches);
        matching.forEach((card, index) => { card.hidden = index >= limit; });
        cards.filter((card) => !matching.includes(card)).forEach((card) => { card.hidden = true; });
        filters.forEach((filter) => {
            const selected = filter.dataset.category === category;
            filter.classList.toggle('is-active', selected);
            filter.setAttribute('aria-pressed', String(selected));
        });
        const remaining = Math.max(0, matching.length - limit);
        more.hidden = remaining === 0;
        more.textContent = remaining ? `Ver mais · ${remaining} restante${remaining === 1 ? '' : 's'}` : 'Ver mais';
        empty.hidden = matching.length !== 0;
        status.textContent = `${matching.length} publicaç${matching.length === 1 ? 'ão encontrada' : 'ões encontradas'}`;
    }

    function revealHash() {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!target || !cards.includes(target)) return;
        if (!matches(target)) { category = ''; query = ''; search.value = ''; syncURL(); }
        const index = cards.filter(matches).indexOf(target);
        limit = Math.max(limit, index + 1);
        render();
        target.scrollIntoView({block:'start'});
    }

    filters.forEach((filter) => filter.addEventListener('click', () => {
        category = filter.dataset.category || '';
        limit = batch;
        syncURL();
        render();
    }));
    search.addEventListener('input', () => {
        query = search.value;
        limit = batch;
        syncURL();
        render();
    });
    more.addEventListener('click', () => {
        limit += batch;
        render();
    });
    window.addEventListener('hashchange', revealHash);
    window.addEventListener('popstate', () => {
        const current = new URLSearchParams(location.search);
        category = current.get('categoria') || '';
        query = current.get('q') || '';
        search.value = query;
        limit = batch;
        render();
        revealHash();
    });

    /* Só oferece expansão quando o texto efetivamente excede quatro linhas. */
    page.classList.add('is-ready');
    cards.forEach((card) => {
        const summary = card.querySelector('.post-card__summary');
        const button = card.querySelector('.post-card__read-more');
        if (!summary || !button) return;
        button.addEventListener('click', () => {
            const expanded = summary.classList.toggle('is-expanded');
            button.textContent = expanded ? 'Ler menos' : 'Ler mais';
            button.setAttribute('aria-expanded', String(expanded));
        });
    });
    requestAnimationFrame(() => {
        cards.forEach((card) => {
            const summary = card.querySelector('.post-card__summary');
            const button = card.querySelector('.post-card__read-more');
            if (summary && button) button.hidden = summary.scrollHeight <= summary.clientHeight + 2;
        });
        render();
        revealHash();
    });

    /* A galeria nativa continua navegável por links quando JS falha. */
    page.querySelectorAll('.post-mosaic__tile').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const group = [...page.querySelectorAll('.post-mosaic__tile')]
                .filter((tile) => tile.dataset.gallery === link.dataset.gallery);
            const available = group.map((tile) => {
                const img = tile.querySelector('img');
                return img && !(img.complete && !img.naturalWidth) ? {tile, item: {
                    src: img.dataset.fullSrc || tile.href,
                    alt: img.alt,
                    legenda: img.dataset.legenda || img.alt
                }} : null;
            }).filter(Boolean);
            const index = available.findIndex((entry) => entry.tile === link);
            if (!available.length || index < 0) return;
            event.preventDefault();
            document.dispatchEvent(new CustomEvent('lightbox:open', {
                detail: {items: available.map((entry) => entry.item), index, trigger: link}
            }));
        });
    });

    const colors = {
        'Aula prática':'rgba(56,189,248,.13)',
        'Visita técnica':'rgba(167,139,250,.13)',
        'Evento':'rgba(251,191,36,.12)',
        'Evento acadêmico':'rgba(251,191,36,.12)',
        'Artigo':'rgba(52,211,153,.12)',
        'Treinamento':'rgba(251,146,60,.12)'
    };
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting && !entry.target.hidden)
                .sort((a,b) => b.intersectionRatio - a.intersectionRatio);
            if (visible[0]) page.style.setProperty('--ambient',
                colors[visible[0].target.dataset.category] || 'rgba(59,130,246,.1)');
        }, {threshold:[0,.25,.5], rootMargin:'-30% 0px -40% 0px'});
        cards.forEach((card) => observer.observe(card));
    }
})();
