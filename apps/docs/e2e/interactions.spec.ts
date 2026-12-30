// Keyboard and pointer behaviour of the components on their docs pages. The live demos are
// the Angular components; React and Vue behaviour is covered by their unit tests.
// Runs in Chromium, Firefox and WebKit.
import { readFile } from 'node:fs/promises';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openDocs } from './docs';

{
  const framework = 'angular';
  test.describe(framework, () => {
    test('select: keyboard selection', async ({ page }) => {
      await openDocs(page, 'components/select', { framework });
      const trigger = page.getByRole('button', { name: /City/ }).first();
      await trigger.press('ArrowDown');
      await page.getByRole('listbox').waitFor();
      await page.keyboard.press('Enter');
      await expect(trigger).toContainText('Cairo');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    test('combobox: filtered keyboard selection', async ({ page }) => {
      await openDocs(page, 'components/combobox', { framework });
      const field = page.getByRole('combobox', {
        name: 'Country',
        exact: true,
      });
      await field.fill('United States');
      await page.getByRole('option', { name: 'United States' }).waitFor();
      await field.press('ArrowDown');
      await field.press('Enter');
      await expect(field).toHaveValue('United States');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
    });

    test('tabs: arrow keys skip disabled tabs', async ({ page }) => {
      await openDocs(page, 'components/tabs', { framework });
      const tabs = page.getByRole('tablist', { name: 'Order' });
      await tabs
        .getByRole('tab', { name: 'Details', exact: true })
        .press('ArrowRight');
      await expect(
        tabs.getByRole('tab', { name: 'History', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await expect(
        tabs.getByRole('tab', { name: 'Invoice', exact: true }),
      ).toBeDisabled();
    });

    test('dialog: traps focus and Escape restores the opener', async ({
      page,
    }) => {
      await openDocs(page, 'components/dialog', { framework });
      const opener = page.getByRole('button', {
        name: 'Edit address',
        exact: true,
      });
      // Keyboard, not click: Safari does not focus a button on click, so there would be nothing to restore.
      await opener.focus();
      await opener.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Edit address' });
      await dialog.waitFor();
      await page.getByRole('textbox', { name: 'Street' }).focus();
      await page.keyboard.press('Tab');
      await expect(dialog.locator(':focus')).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(opener).toBeFocused();
    });

    test('alert dialog: Escape does not close it, its buttons do', async ({
      page,
    }) => {
      await openDocs(page, 'components/alert-dialog', { framework });
      await page
        .getByRole('button', { name: 'Delete file', exact: true })
        .click();
      const alert = page.getByRole('alertdialog');
      await alert.waitFor();
      await page.keyboard.press('Escape');
      await expect(alert).toBeVisible();
      await alert
        .getByRole('button', { name: /Cancel|Keep/ })
        .first()
        .click();
      await expect(alert).toHaveCount(0);
    });

    test('menu: arrow keys reach disabled items too, Escape restores the trigger', async ({
      page,
    }) => {
      await openDocs(page, 'components/menu', { framework });
      const trigger = page.getByRole('button', {
        name: 'Actions',
        exact: true,
      });
      await trigger.press('ArrowDown');
      const menu = page.getByRole('menu');
      await expect(menu.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      // Disabled items stay in the arrow-key order (WAI-ARIA menu pattern) and say so.
      const archive = menu.getByRole('menuitem', { name: 'Archive' });
      await expect(archive).toBeFocused();
      await expect(archive).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Enter');
      await expect(archive).toBeVisible();
      await page.keyboard.press('ArrowDown');
      await expect(
        menu.getByRole('menuitem', { name: 'Delete' }),
      ).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(trigger).toBeFocused();
    });

    test('slider: arrow keys step the value', async ({ page }) => {
      await openDocs(page, 'components/slider', { framework });
      const slider = page.getByRole('slider', { name: 'Price limit' });
      const before = Number(await slider.inputValue());
      await slider.press('ArrowRight');
      await expect(slider).toHaveValue(String(before + 50));
      await slider.press('End');
      await expect(slider).toHaveValue('2000');
    });

    test('tree: arrow keys move, expand and select', async ({ page }) => {
      await openDocs(page, 'components/tree', { framework });
      const tree = page.getByRole('tree', { name: 'Menu', exact: true });
      const mains = tree.getByRole('treeitem', { name: 'Mains' });
      await mains.focus();
      await expect(mains).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('ArrowLeft');
      await expect(mains).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('ArrowRight');
      await expect(mains).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('ArrowDown');
      await expect(tree.getByRole('treeitem', { name: 'Grill' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(
        page.getByRole('status').filter({ hasText: 'Selected:' }),
      ).toContainText('grill');
    });

    test('accordion: Up, Down, Home and End move between headings', async ({
      page,
    }) => {
      await openDocs(page, 'components/accordion', { framework });
      const heads = page.locator('main summary');
      await heads.first().focus();
      await page.keyboard.press('ArrowDown');
      await expect(heads.nth(1)).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(heads.first()).toBeFocused();
      await page.keyboard.press('End');
      await expect(heads.nth(2)).toBeFocused();
      await page.keyboard.press('Home');
      await expect(heads.first()).toBeFocused();
    });

    test('toolbar: arrows, Home and End move focus', async ({ page }) => {
      await openDocs(page, 'components/toolbar', { framework });
      const bar = page.getByRole('toolbar', { name: 'Note' });
      const undo = bar.getByRole('button', { name: 'Undo' });
      await undo.focus();
      await page.keyboard.press('ArrowRight');
      await expect(bar.getByRole('button', { name: 'Redo' })).toBeFocused();
      await page.keyboard.press('Home');
      await expect(undo).toBeFocused();
      await page.keyboard.press('End');
      await expect(undo).not.toBeFocused();
      await expect(bar.locator(':focus')).toHaveCount(1);
    });

    test('number field: arrows, Page keys, Home and End', async ({ page }) => {
      await openDocs(page, 'components/number-field', { framework });
      const field = page.getByRole('spinbutton', { name: 'Guests' }).first();
      await field.press('Home');
      await expect(field).toHaveValue('1');
      await field.press('ArrowUp');
      await expect(field).toHaveValue('2');
      await field.press('PageUp');
      await expect(field).toHaveValue('12');
      await field.press('End');
      await expect(field).toHaveValue('12');
    });

    test('chip input: Enter adds, Backspace reaches the last tag', async ({
      page,
    }) => {
      await openDocs(page, 'components/chip-input', { framework });
      const field = page.getByRole('textbox', { name: 'Toppings' }).first();
      await field.fill('Olives');
      await field.press('Enter');
      const remove = page.getByRole('button', { name: /Remove.*Olives/ });
      await expect(remove).toHaveCount(1);
      await expect(field).toHaveValue('');
      await field.press('Backspace');
      await expect(remove).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(remove).toHaveCount(0);
    });

    test('calendar: arrows move by day and week', async ({ page }) => {
      await openDocs(page, 'components/calendar', { framework });
      const grid = page.getByRole('grid').first();
      await grid.locator('[tabindex="0"]').first().focus();
      const name = () =>
        page.evaluate(
          () =>
            document.activeElement?.getAttribute('aria-label') ??
            document.activeElement?.textContent?.trim(),
        );
      const start = await name();
      await page.keyboard.press('ArrowDown');
      await expect.poll(name).not.toBe(start);
      await page.keyboard.press('ArrowUp');
      await expect.poll(name).toBe(start);
      await page.keyboard.press('PageDown');
      await expect.poll(name).not.toBe(start);
    });

    test('popover: Escape closes and restores the button', async ({ page }) => {
      await openDocs(page, 'components/popover', { framework });
      const button = page.getByRole('button', {
        name: 'Delivery fee',
        exact: true,
      });
      await button.focus();
      await page.keyboard.press('Enter');
      const panel = page.getByRole('dialog');
      await panel.waitFor();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(button).toBeFocused();
    });

    test('command palette: Ctrl+K opens, Escape closes', async ({ page }) => {
      await openDocs(page, 'components/command-palette', { framework });
      await page.locator('main h1').click();
      await page.keyboard.press('Control+k');
      const palette = page.getByRole('dialog');
      await palette.waitFor();
      await page.keyboard.press('Escape');
      await expect(palette).toHaveCount(0);
    });

    test('search field: Enter searches, Escape clears', async ({ page }) => {
      await openDocs(page, 'components/search-field', { framework });
      const field = page.getByRole('searchbox', { name: 'Search orders' });
      await field.fill('Hatem');
      await field.press('Enter');
      await expect(page.getByText('Searched for “Hatem”')).toBeVisible();
      await field.press('Escape');
      await expect(field).toHaveValue('');
    });

    test('date picker: Alt+Down opens the calendar', async ({ page }) => {
      await openDocs(page, 'components/date-picker', { framework });
      const field = page
        .locator('.ui-field', { hasText: 'Delivery day' })
        .first()
        .locator('input, [role="spinbutton"]')
        .first();
      await field.focus();
      await page.keyboard.press('Alt+ArrowDown');
      const calendar = page.getByRole('dialog');
      await calendar.waitFor();
      await page.keyboard.press('Escape');
      await expect(calendar).toHaveCount(0);
    });

    test('date picker: a date of birth is a year and a month away', async ({
      page,
    }) => {
      await openDocs(page, 'components/date-picker', { framework });
      const field = page
        .locator('.ui-field', { hasText: 'Date of birth' })
        .first();
      await field.getByRole('button').click();
      const calendar = page.getByRole('dialog');
      const year = calendar.getByRole('button', { name: /^year: / });
      // Escape leaves the years, not the calendar.
      await year.click();
      await expect(calendar.locator('.ui-calendar__grid--pick')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(calendar.locator('.ui-calendar__grid--pick')).toHaveCount(0);
      await expect(calendar).toBeVisible();
      await expect(year).toBeFocused();
      await year.click();
      await expect(year).toHaveText(/ – /);
      const back = calendar.getByRole('button', { name: '10 years ago' });
      const target = calendar.getByRole('button', {
        name: '1993',
        exact: true,
      });
      while (!(await target.count())) {
        const shown = await year.innerText();
        await back.click();
        await expect(year).not.toHaveText(shown);
      }
      await expect(year).toHaveText(/1990 – 1999/);
      const { violations } = await new AxeBuilder({ page })
        .include('.ui-date-picker__popover')
        .analyze();
      expect(violations).toEqual([]);
      await target.click();
      await calendar.getByRole('button', { name: 'Aug 1993' }).click();
      await calendar.getByRole('button', { name: /August 14, 1993/ }).click();
      await expect(calendar).toHaveCount(0);
      await field.getByRole('button').click();
      await expect(year).toHaveText(/1993/);
      await expect(calendar.locator('.ui-calendar__day--selected')).toHaveText(
        '14',
      );
    });

    test('right to left: the arrow keys flip in tabs, toolbar and calendar', async ({
      page,
    }) => {
      await openDocs(page, 'components/tabs', { framework });
      const tabs = page.getByRole('tablist', { name: 'الطلب ١٠٤٢' });
      await tabs.getByRole('tab', { name: 'التفاصيل' }).press('ArrowLeft');
      await expect(tabs.getByRole('tab', { name: 'السجل' })).toHaveAttribute(
        'aria-selected',
        'true',
      );

      await openDocs(page, 'components/toolbar', { framework });
      const bar = page.getByRole('toolbar', { name: 'الطلب' });
      await bar.getByRole('button', { name: 'طباعة' }).focus();
      await page.keyboard.press('ArrowLeft');
      await expect(bar.getByRole('button', { name: 'استرداد' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(bar.getByRole('button', { name: 'طباعة' })).toBeFocused();

      await openDocs(page, 'components/calendar', { framework });
      const grid = page.locator('[dir="rtl"] [role="grid"]').first();
      await grid.locator('[tabindex="0"]').first().focus();
      const day = () =>
        page.evaluate(() => document.activeElement?.getAttribute('data-date'));
      const start = (await day())!;
      await page.keyboard.press('ArrowLeft');
      const next = new Date(`${start}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      await expect.poll(day).toBe(next.toISOString().slice(0, 10));
    });

    test('right to left: a chart starts on its first month, the arrows move the way they point', async ({
      page,
    }) => {
      await openDocs(page, 'components/bar-chart', { framework });
      const chart = page.locator('[dir="rtl"] svg[tabindex="0"]').first();
      const tip = page.locator('[dir="rtl"] .ui-chart__tooltip').first();
      await chart.focus();
      await expect(tip).toContainText('يناير');
      await page.keyboard.press('ArrowLeft');
      await expect(tip).toContainText('فبراير');
      await page.keyboard.press('ArrowRight');
      await expect(tip).toContainText('يناير');
      await page.keyboard.press('End');
      await expect(tip).toContainText('يونيو');
      await page.keyboard.press('Home');
      await expect(tip).toContainText('يناير');
    });

    test('select: typing a letter jumps to the option', async ({ page }) => {
      await openDocs(page, 'components/select', { framework });
      const trigger = page.getByRole('button', { name: /City/ }).first();
      await trigger.press('ArrowDown');
      await page.getByRole('listbox').waitFor();
      await page.keyboard.press('g');
      // Typeahead waits a moment for more letters before it moves.
      await expect(page.getByRole('option', { name: 'Giza' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(trigger).toContainText('Giza');
    });

    test('tree: typing a name jumps to it', async ({ page }) => {
      await openDocs(page, 'components/tree', { framework });
      const tree = page.getByRole('tree', { name: 'Menu', exact: true });
      await tree.getByRole('treeitem', { name: 'Mains' }).focus();
      await page.keyboard.press('d');
      await expect(
        tree.getByRole('treeitem', { name: 'Drinks' }),
      ).toBeFocused();
    });

    test('phone field: arrows open the countries, Escape closes them', async ({
      page,
    }) => {
      await openDocs(page, 'components/phone-field', { framework });
      const country = page
        .getByRole('button', { name: /^Country code/ })
        .first();
      await country.press('ArrowDown');
      const list = page.getByRole('listbox');
      await list.waitFor();
      await page.keyboard.press('Escape');
      await expect(list).toHaveCount(0);
      await expect(country).toBeFocused();
    });

    test('code input: typing moves on, Backspace goes back, a whole code fills every box', async ({
      page,
    }) => {
      await openDocs(page, 'components/pin-input', { framework });
      const box = (n: number) =>
        page
          .getByRole('textbox', { name: new RegExp(`^Digit ${n} of`) })
          .first();
      await box(1).focus();
      await page.keyboard.press('4');
      await expect(box(2)).toBeFocused();
      await page.keyboard.press('Backspace');
      await expect(box(1)).toBeFocused();
      // A phone's one-time-code autofill puts the whole code in one box.
      await box(1).fill('123456');
      await expect(box(6)).toHaveValue('6');
    });

    test('language switcher: the menu opens and Escape restores the button', async ({
      page,
    }) => {
      await openDocs(page, 'components/language-switcher', { framework });
      const button = page
        .getByRole('button', { name: 'Language: English' })
        .first();
      await button.press('Enter');
      const menu = page.getByRole('menu');
      await menu.waitFor();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(button).toBeFocused();
    });

    test('app shell: Escape closes the side bar', async ({ page }) => {
      await openDocs(page, 'components/app-shell', { framework });
      const menu = page
        .getByRole('button', { name: 'Menu', exact: true })
        .first();
      await menu.press('Enter');
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    });

    test('context menu: Shift+F10 opens it on the focused item', async ({
      page,
      browserName,
    }) => {
      // Only Chromium turns a scripted Shift+F10 into a contextmenu event; macOS has no such key.
      test.skip(
        browserName !== 'chromium',
        'Shift+F10 is not synthesized here',
      );
      await openDocs(page, 'components/context-menu', { framework });
      await page.getByText('invoice-1042.pdf').first().focus();
      await page.keyboard.press('Shift+F10');
      const menu = page.getByRole('menu');
      await menu.waitFor();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
    });
  });
}

test('theme builder: preview updates and exports CSS', async ({ page }) => {
  await openDocs(page, 'foundations/theme');
  const input = page.getByRole('textbox', { name: 'Or type a hex' });
  const css = page.locator('.doc-code pre code');
  // The kit as it ships needs no theme file, so there is no CSS until something changes.
  const nothing = page.getByText('Nothing changed yet.');
  await expect(nothing).toBeVisible();

  await input.fill('not-a-colour');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(nothing).toBeVisible();

  await input.fill('#0f766e');
  await expect(css).toContainText('--ui-');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download theme.css' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('okaapi-theme.css');
  expect(await readFile(await file.path(), 'utf8')).toBe(
    await css.textContent(),
  );
});

test('home hero: drag turns the floor, a tap sends a ripple', async ({
  page,
}) => {
  // Playwright runs with reduced motion on; this test needs it off first.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDocs(page, '');
  await expect(
    page.getByRole('heading', { name: /Playground|Change anything/ }),
  ).toHaveCount(0);
  const stage = page.locator('.doc-ripple__stage');
  const box = (await stage.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.7);
  await expect(page.locator('.doc-ripple__wave')).toHaveCount(1);
  // The wave removes itself when it has run out.
  await expect(page.locator('.doc-ripple__wave')).toHaveCount(0);

  // A drag turns the floor freely.
  const world = page.locator('.doc-ripple__world');
  const before = await world.evaluate((el) =>
    el.style.getPropertyValue('--rz'),
  );
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.9);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, {
    steps: 5,
  });
  await page.mouse.up();
  expect(
    await world.evaluate((el) => el.style.getPropertyValue('--rz')),
  ).not.toBe(before);

  // Reduced motion: the scene is still, and a touch sends nothing.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await expect(page.locator('.doc-ripple__wave')).toHaveCount(0);
});

test('home hero: pointing at a dot of the fan names a component, a click opens it', async ({
  page,
}) => {
  await openDocs(page, '');
  const stage = page.locator('.doc-ripple__stage');
  const box = (await stage.boundingBox())!;
  // The fan is a canvas: sweep over it until something is under the pointer.
  let path: string | null = null;
  sweep: for (let y = 0.25; y < 0.6; y += 0.02) {
    for (let x = 0.2; x < 0.8; x += 0.02) {
      await page.mouse.move(box.x + box.width * x, box.y + box.height * y);
      path = await stage.evaluate(
        (el) =>
          new Promise<string | null>((done) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => done(el.getAttribute('data-hot'))),
            ),
          ),
      );
      if (path) break sweep;
    }
  }
  expect(path).toMatch(/^\/components\//);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
});

test('page header: the import strip copies, and folds long code', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDocs(page, 'components/button');
  const strip = page.locator('.doc-hero .doc-code--strip');
  await expect(strip).toContainText(
    "import { ButtonComponent } from '@okaapi-ui/angular';",
  );
  await expect(page.getByText('Copy page as Markdown')).toHaveCount(0);
  if (browserName === 'chromium') {
    await strip.getByRole('button', { name: 'Copy' }).click();
    await expect(strip.getByRole('button', { name: 'Copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "import { ButtonComponent } from '@okaapi-ui/angular';",
    );
  }

  // The HTML tabs need nine lines: three show until asked for.
  await openDocs(page, 'components/tabs', { framework: 'html' });
  const more = strip.getByRole('button', { name: /^Show all/ });
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  const lines = () =>
    strip.locator('code').evaluate((el) => el.textContent!.split('\n').length);
  await expect.poll(lines).toBe(3);
  await more.click();
  await expect.poll(lines).toBeGreaterThan(3);
  await expect(
    strip.getByRole('button', { name: 'Show less' }),
  ).toHaveAttribute('aria-expanded', 'true');
});

test('conformance report: the filter shows what it says, in English and in Arabic', async ({
  page,
}) => {
  await openDocs(page, 'accessibility/conformance');
  const rows = page.locator('.doc-table tbody tr');
  await expect(rows).toHaveCount(55);
  const supported = page.getByRole('radio', { name: 'Supported 38' });
  await supported.check();
  await expect(rows).toHaveCount(38);
  await expect(page.getByRole('status')).toHaveText('38 of 55 criteria shown');
  // Radio buttons underneath: the arrow keys move on.
  await supported.press('ArrowRight');
  await expect(rows).toHaveCount(10);

  await page.getByRole('link', { name: 'اقرأ هذا التقرير بالعربية' }).click();
  await expect(
    page.getByRole('heading', { name: 'ما لا ندعمه بعد' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'At a glance' })).toHaveCount(
    0,
  );
  await page.getByRole('link', { name: 'Read this report in English' }).click();
  await expect(
    page.getByRole('heading', { name: 'What we don’t, yet' }),
  ).toBeVisible();
});

// The integration pages of 0.1: their addresses are in search engines and bookmarks.
for (const [from, to] of [
  ['integrations/angular', 'components/text-field'],
  ['integrations/react', 'components/text-field'],
  ['integrations/vue', 'getting-started'],
])
  test(`${from} sends the reader to ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`/${to}/?$`));
    await expect(page.locator('main h1')).toBeVisible();
  });

test('header: the version of the framework picked, linked to its changelog', async ({
  page,
}) => {
  await openDocs(page, 'components/button', { framework: 'vue' });
  const link = page.getByRole('link', {
    name: /^v\d+\.\d+\.\d+ ?: what changed in Okaapi for Vue$/,
  });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', /packages\/vue\/CHANGELOG\.md$/);
});

test('works with: the code of one library, in the framework picked', async ({
  page,
}) => {
  await openDocs(page, 'components/text-field', { framework: 'react' });
  const lib = page.getByRole('button', { name: 'React Hook Form' });
  await lib.click();
  await expect(lib).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText("{...register('email'").first()).toBeVisible();
  await lib.click();
  await expect(page.getByText("{...register('email'")).toHaveCount(0);
  await openDocs(page, 'components/card');
  await expect(page.getByText('Works with', { exact: true })).toHaveCount(0);
});

// The Angular CDK reads the direction of the page, so each overlay has to read its own.
for (const [route, trigger] of [
  ['date-picker', 'ui-date-picker button'],
  ['menu', '[uimenutrigger], [aria-haspopup="menu"]'],
  ['combobox', '[role="combobox"]'],
  ['select', 'ui-select button'],
  ['phone-field', 'ui-phone-field button'],
  ['popover', '[aria-haspopup="dialog"]'],
] as const)
  test(`${route}: opens right to left in an Arabic part of an English page`, async ({
    page,
  }) => {
    await openDocs(page, `components/${route}`);
    const button = page.locator('main').locator(trigger).first();
    await button.evaluate((el) =>
      el.closest('app-example')?.setAttribute('dir', 'rtl'),
    );
    await button.click();
    await expect(page.locator('.cdk-overlay-pane').first()).toHaveCSS(
      'direction',
      'rtl',
    );
  });

test('colour: the ratio follows the lightness, with motion on', async ({
  page,
}) => {
  // The rest of the suite reduces motion, which hid a ratio read mid-transition.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('foundations/colour/', { waitUntil: 'networkidle' });
  const light = page.getByRole('slider', { name: 'Lightness' });
  await light.fill('62');
  await expect(page.getByText(/62%\): [\d.]+:1, fails 7:1/)).toBeVisible();
  await light.fill('30');
  await expect(page.getByText(/30%\): [\d.]+:1, passes 7:1/)).toBeVisible();
});
