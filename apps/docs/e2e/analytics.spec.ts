// Analytics: in Europe nothing before Accept, elsewhere on until rejected, and the right events. The published address is served
// from the local build and Google is replaced, so the site needs no test switch.
import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { asksFirst } from '../src/app/shared/europe';

const ORIGIN = 'https://okaapi.dev';
interface Sent {
  name: string;
  params: Record<string, string | number>;
}

const test = base.extend<{
  google: string[];
  open: (path?: string) => Promise<void>;
}>({
  google: async ({ page }, use) => {
    const asked: string[] = [];
    await page.route(/googletagmanager|google-analytics/, (route) => {
      asked.push(route.request().url());
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    });
    await use(asked);
  },
  open: async ({ page, baseURL }, use) => {
    const local = new URL(baseURL ?? '');
    await page.route(`${ORIGIN}/**`, async (route) => {
      const { pathname } = new URL(route.request().url());
      const response = await route.fetch({ url: local.origin + pathname });
      await route.fulfill({ response });
    });
    await use(async (path = '') => {
      await page.goto(ORIGIN + local.pathname + path);
      await expect(page.locator('[ngh]')).toHaveCount(0);
      await expect(page.locator('main h1')).toBeVisible();
    });
  },
});

test.use({ timezoneId: 'Europe/Berlin' });

/** The events handed to gtag so far. */
async function sent(page: Page, name?: string): Promise<Sent[]> {
  const all: Sent[] = await page.evaluate(() =>
    (
      ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ??
        []) as ArrayLike<unknown>[]
    )
      .map((a) => Array.from(a))
      .filter(([type]) => type === 'event')
      .map(([, event, params]) => ({
        name: event as string,
        params: params as Record<string, string | number>,
      })),
  );
  return name ? all.filter((e) => e.name === name) : all;
}

const accept = (page: Page) =>
  page.getByRole('button', { name: 'Accept', exact: true }).click();
const privacy = (page: Page) =>
  page
    .getByRole('navigation', { name: 'Docs' })
    .getByRole('button', { name: 'Privacy' });
const banner = (page: Page) =>
  page.getByRole('region', { name: 'Help us improve these docs?' });

test('localhost: no question and nothing sent', async ({ page, google }) => {
  await page.goto('components/button');
  await expect(page.locator('[ngh]')).toHaveCount(0);
  await expect(banner(page)).toHaveCount(0);
  expect(google).toEqual([]);
});

test('nothing reaches Google before Accept or after Reject', async ({
  page,
  google,
  open,
}) => {
  await open('components/button');
  await expect(banner(page)).toBeVisible();
  expect(google).toEqual([]);
  await page.getByRole('button', { name: 'Reject', exact: true }).click();
  await expect(banner(page)).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await page.reload();
  await expect(page.locator('[ngh]')).toHaveCount(0);
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByText('Was this page helpful?')).toHaveCount(0);
  expect(google).toEqual([]);
  expect(await sent(page)).toEqual([]);
});

test('who is asked first', () => {
  for (const zone of [
    'Europe/Dublin',
    'Asia/Nicosia',
    'Atlantic/Canary',
    'UTC',
    'Etc/UTC',
    'CET',
    '',
  ])
    expect(asksFirst(zone), zone).toBe(true);
  for (const zone of ['Africa/Cairo', 'Asia/Riyadh', 'America/New_York'])
    expect(asksFirst(zone), zone).toBe(false);
});

test.describe('outside Europe', () => {
  test.use({ timezoneId: 'Africa/Cairo' });

  test('on without asking', async ({ page, google, open }) => {
    await open('components/button');
    await expect.poll(() => google.length).toBe(1);
    await expect
      .poll(async () => (await sent(page, 'page_view')).length)
      .toBe(1);
    await expect(banner(page)).toHaveCount(0);
    await expect(privacy(page)).toHaveCount(0);
  });
});

