import { ConfigProvider } from 'reka-ui';
import { createApp, createSSRApp, h, nextTick, type Component } from 'vue';
import { Meter } from './actions';
import { Progress } from './components';
import { Calendar, DatePicker, NumberField, RangeCalendar } from './dates';
import { Popover, Tabs } from './disclosure';
import { Menu, Select } from './select';
import { Tree } from './tree';

const html = document.documentElement;
const before = { dir: html.dir, lang: html.lang };
const apps: { unmount(): void }[] = [];

const settle = async () => {
  for (let i = 0; i < 3; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

async function mount(
  component: Component,
  props: Record<string, unknown>,
  slots: Record<string, () => unknown> = {},
  config?: { dir: 'ltr' | 'rtl'; locale: string },
) {
  const el = document.createElement('div');
  document.body.append(el);
  const child = () => h(component, props, slots as never);
  const app = createApp({
    render: () => (config ? h(ConfigProvider, config, child) : child()),
  });
  app.mount(el);
  apps.push({
    unmount() {
      app.unmount();
      el.remove();
    },
  });
  await settle();
  return el;
}

async function setPage(dir: string, lang: string) {
  html.dir = dir;
  html.lang = lang;
  await settle();
}

afterEach(async () => {
  apps.splice(0).forEach((a) => a.unmount());
  await setPage(before.dir, before.lang);
});

const tabs = {
  label: 'Order',
  tabs: ['a', 'b', 'c'].map((id) => ({ id, label: id.toUpperCase() })),
};
const panels = { a: () => 'a', b: () => 'b', c: () => 'c' };

async function left(el: Element) {
  const tab = el.querySelector<HTMLElement>('[role=tab]');
  tab?.focus();
  tab?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
  );
  await settle();
  return document.activeElement?.textContent;
}

describe('the language and direction of the page', () => {
  it('writes dates and numbers in the page language', async () => {
    await setPage('rtl', 'ar-EG');
    const day = { label: 'Day', modelValue: '2026-11-20' };
    expect((await mount(Calendar, day)).textContent).toContain('نوفمبر ٢٠٢٦');
    const stay = { start: '2026-11-20', end: '2026-11-22' };
    expect(
      (await mount(RangeCalendar, { label: 'Stay', modelValue: stay }))
        .textContent,
    ).toContain('نوفمبر ٢٠٢٦');
    expect((await mount(DatePicker, day)).textContent).toContain('٢٠٢٦');
    expect(
      (
        await mount(DatePicker, {
          label: 'Stay',
          selection: 'range',
          modelValue: stay,
        })
      ).textContent,
    ).toContain('٢٠٢٦');
    const number = await mount(NumberField, {
      label: 'Guests',
      modelValue: 12,
    });
    expect(number.querySelector('input')?.value).toBe('١٢');
  });

  it('writes percentages in the page language, live', async () => {
    await setPage('ltr', 'en');
    const progress = await mount(Progress, { label: 'Upload', value: 64 });
    const meter = await mount(Meter, { label: 'Storage', value: 72 });
    expect(progress.querySelector('.ui-progress__value')?.textContent).toBe(
      '64%',
    );
    await setPage('rtl', 'ar-EG');
    expect(progress.textContent).toContain('٦٤');
    expect(meter.textContent).toContain('٧٢');
    expect(
      meter.querySelector('[role=meter]')?.getAttribute('aria-valuetext'),
    ).toContain('٧٢');
  });

  it('turns the arrow keys round in a right-to-left page', async () => {
    expect(await left(await mount(Tabs, tabs, panels))).toBe('C');
    await setPage('rtl', 'ar');
    expect(await left(await mount(Tabs, tabs, panels))).toBe('B');
  });

  it('follows a change while the app is open', async () => {
    await setPage('ltr', 'en');
    const el = await mount(Tabs, tabs, panels);
    const calendar = await mount(Calendar, {
      label: 'Day',
      modelValue: '2026-11-20',
    });
    const number = await mount(NumberField, {
      label: 'Guests',
      modelValue: 12,
    });
    const picker = await mount(DatePicker, {
      label: 'Day',
      modelValue: '2026-11-20',
    });
    await setPage('rtl', 'ar-EG');
    expect(calendar.textContent).toContain('نوفمبر ٢٠٢٦');
    expect(number.querySelector('input')?.value).toBe('١٢');
    expect(picker.textContent).toContain('٢٠٢٦');
    expect(await left(el)).toBe('B');
    await setPage('ltr', 'en');
    expect(calendar.textContent).toContain('November 2026');
  });

  it('gives its direction to the popups', async () => {
    await setPage('rtl', 'ar');
    const items = [{ id: 'a', label: 'A' }];
    const menu = await mount(Menu, { label: 'Actions', items });
    menu
      .querySelector('button')
      ?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
    await settle();
    expect(
      document
        .querySelector('[role=menu]')
        ?.closest('[dir]')
        ?.getAttribute('dir'),
    ).toBe('rtl');
    const popover = await mount(
      Popover,
      {},
      { trigger: () => h('button', 'Open'), default: () => 'Inside' },
    );
    popover.querySelector('button')?.click();
    await settle();
    expect(document.querySelector('.ui-popover')?.getAttribute('dir')).toBe(
      'rtl',
    );
    const tree = await mount(Tree, {
      label: 'Menu',
      nodes: [{ id: 'a', label: 'A' }],
    });
    expect(tree.querySelector('[role=tree]')?.getAttribute('dir')).toBe('rtl');
    const select = await mount(Select, {
      label: 'City',
      options: [{ value: 'a', label: 'A' }],
    });
    expect(
      select.querySelector('.ui-select__trigger')?.getAttribute('dir'),
    ).toBe('rtl');
  });

  it('lets a ConfigProvider win', async () => {
    await setPage('rtl', 'ar-EG');
    const el = await mount(
      Calendar,
      { label: 'Day', modelValue: '2026-11-20' },
      {},
      { dir: 'ltr', locale: 'en-GB' },
    );
    expect(el.textContent).toContain('November 2026');
    expect(el.querySelector('[dir]')?.getAttribute('dir')).toBe('ltr');
  });

  it('reads a lang it does not know as English', async () => {
    await setPage('', 'not_a_lang');
    const el = await mount(Calendar, {
      label: 'Day',
      modelValue: '2026-11-20',
    });
    expect(el.textContent).toContain('November 2026');
  });

  // In browser mode the server renderer brings its own copy of Vue.
  const server = it.skipIf(!navigator.userAgent.includes('jsdom'));
  server('hydrates what the server wrote, then follows the page', async () => {
    const { renderToString } = await import('vue/server-renderer');
    const app = () =>
      createSSRApp({
        render: () => h(Calendar, { label: 'Day', modelValue: '2026-11-20' }),
      });
    await setPage('', '');
    const el = document.createElement('div');
    el.innerHTML = await renderToString(app());
    document.body.append(el);
    await setPage('rtl', 'ar-EG');
    const said: string[] = [];
    const { warn, error } = console;
    console.warn = console.error = (...text) => said.push(text.join(' '));
    const client = app();
    client.mount(el);
    apps.push({
      unmount() {
        client.unmount();
        el.remove();
      },
    });
    await settle();
    console.warn = warn;
    console.error = error;
    expect(said.filter((text) => /hydrat|mismatch/i.test(text))).toEqual([]);
    expect(el.textContent).toContain('نوفمبر ٢٠٢٦');
  });
});
