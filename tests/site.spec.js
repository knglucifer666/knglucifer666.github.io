import { test, expect } from '@playwright/test';

const PAGES = [
  { path: '/index.html', h1: 'La mer. Le feu. La teranga.' },
  { path: '/carte.html', h1: 'La carte du restaurant Le carré' },
  { path: '/evenements.html', h1: 'Événements et programme du restaurant Le carré' },
  { path: '/galerie.html', h1: 'Galerie photos et vidéos du restaurant Le carré' },
  { path: '/avis.html', h1: 'Avis clients du restaurant Le carré' },
  { path: '/contact.html', h1: 'Contact et réservation du restaurant Le carré' },
];

test.describe('Les 6 pages', () => {
  for (const { path, h1 } of PAGES) {
    test(`${path} répond 200, un seul h1, aucune erreur JS`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toContainText(h1);
      await expect(page).toHaveTitle(/Le carré/);
      expect(errors).toEqual([]);
    });
  }

  test('mobile 390px : pas de débordement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const { path } of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, path).toBe(false);
    }
  });
});

test('thème : clair par défaut, bascule sombre persistante', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('#themeToggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#themeToggle')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#themeToggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('navigation : Accueil → La carte via le menu', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#siteNav a[href="/carte.html"]').first().click();
  await expect(page).toHaveURL(/\/carte\.html$/);
  await expect(page.locator('h1')).toContainText('La carte du restaurant Le carré');
});

test('carte : 9 onglets et changement de catégorie', async ({ page }) => {
  await page.goto('/carte.html');
  const tabs = page.locator('#menuTabs .menu-tab');
  await expect(tabs).toHaveCount(9);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#menuPanel .menu-item').first()).toBeVisible();
});

test('galerie : 21 photos, filtre Plats, lightbox', async ({ page }) => {
  await page.goto('/galerie.html');
  await expect(page.locator('.gallery-item')).toHaveCount(21);
  await page.locator('#galleryFilters .gallery-filter[data-cat="plats"]').click();
  await expect(page.locator('.gallery-item:visible')).toHaveCount(7);
  await page.locator('.gallery-item:visible').first().click();
  await expect(page.locator('#lightbox')).toHaveJSProperty('open', true);
  await page.locator('#lbClose').click();
  await expect(page.locator('#lightbox')).toHaveJSProperty('open', false);
  await page.locator('#galleryFilters .gallery-filter[data-cat="all"]').click();
  await expect(page.locator('.gallery-item:visible')).toHaveCount(21);
});

test('galerie : 3 façades vidéo, iframe chargée au clic', async ({ page }) => {
  await page.goto('/galerie.html');
  await expect(page.locator('.video-card')).toHaveCount(3);
  await page.locator('.video-card').first().click();
  const frame = page.locator('.video-card iframe');
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/eMWy31qrju0/);
});

test('réservation : le formulaire compose un lien WhatsApp', async ({ page }) => {
  await page.goto('/contact.html');
  await page.locator('#rDate').fill('2026-12-20');
  await page.locator('#rTime').selectOption('20h');
  await page.locator('#rGuests').selectOption('4');
  await page.locator('#rName').fill('Test E2E');
  const href = await page.locator('#reserveSend').getAttribute('href');
  expect(href).toContain('https://wa.me/221338233326?text=');
  const text = decodeURIComponent(href.split('text=')[1]);
  expect(text).toContain('Couverts : 4');
  expect(text).toContain('Heure : 20h');
  expect(text).toContain('Nom : Test E2E');
});

test('page 404 personnalisée avec liens de retour', async ({ page }) => {
  const response = await page.goto('/404.html');
  expect(response.status()).toBe(200);
  await expect(page.locator('h1')).toContainText('Page introuvable');
  await expect(page.locator('.notfound-actions a')).toHaveCount(2);
});