test('one view per page, with its own title', async ({
  page,
  google,
  open,
}) => {
  // Wide enough for the "On this page" list.
  await page.setViewportSize({ width: 1800, height: 900 });
  await open('components/button');
  await accept(page);
  await expect.poll(() => google.length).toBe(1);
  await expect.poll(async () => (await sent(page)).length).toBe(1);
  expect((await sent(page))[0]).toMatchObject({
    name: 'page_view',
    params: {
      page_title: 'Button · Okaapi',
      page_group: 'Actions',
      framework: 'angular',
    },
  });
  await page
    .getByRole('navigation', { name: 'On this page' })
    .getByRole('link')
    .first()
    .click();
  await page
    .getByRole('navigation', { name: 'Previous and next page' })
    .getByRole('link', { name: /Next/ })
    .click();
  await expect(page).toHaveTitle('Button group · Okaapi');
  await expect
    .poll(async () => (await sent(page, 'page_view')).map((e) => e.params))
    .toEqual([
      expect.objectContaining({ page_title: 'Button · Okaapi' }),
      expect.objectContaining({ page_title: 'Button group · Okaapi' }),
    ]);
  // The answer stays, and the next visit is counted without asking.
  await page.reload();
  await expect.poll(async () => (await sent(page)).length).toBe(1);
  await expect(banner(page)).toHaveCount(0);
});

test('copy, framework, example and feedback', async ({ page, open }) => {
  await open('components/button');
  await accept(page);
  // The clipboard is replaced: not every browser lets a test write to it.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.resolve();
  });
  await page.getByRole('button', { name: 'Copy' }).first().click();
  await expect
    .poll(async () => (await sent(page, 'code_copy')).map((e) => e.params))
    .toEqual([expect.objectContaining({ item: 'import', method: 'button' })]);

  await page.evaluate(() => {
    const code = document.querySelector('app-example .doc-code code');
    if (code) getSelection()?.selectAllChildren(code);
    document.dispatchEvent(new Event('copy'));
  });
  expect((await sent(page, 'code_copy'))[1].params['method']).toBe('keyboard');
  expect((await sent(page, 'code_copy'))[1].params['item']).not.toBe('other');

  await page.locator('.doc-segment[data-framework="react"]').first().click();
  await expect
    .poll(async () => (await sent(page, 'framework_select')).length)
    .toBe(1);
  expect((await sent(page, 'framework_select'))[0].params['framework']).toBe(
    'react',
  );

  const demo = page.locator('app-example .doc-preview button').first();
  await demo.click();
  await demo.click();
  expect(await sent(page, 'example_use')).toHaveLength(1);

  const row = page.getByRole('group', { name: 'Was this page helpful?' });
  await row.getByRole('button', { name: 'No' }).click();
  await expect(row.getByRole('status')).toHaveText('Thank you.');
  await expect(row.getByRole('status')).toBeFocused();
  expect((await sent(page, 'page_feedback'))[0].params['helpful']).toBe('no');

  // A saved framework is not a new choice.
  await page.reload();
  await expect.poll(async () => (await sent(page)).length).toBe(1);
  expect((await sent(page))[0].params['framework']).toBe('react');
});

test('searches: found, not found and private', async ({ page, open }) => {
  await open('getting-started');
  await accept(page);
  const search = async (text: string, key: string) => {
    await page.getByRole('button', { name: /Search pages/ }).click();
    const field = page.getByRole('combobox', { name: 'Search pages' });
    await field.fill(text);
    await field.press(key);
    await expect(field).toHaveCount(0);
  };
  await search('zzzz', 'Escape');
  await search('hatem@example.com', 'Escape');
  await search('', 'Escape');
  await search('Tooltip', 'Enter');
  await expect(page).toHaveURL(/tooltip/);
  await expect
    .poll(async () => (await sent(page, 'search')).map((e) => e.params))
    .toEqual([
      expect.objectContaining({
        search_term: 'zzzz',
        result_count: 0,
        picked: 'none',
        search_area: 'pages',
      }),
      expect.objectContaining({
        search_term: 'tooltip',
        picked: '/components/tooltip',
      }),
    ]);
});

test('icon search, theme download and an unknown address', async ({
  page,
  open,
}) => {
  await open('no/such/page');
  await accept(page);
  await page.reload();
  await open('no/such/page');
  await expect
    .poll(async () => (await sent(page, 'page_not_found')).length)
    .toBe(1);
  expect((await sent(page, 'page_not_found'))[0].params['requested_path']).toBe(
    '/no/such/page',
  );

  await open('foundations/icons');
  await page.locator('#icon-find').fill('trash');
  await expect.poll(async () => (await sent(page, 'search')).length).toBe(1);
  expect((await sent(page, 'search'))[0].params).toMatchObject({
    search_term: 'trash',
    search_area: 'icons',
  });

  await open('foundations/theme');
  await page.locator('#brand-hex').fill('#123456');
  await page.getByRole('button', { name: 'Download theme.css' }).click();
  expect((await sent(page, 'theme_download'))[0].params['preset']).toBe(
    'custom',
  );
});

