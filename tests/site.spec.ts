import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdir, readFile } from 'node:fs/promises';
import { experienceYears } from '../src/data/experience';

const detail = (page: Page, path: string) => page.locator(`[data-path="${path}"]`);
const command = (page: Page) => page.locator('#command');

async function send(page: Page, text: string) {
  await command(page).fill(text);
  await command(page).press('Enter');
}

test('boots, auto-types on keyboard and click, and restores Back/Forward states', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#boot')).toBeVisible();
  await page.keyboard.press('Escape');
  const experience = detail(page, 'experience');
  const nyss = detail(page, 'experience/nyss');
  const summary = experience.locator(':scope > summary');
  await summary.focus();
  await summary.press('Enter');
  await expect(command(page)).toHaveValue(/^o(pen)?/);
  await expect(experience).toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  await nyss.locator('summary').click();
  await expect(nyss).toHaveAttribute('open', '');
  await expect(page).toHaveURL(/#experience\/nyss$/);
  await summary.click();
  await expect(experience).not.toHaveAttribute('open');
  await page.goBack();
  await expect(experience).toHaveAttribute('open', '');
  await expect(nyss).toHaveAttribute('open', '');
  await page.goForward();
  await expect(experience).not.toHaveAttribute('open');
});

test('switches languages through the terminal and preserves the active path', async ({ page }) => {
  await page.goto('./#skills/software');
  await expect(detail(page, 'skills/software')).toHaveAttribute('open', '');
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es\/#skills\/software$/);
  await expect(page.locator('#boot[data-mode=language]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ingeniería de software' })).toBeVisible();
  await send(page, 'idioma en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/#skills\/software$/);
  await page.goto('./es/');
  await expect(page.locator('#boot')).toHaveAttribute('data-mode', 'initial');
  await page.getByRole('button', { name: 'Saltar inicio' }).click();
  await expect(page.getByRole('main')).toBeFocused();
});

test('replays boot on normal and cache-bypassing refresh, including an open section', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  const boot = page.locator('#boot');
  const skip = page.getByRole('button', { name: 'Skip boot' });
  await expect(boot).toBeVisible();
  await skip.click();
  await expect(boot).toBeHidden();

  await page.reload();
  await expect(boot).toBeVisible();
  await skip.click();

  await send(page, 'open experience/nyss');
  await expect(page).toHaveURL(/#experience\/nyss$/);
  await expect(boot).toBeHidden();
  await page.reload();
  await expect(boot).toBeVisible();
  await skip.click();
  await expect(detail(page, 'experience/nyss').locator('li').first()).toBeVisible();

  const session = await context.newCDPSession(page);
  await Promise.all([
    page.waitForEvent('load'),
    session.send('Page.reload', { ignoreCache: true }),
  ]);
  await expect(boot).toBeVisible();
  await skip.click();
  await expect(detail(page, 'experience/nyss').locator('li').first()).toBeVisible();
  await send(page, 'close experience');
  await expect(boot).toBeHidden();
  await send(page, 'help');
  await expect(boot).toBeHidden();
  await send(page, 'reboot');
  await expect(boot).toBeVisible();
});