const EN_PAGES = [
  { path: '/en/index.html', h1: 'The sea. The fire. The teranga.' },
  { path: '/en/carte.html', h1: 'The menu at Le carré restaurant' },
  { path: '/en/evenements.html', h1: 'Events and programme at Le carré restaurant' },
  { path: '/en/galerie.html', h1: 'Photo and video gallery of Le carré restaurant' },
  { path: '/en/avis.html', h1: 'Guest reviews of Le carré restaurant' },
  { path: '/en/contact.html', h1: 'Contact and booking at Le carré restaurant' },
];

test.describe('English pages', () => {
  for (const { path, h1 } of EN_PAGES) {
    test(`${path} charge en anglais, sans erreur JS`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('h1')).toContainText(h1);
      expect(errors).toEqual([]);
    });
  }

  test('sélecteur de langue EN → FR → EN', async ({ page }) => {
    await page.goto('/en/index.html');
    await page.locator('.lang-switch').click();
    await expect(page).toHaveURL(/\/index\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await page.locator('.lang-switch').click();
    await expect(page).toHaveURL(/\/en\/index\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('carte EN : onglets et descriptions traduits', async ({ page }) => {
    await page.goto('/en/carte.html');
    await expect(page.locator('#menuTabs .menu-tab').first()).toHaveText('Nibbles');
    await expect(page.locator('#menuTabs .menu-tab')).toHaveCount(9);
    await page.locator('#menuTabs .menu-tab').nth(2).click();
    await expect(page.locator('#menuTabs .menu-tab').nth(2)).toHaveText('Senegalese Dishes');
    await expect(page.locator('#menuPanel .menu-item').first()).toContainText('Senegalese daily special');
  });

  test('réservation EN : message WhatsApp en anglais', async ({ page }) => {
    await page.goto('/en/contact.html');
    await page.locator('#rTime').selectOption('8pm');
    await page.locator('#rGuests').selectOption('4');
    await page.locator('#rName').fill('Test E2E');
    const href = await page.locator('#reserveSend').getAttribute('href');
    const text = decodeURIComponent(href.split('text=')[1]);
    expect(text).toContain('Hello Le carré');
    expect(text).toContain('Guests: 4');
    expect(text).toContain('Time: 8pm');
    expect(text).toContain('Name: Test E2E');
  });

  test('réservation EN : envoi e-mail (sendm8 intercepté)', async ({ page }) => {
    await page.goto('/en/contact.html');
    await page.route('https://sendm8.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, id: 'test-id' }),
      }),
    );
    let posted = '';
    page.on('request', (r) => {
      if (r.url().startsWith('https://sendm8.com/')) posted = r.postData() || '';
    });
    await page.locator('#rDate').fill('2026-12-20');
    await page.locator('#rTime').selectOption('8pm');
    await page.locator('#rGuests').selectOption('4');
    await page.locator('#rName').fill('Test E2E');
    await page.locator('#rEmail').fill('client@example.com');
    await page.locator('#reserveSubmit').click();
    await expect(page.locator('#reserveStatus')).toContainText('Thank you');
    expect(posted).toContain('client@example.com');
    expect(posted).toContain('Test E2E');
  });
});

test('réservation : envoi par e-mail via sendm8 (requête interceptée)', async ({ page }) => {
  await page.goto('/contact.html');
  await page.route('https://sendm8.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, id: 'test-id' }) }),
  );
  let posted = '';
  page.on('request', (r) => {
    if (r.url().startsWith('https://sendm8.com/')) posted = r.postData() || '';
  });
  await page.locator('#rDate').fill('2026-12-20');
  await page.locator('#rTime').selectOption('20h');
  await page.locator('#rGuests').selectOption('4');
  await page.locator('#rName').fill('Test E2E');
  await page.locator('#rEmail').fill('client@example.com');
  await page.locator('#reserveSubmit').click();
  await expect(page.locator('#reserveStatus')).toContainText('Merci');
  expect(posted).toContain('client@example.com');
  expect(posted).toContain('Test E2E');
});
