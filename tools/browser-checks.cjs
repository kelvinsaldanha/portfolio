const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4000/portfolio/';

async function run() {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const failures = [];
    if (process.env.PORTFOLIO_BUILD_DIR) {
        const root = path.resolve(process.env.PORTFOLIO_BUILD_DIR);
        const basePath = new URL(base).pathname;
        await page.route('**/*', async (route) => {
            const url = route.request().url();
            if (!url.startsWith(base)) return route.abort();
            let relative = decodeURIComponent(new URL(url).pathname.slice(basePath.length));
            if (!relative || relative.endsWith('/')) relative += 'index.html';
            const file = path.resolve(root, relative);
            if (!file.startsWith(root + path.sep)) return route.fulfill({ status: 403 });
            try {
                await fs.access(file);
                await route.fulfill({ path: file });
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
                await route.fulfill({ status: 404 });
            }
        });
        console.log('Chromium com arquivos da build interceptados pelo Playwright');
    }
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('response', (response) => {
        if (response.url().startsWith(base) && response.status() >= 400) {
            failures.push(response.status() + ' ' + response.url());
        }
    });

    async function go(path = '') {
        const response = await page.goto(new URL(path, base).href);
        assert.equal(response.status(), 200, path);
    }

    async function checkWidth() {
        const overflow = await page.evaluate(() =>
            document.scrollingElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 1, page.url() + ' overflow: ' + overflow);
    }

    try {
        const paths = ['', 'projetos/', 'eye-tracker/', 'monitor-multiparametrico/',
            'guia-respiracao/', 'conquistas/', 'publicacoes/', 'contato/'];
        for (const width of [320, 375, 768, 769, 960, 961, 1440]) {
            await page.setViewportSize({ width, height: 900 });
            for (const path of paths) {
                await go(path);
                await checkWidth();
            }
            await go();
            const toggle = page.locator('#nav-toggle');
            assert.equal(await toggle.isVisible(), width <= 960);
            if (width <= 960) {
                await toggle.press('Enter');
                assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
                await page.keyboard.press('Tab');
                assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Home');
                await checkWidth();
                await page.keyboard.press('Escape');
                assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
                assert.equal(await page.evaluate(() => document.activeElement.id), 'nav-toggle');
                await toggle.press('Enter');
            }
            await page.locator('#nav-menu').getByRole('link', { name: 'Projetos', exact: true }).click();
            await page.waitForURL('**/portfolio/projetos/');
            assert.equal(await page.locator('[aria-current="page"]').textContent().then((s) => s.trim()), 'Projetos');
        }
        console.log('Navegação e largura: 8 páginas × 7 viewports');

        await page.setViewportSize({ width: 1440, height: 900 });
        await go('publicacoes/');
        const back = await page.evaluate(() => document.body.style.overflow);
        const modal = page.locator('#lightbox');
        const trigger = page.locator('.post-card:not(.hidden-card) .post-card__image.gallery-trigger').first();
        await trigger.scrollIntoViewIfNeeded();
        await trigger.press('Enter');
        await modal.waitFor({ state: 'visible' });
        const first = await modal.locator('#lightbox-contador').textContent();
        await page.keyboard.press('ArrowRight');
        assert.notEqual(await modal.locator('#lightbox-contador').textContent(), first);
        await page.keyboard.press('Escape');
        await modal.waitFor({ state: 'hidden' });
        assert.equal(await page.evaluate(() => document.body.style.overflow), back);
        assert.equal(await trigger.evaluate((image) => image === document.activeElement), true);
        const carousel = page.locator('.carrossel-container').first();
        await carousel.scrollIntoViewIfNeeded();
        await carousel.press('ArrowRight');
        await carousel.press('Enter');
        await modal.waitFor({ state: 'visible' });
        assert.match(await modal.locator('#lightbox-contador').textContent(), /^2 \/ /);
        await modal.getByRole('button', { name: 'Próxima imagem' }).click();
        await modal.getByRole('button', { name: 'Fechar' }).click();
        assert.equal(await carousel.evaluate((gallery) => gallery === document.activeElement), true);
        assert.equal(await page.evaluate(() => document.body.style.overflow), back);
        console.log('Lightbox: fotos, carrossel, teclado, foco e restauração de rolagem');

        await go('conquistas/');
        assert.equal(await page.locator('.conquista-card').count(), 10);
        assert.equal(await page.getByRole('heading', { name: 'OBE — Bronze', exact: true }).count(), 1);
        const schools = await page.locator('.conquista-card__title').allTextContents();
        assert.deepEqual(schools.map((name) => name.trim()), [
            'OIMSF — Diamante Nacional', 'OIMSF — Ouro Regional', 'Mandacaru — Ouro',
            'TANGRAM — Ouro', 'OBMF — Prata', 'OBE — Bronze', 'OCE — Bronze',
            'OBRL — Ouro', 'Mandacaru — Ouro', 'OBMEP — Menção Honrosa'
        ]);
        const structured = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
            scripts.flatMap((script) => JSON.parse(script.textContent)['@graph'] || [])
                .find((item) => item['@type'] === 'ItemList').itemListElement.map((entry) => entry.name));
        assert.deepEqual(structured, schools.map((name) => name.trim()));
        const certificate = page.locator('[data-certificate]').first();
        const prematureRequests = [];
        const watchPdf = (request) => { if (request.url().includes('.pdf')) prematureRequests.push(request.url()); };
        page.on('request', watchPdf);
        await certificate.press('Enter');
        await modal.waitFor({ state: 'visible' });
        await modal.locator('img').evaluate((image) => image.decode());
        assert.deepEqual(prematureRequests, []);
        page.off('request', watchPdf);
        assert.equal(await modal.getByRole('button', { name: /Aumentar|Diminuir|Ajustar/ }).count(), 0);
        assert.equal(await modal.locator('img').evaluate((image) => image.getBoundingClientRect().width > 250), true);
        const downloadLink = modal.getByRole('link', { name: 'Baixar PDF' });
        const downloadPromise = page.waitForEvent('download');
        await downloadLink.click();
        const certificateDownload = await downloadPromise;
        assert.equal(certificateDownload.suggestedFilename(), 'kelvin-saldanha-mateus-certificado-obmf.pdf');
        const downloadFailure = await certificateDownload.failure();
        if (downloadFailure) console.log('Download do navegador:', downloadFailure);
        await page.keyboard.press('Escape');
        assert.equal(await certificate.evaluate((trigger) => trigger === document.activeElement), true);
        assert.equal(await page.locator('.conquistas-ano').count(), 0);
        await go('contato/');
        assert.deepEqual(await page.locator('.contact-map__channel').evaluateAll((links) => links.map((link) => link.getAttribute('href'))), [
            'mailto:kelvinsaldanhaa@gmail.com',
            'https://www.linkedin.com/in/kelvin-saldanha-mateus/',
            'https://github.com/kelvinsaldanha'
        ]);
        assert.equal(await page.locator('.contact-map__pulse').first().evaluate((path) => getComputedStyle(path).animationName), 'none');
        await page.locator('.contact-map__channel--email').focus();
        assert.equal(await page.locator('.contact-map__channel--email').evaluate((link) => getComputedStyle(link).outlineStyle), 'solid');
        const pdf = await page.evaluate(async (url) => {
            const response = await fetch(url);
            const bytes = new Uint8Array(await response.arrayBuffer());
            return { status: response.status, signature: String.fromCharCode(...bytes.slice(0, 5)) };
        }, new URL('images/cv/curriculo-kelvin-saldanha.pdf', base).href);
        assert.deepEqual(pdf, { status: 200, signature: '%PDF-' });
        await go('eye-tracker/');
        assert.equal(await page.locator('video source').getAttribute('src'),
            'https://kelvinsaldanha.github.io/Eye-tracker-CKK/assets/videos/demonstracao.mp4');
        assert.equal(await page.locator('#equipe .projeto-equipe__card').count(), 5);
        await page.locator('.projeto-gestos summary').first().click();
        assert.equal(await page.locator('.projeto-gestos tbody tr:visible').count(), 12);
        await go('guia-respiracao/');
        assert.equal(await page.locator('#equipe .projeto-equipe__card').count(), 4);
        await go('monitor-multiparametrico/');
        assert.deepEqual(await page.locator('#equipe h3').allTextContents(), [
            'Carlos Eduardo Ferreira da Silva', 'Kauan Kerlon Costa de Jesus',
            'Kelvin Saldanha Mateus', 'Prof. Alexandre Rodrigues Farias', 'Prof.ª Tálita Saemi Payossim Sono'
        ]);
        await go('projetos/');
        assert.equal(await page.locator('.projeto-card__status', { hasText: 'Finalizado — 2026' }).count(), 2);
        assert.equal(await page.locator('.projeto-card').last().locator('.projeto-card__status').count(), 0);
        assert.equal(await page.locator('.projeto-card figcaption').count(), 4);
        const eyeCover = await page.locator('.projeto-card').first().locator('img').getAttribute('src');
        const projectCards = page.locator('.projeto-card--clicavel');
        assert.equal(await projectCards.count(), 4);
        const projectUrls = ['eye-tracker/', 'monitor-multiparametrico/', 'guia-respiracao/', 'este-portfolio/'];
        for (const [index, projectUrl] of projectUrls.entries()) {
            const heading = projectCards.nth(index).getByRole('heading');
            await heading.scrollIntoViewIfNeeded();
            const bounds = await heading.boundingBox();
            await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
            await page.waitForURL(new URL(projectUrl, base).href);
            await go('projetos/');
        }
        const externalLink = projectCards.first().getByRole('link', { name: /GitHub/ });
        await externalLink.scrollIntoViewIfNeeded();
        assert.equal(await externalLink.evaluate((link) => {
            const box = link.getBoundingClientRect();
            return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('a') === link;
        }), true);
        await projectCards.first().getByRole('link', { name: /Ver demonstração e projeto: Eye Tracker/ }).press('Enter');
        await page.waitForURL(new URL('eye-tracker/', base).href);
        await go();
        assert.equal(await page.locator('.projeto-card').first().locator('img').getAttribute('src'), eyeCover);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo-principal');
        const monitor = page.locator('picture img[src*="monitor-multiparametrico"]').first();
        await monitor.scrollIntoViewIfNeeded();
        await monitor.evaluate((image) => image.decode());
        assert.match(await monitor.evaluate((image) => image.currentSrc), /\.webp$/);
        assert.deepEqual(failures, []);
        console.log('Currículo, fallbacks, skip link, WebP e respostas locais validados');
    } finally {
        await browser.close();
    }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