for (const scenario of [
  { route: './', hint: 'Unsupported command. Type help for available commands.', invalid: 'Invalid arguments or path.' },
  { route: './es/', hint: 'Comando no compatible. Escribe help para ver los comandos disponibles.', invalid: 'Argumentos o ruta no válidos.' },
]) {
  test(`reports distinct unsupported-command jokes and keeps argument errors at ${scenario.route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(scenario.route);
    const output = page.locator('#command-output');
    const lastJoke = output.locator('div').nth(-2);
    await send(page, 'xyzzy');
    await expect(output.locator('div').last()).toHaveText(scenario.hint);
    const firstJoke = await lastJoke.innerText();
    expect(firstJoke).not.toBe('$ xyzzy');
    await send(page, 'xyzzy');
    await expect(output.getByText(scenario.hint, { exact: true })).toHaveCount(2);
    await expect(lastJoke).not.toHaveText(firstJoke);
    await send(page, 'open missing-path');
    await expect(output.locator('div').last()).toContainText(scenario.invalid);
    await expect(output.getByText(scenario.hint, { exact: true })).toHaveCount(2);
  });
}

test('uses reversible history, completion, text output, and bounded reboot state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('#boot')).toBeHidden();
  await send(page, 'coffee --refill');
  await send(page, '<img src=x onerror=alert(1)>');
  await expect(page.locator('#command-output img')).toHaveCount(0);
  await expect(page.locator('#command-output')).toContainText('Unsupported command');
  await command(page).fill('open exp');
  await command(page).press('Tab');
  await expect(page.locator('#command-suggestions')).toContainText('experience/nyss');
  await command(page).press('Escape');
  await expect(page.locator('#command-suggestions')).toBeHidden();
  await command(page).fill('open experience/ny');
  await command(page).press('Tab');
  await expect(command(page)).toHaveValue('open experience/nyss');
  await command(page).press('Enter');
  await expect(detail(page, 'experience/nyss')).toHaveAttribute('open', '');
  await command(page).fill('draft');
  await command(page).press('ArrowUp');
  await expect(command(page)).toHaveValue('open experience/nyss');
  await command(page).press('ArrowDown');
  await expect(command(page)).toHaveValue('draft');
  await send(page, 'clear');
  await expect(page.locator('#command-output')).toBeEmpty();
  await send(page, 'reboot');
  await expect(detail(page, 'experience')).not.toHaveAttribute('open');
  await command(page).press('ArrowUp');
  await expect(command(page)).toHaveValue('');
  await expect(command(page)).toBeFocused();
});

test('completes rapid consecutive actions in order', async ({ page }) => {
  await page.goto('./#about');
  const education = detail(page, 'education');
  await education.locator('summary').evaluate(summary => {
    const control = summary as HTMLElement;
    control.click();
    control.click();
  });
  await expect(page.locator('#command-output')).toContainText('Closed Education');
  await expect(education).not.toHaveAttribute('open');
  await expect(page.locator('#command-output').getByText('$ open education', { exact: true })).toHaveCount(1);
});

for (const route of ['./', './es/']) {
  test(`accessibility, assets, links, metadata and print at ${route}`, async ({ page }, info) => {
    const problems: string[] = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) problems.push(response.url()); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      let calls = 0;
      window.print = () => document.documentElement.setAttribute('data-print-count', String(++calls));
    });
    await page.goto(route);
    const spanish = route.includes('es');
    const resumeLabel = spanish ? 'Currículum' : 'Resume';
    await expect(page).toHaveTitle(`Pavel Beletsky | ${resumeLabel}`);
    const profileLinks = page.locator('.profile-links');
    await expect(profileLinks.locator('a, button')).toHaveText(['LinkedIn', spanish ? 'Correo' : 'Email', 'GitHub', resumeLabel]);
    await profileLinks.getByRole('button', { name: resumeLabel }).click();
    await expect(page.locator('html')).toHaveAttribute('data-print-count', '1');
    await page.locator('#print-resume').click();
    await expect(page.locator('html')).toHaveAttribute('data-print-count', '2');
    await expect(page.locator('.avatar')).toHaveJSProperty('complete', true);
    expect(await page.locator('.avatar').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(500);
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(
      new URL(route, `${process.env.SITE_ORIGIN || 'https://beletsky.dev'}${(process.env.SITE_BASE || '/').replace(/\/$/, '')}/`).href,
    );
    const preview = process.env.SITE_PREVIEW === 'true' || (process.env.SITE_BASE || '/') !== '/';
    await expect(page.locator('meta[name=robots]')).toHaveCount(preview ? 1 : 0);
    const links = await page.locator('nav a').evaluateAll(anchors => anchors.map(anchor => (anchor as HTMLAnchorElement).href));
    for (const url of links) expect((await page.request.get(url)).ok()).toBeTruthy();
    for (const asset of ['robots.txt', 'sitemap.xml', 'favicon.svg', 'jetbrains-mono-LICENSE.txt']) {
      expect((await page.request.get(new URL('../'.repeat(route.includes('es') ? 1 : 0) + asset, page.url()).href)).ok()).toBeTruthy();
    }
    const axe = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect((await axe()).violations).toEqual([]);
    await send(page, 'expand-all');
    expect((await axe()).violations).toEqual([]);
    await send(page, 'collapse-all');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#terminal')).toBeHidden();
    await expect(detail(page, 'experience/nikovila').locator('li').first()).toBeVisible();
    await page.pdf({ path: info.outputPath('resume.pdf'), preferCSSPageSize: true });
    await page.emulateMedia({ media: 'screen' });
    await expect(detail(page, 'experience')).not.toHaveAttribute('open');
    expect(problems).toEqual([]);
  });
}

for (const route of ['./', './es/']) {
  test(`keeps experience current in the summary, status, terminal, metadata, and print at ${route}`, async ({ page }) => {
    const spanish = route.includes('es');
    const hero = spanish ? 'Ingeniería desde 2010' : 'Engineering since 2010';
    const summary = page.locator('[data-summary-template]');
    const status = page.locator('[data-status-experience]');
    await page.clock.setFixedTime(new Date('2027-12-31T23:59:59Z'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(page.locator('.profile-meta')).toContainText(hero);

    async function expectExperience(years: number) {
      const value = spanish ? `más de ${years} años` : `${years}+ years`;
      await expect(summary).toContainText(value);
      await expect(status).toHaveText(value);
      const description = await summary.innerText();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
      return value;
    }

    const initial = await expectExperience(16);
    await send(page, spanish ? 'estado' : 'status');
    await expect(page.locator('#command-announcement')).toContainText(`experience: ${initial}`);

    await page.clock.setFixedTime(new Date('2028-01-01T00:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await expectExperience(17);

    await page.clock.setFixedTime(new Date('2029-01-01T00:00:00Z'));
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const printed = await expectExperience(18);
    await expect(summary).toBeVisible();
    await expect(summary).toContainText(printed);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  });
}

test('works without JavaScript including direct nested fragments and language links', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('./es/#experience/nyss');
  const years = experienceYears();
  await expect(page.locator('[data-summary-template]')).toContainText(`más de ${years} años`);
  await expect(page.locator('[data-status-experience]')).toHaveText(`más de ${years} años`);
  const nyss = detail(page, 'experience/nyss');
  await expect(nyss.locator('li').first()).toBeVisible();
  await expect(page.locator('#terminal')).toBeHidden();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await detail(page, 'skills').locator(':scope > summary').click();
  await expect(detail(page, 'skills')).toHaveAttribute('open', '');
  await context.close();
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`fits a ${width}px viewport with all sections open`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(width < 700 ? './es/' : './');
    await send(page, 'expand-all');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('#command-form button')).toBeInViewport();
  });
}

test('published output contains no private fields or source files', async () => {
  const files = await readdir('dist', { recursive: true });
  expect(files.filter(file => /\.pdf$|\b(?:docs|content|assets)\/|design-reference|resume\.(en|es)\.json/i.test(file))).toEqual([]);
  for (const path of ['index.html', 'es/index.html']) {
    const html = await readFile(`dist/${path}`, 'utf8');
    expect(html).not.toMatch(/\b(relocation|immigration|marital status|nationality|birth date|phone|nacionalidad|reubicación|estado civil|fecha de nacimiento|teléfono)\b|href="tel:|\b\d{3}[- .]\d{3}[- .]\d{4}\b/i);
  }
});

test('keeps the focused mobile command and submit control visible on viewport resize', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('./es/');
  await detail(page, 'contact').locator('summary').tap();
  await expect(detail(page, 'contact')).toHaveAttribute('open', '');
  await command(page).tap();
  await page.setViewportSize({ width: 390, height: 490 });
  await expect(command(page)).toBeFocused();
  await expect(page.getByRole('button', { name: 'Ejecutar' })).toBeInViewport();
  await command(page).fill('estado');
  await page.getByRole('button', { name: 'Ejecutar' }).tap();
  await expect(page.locator('#command-announcement')).toContainText('coffee_dependency: satisfecha');
  await context.close();
});