test('changing your mind in the popup removes the cookies', async ({
  page,
  context,
  open,
}) => {
  await open('components/button');
  await banner(page).getByRole('button', { name: 'Privacy' }).click();
  const popup = page.getByRole('dialog', { name: 'Privacy' });
  await popup.getByRole('button', { name: 'Accept analytics' }).click();
  await expect(popup.getByRole('status')).toHaveText('You accepted analytics.');
  await expect(popup.getByRole('status')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(popup).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await context.addCookies([
    { name: '_ga', value: '1', url: ORIGIN },
    { name: '_ga_4V3ET1B88J', value: '1', url: ORIGIN },
  ]);
  await privacy(page).click();
  await popup.getByRole('button', { name: 'Reject analytics' }).click();
  await expect
    .poll(async () => (await context.cookies(ORIGIN)).map((c) => c.name))
    .toEqual([]);
  await expect(popup).toHaveCount(0);
  await expect.poll(() => sent(page)).toEqual([]);
  await privacy(page).click();
  await expect(popup.getByRole('status')).toHaveText('You rejected analytics.');
});

test('phone: the popup opens from the menu and focus comes back to it', async ({
  page,
  open,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open('components/button');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.click();
  await page
    .getByRole('navigation', { name: 'Docs' })
    .getByRole('button', { name: 'Privacy' })
    .click();
  await expect(page.getByRole('dialog', { name: 'Privacy' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Contents' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});

for (const theme of ['light', 'dark'])
  test(`axe: the question and the feedback row, ${theme}`, async ({
    page,
    open,
  }) => {
    await page.addInitScript(
      (t) => localStorage.setItem('okaapi:theme', t),
      theme,
    );
    await page.setViewportSize({ width: 320, height: 800 });
    await open('components/button');
    await expect(banner(page)).toBeVisible();
    const check = async (part: string) => {
      const { violations } = await new AxeBuilder({ page })
        .include(part)
        .setLegacyMode()
        .analyze();
      expect(violations).toEqual([]);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    };
    await check('.doc-consent');
    await banner(page).getByRole('button', { name: 'Privacy' }).click();
    await expect(page.getByRole('dialog', { name: 'Privacy' })).toBeVisible();
    await check('[role="dialog"]');
    await page.keyboard.press('Escape');
    await accept(page);
    await expect(page.getByText('Was this page helpful?')).toBeVisible();
    await check('.doc-feedback');
  });

test('the About window: opened, its language and the chapters read', async ({
  page,
  open,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open('components/button');
  await accept(page);
  await page.getByRole('button', { name: 'Hatem Ahmad' }).click();
  const about = page.getByRole('dialog', { name: 'About Okaapi' });
  await about.getByRole('button', { name: 'Next: Why an okapi?' }).click();
  await about.getByRole('button', { name: /عربي/ }).click();
  const items = async (name: string) =>
    (await sent(page, name)).map((e) => e.params['item']);
  expect(await sent(page, 'about_open')).toHaveLength(1);
  await expect.poll(() => items('about_chapter')).toEqual(['Why an okapi?']);
  await expect.poll(() => items('about_language')).toEqual(['ar']);
});

test('the YouTube playlist link in the header is counted, and fits', async ({
  page,
  open,
}) => {
  await page.route('https://www.youtube.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  );
  await open();
  await accept(page);
  const link = page
    .getByRole('banner')
    .getByRole('link', { name: 'Okaapi video guide on YouTube' });
  // Phones, both sides of the desktop header's breakpoint, and wide.
  for (const width of [320, 390, 1280, 1400]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(link).toBeInViewport({ ratio: 1 });
    // On the header's one row, not wrapped under it.
    const offCentre = await link.evaluate((el) => {
      const middle = (e: Element) => {
        const { top, height } = e.getBoundingClientRect();
        return top + height / 2;
      };
      return Math.abs(middle(el) - middle(el.closest('header') ?? el));
    });
    expect(offCentre).toBeLessThan(2);
  }
  await link.click();
  const events = await sent(page, 'youtube_open');
  expect(events).toHaveLength(1);
  expect(events[0].params['item']).toBe('playlist');
});
