// Screenshots of pages whose look is easy to break by accident.
// Update the baselines with: pnpm nx e2e docs -- --update-snapshots visual
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openDocs } from './docs';

const PAGES = [
  { route: '', name: 'home' },
  { route: 'components/text-field', name: 'text-field' },
];

test.use({ viewport: { width: 1280, height: 900 } });

for (const { route, name } of PAGES) {
  test(`looks the same: ${name}`, async ({ page }) => {
    await openDocs(page, route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      animations: 'disabled',
      // Font hinting differs between Windows and the Linux CI; layout changes move far more pixels.
      maxDiffPixelRatio: process.platform === 'linux' ? 0.04 : 0.02,
      threshold: 0.125,
    });
  });
}

// A group's colour and header pattern hang on its name in nav.ts: renaming one must not lose them.
const GROUPS = [
  ...readFileSync(join(__dirname, '../src/app/shared/nav.ts'), 'utf8').matchAll(
    /title: '([^']+)',\s*links: \[\s*\{ path: '\/([^']+)'/g,
  ),
];
for (const [, title, route] of GROUPS) {
  test(`chapter colour and pattern: ${title}`, async ({ page }) => {
    await openDocs(page, route);
    const look = await page.evaluate(() => ({
      label: getComputedStyle(document.querySelector('.doc-hero__chapter')!)
        .backgroundColor,
      art: getComputedStyle(document.querySelector('.doc-hero__art')!)
        .backgroundImage,
    }));
    expect(look.label).not.toBe('rgba(0, 0, 0, 0)');
    expect(look.art).not.toBe('none');
  });
}

// Windows high contrast (forced colours): controls must keep their edges, states and focus ring.
// The first example of each page, with its first control focused from the keyboard.
const FORCED = [
  'checkbox',
  'switch',
  'radio-group',
  'segmented-control',
  'tabs',
  'button',
  'text-field',
  'select',
  'toggle',
  'progress',
];

for (const name of FORCED) {
  test(`forced colours: ${name}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await openDocs(page, `components/${name}`);
    await page.evaluate(() => document.fonts.ready);
    // Hints wrap differently with Linux fonts; the controls are what this checks.
    await page.addStyleTag({
      content: '.ui-field__hint { display: none !important; }',
    });
    const example = page.locator('main .doc-preview').first();
    await example.scrollIntoViewIfNeeded();
    const control = example
      .locator('button, input, [tabindex="0"], [role="tab"]')
      .first();
    if (await control.count()) await control.focus();
    await expect(example).toHaveScreenshot(`forced-${name}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: process.platform === 'linux' ? 0.04 : 0.02,
      threshold: 0.125,
    });
  });
}
