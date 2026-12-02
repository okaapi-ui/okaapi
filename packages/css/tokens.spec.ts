import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUTTON_MIX, CHECKS } from './contrast';
import { BASE } from './theme';

/** Reads every `--ui-*: light-dark(#light, #dark)` token on :root in ui.css. */
const css = readFileSync(join(import.meta.dirname, 'ui.css'), 'utf8');
const rootStart = css.indexOf(':root {');
const root = css.slice(rootStart, css.indexOf('\n}', rootStart));
const tokens = Object.fromEntries(
  [
    ...root.matchAll(
      /--ui-([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/g,
    ),
  ].map(([, name, light, dark]) => [name, { light, dark }]),
) as Record<string, { light: string; dark: string }>;
const theme = (mode: 'light' | 'dark') =>
  Object.fromEntries(Object.entries(tokens).map(([n, v]) => [n, v[mode]]));

describe('design tokens', () => {
  it('reads every token from ui.css', () => {
    expect(Object.keys(tokens).length).toBeGreaterThanOrEqual(22);
  });

  // Text 7:1; borders, focus rings and graphics 3:1; buttons in every state (contrast.ts).
  for (const mode of ['light', 'dark'] as const) {
    const colours = theme(mode);
    it.each(CHECKS.map((c) => [c.name, c] as const))(
      `${mode}: %s`,
      (_, check) => {
        expect(check.ratio(colours, mode)).toBeGreaterThanOrEqual(check.min);
      },
    );
  }

  it('the theme builder starts from the colours in ui.css', () => {
    for (const [name, value] of Object.entries(BASE)) {
      expect(value, name).toEqual(tokens[name]);
    }
  });
});

describe('button states', () => {
  it('ui.css mixes the way contrast.ts measures', () => {
    const pct = (p: number) => `var(--ui-button-shade) ${p * 100}%`;
    expect(css).toMatch(
      /\.ui-button--warning \{\s*--ui-button-shade: light-dark\(#000000, #ffffff\);/,
    );
    for (const v of ['secondary', 'ghost', 'soft']) {
      expect(css).toMatch(
        new RegExp(
          String.raw`\.ui-button--${v} \{[^}]*--ui-button-shade: light-dark\(var\(--ui-button-fg\), #000000\);`,
        ),
      );
    }
    expect(css).toContain(pct(BUTTON_MIX.HOVER));
    expect(css).toContain(pct(BUTTON_MIX.PRESSED));
    expect(css).toMatch(
      new RegExp(
        String.raw`:active::after \{\s*opacity: ${BUTTON_MIX.RIPPLE};`,
      ),
    );
  });
});

describe('spacing utilities', () => {
  const steps = [...css.matchAll(/^ {2}--ui-space-([\d-]+):/gm)].map(
    ([, n]) => n,
  );
  const prefixes = ['p', 'px', 'py', 'pt', 'pb', 'ps', 'pe'];
  const classes = [
    ...prefixes.flatMap((p) => [p, p.replace('p', 'm')]),
    'gap',
    'gap-x',
    'gap-y',
  ];

  it.each(steps)(
    'every padding, margin and gap class exists for step %s',
    (n) => {
      for (const c of classes) {
        expect(css).toContain(`.ui-${c}-${n} {`);
      }
    },
  );
});

describe('grid columns', () => {
  it.each(['', 'sm-', 'md-', 'lg-', 'xl-', '2xl-'])(
    'ui-col-%s1 to 12 exist',
    (bp) => {
      for (let n = 1; n <= 12; n++) {
        expect(css).toContain(`.ui-col-${bp}${n} {`);
      }
    },
  );
});

describe('Tailwind theme', () => {
  const bridge = readFileSync(
    join(import.meta.dirname, 'tailwind.css'),
    'utf8',
  );

  it('maps every colour token to a Tailwind colour', () => {
    const colours = [
      ...css.matchAll(/^ {2}--ui-([\w-]+):\s*(?:light-dark|#|rgb)/gm),
    ]
      .map(([, name]) => name)
      // button-shade is the button's own, not a theme colour.
      .filter((n) => !n.startsWith('shadow') && !n.startsWith('button-'));
    expect(colours.length).toBeGreaterThanOrEqual(25);
    for (const n of colours) {
      expect(bridge).toContain(`--color-${n}: var(--ui-${n});`);
    }
  });

  it('turns Tailwind classes into the kit tokens', async () => {
    const { default: postcss } = await import('postcss');
    const { default: tailwind } = await import('@tailwindcss/postcss');
    const from = join(import.meta.dirname, 'tailwind-check.css');
    const input = `@import 'tailwindcss' source(none);
@import './tailwind.css';
@source inline('p-4 p-0.5 bg-primary text-on-primary rounded-xl rounded-ui head-md z-dialog duration-fast ease-ui shadow-ui font-display md:p-6');`;
    const out = (await postcss([tailwind()]).process(input, { from })).css;
    /** The declarations of one class's rule in the output. */
    const rule = (cls: string) =>
      out.match(new RegExp(String.raw`\.${cls}\s*\{([^}]*)\}`))?.[1] ?? '';
    expect(rule('p-4')).toContain('calc(var(--ui-space-1) * 4)');
    expect(rule('bg-primary')).toContain('var(--ui-primary)');
    expect(rule('text-on-primary')).toContain('var(--ui-on-primary)');
    expect(rule('rounded-xl')).toContain('var(--ui-radius-xl)');
    expect(rule('rounded-ui')).toContain('var(--ui-radius)');
    expect(rule('head-md')).toContain('var(--ui-head-md)');
    expect(rule('z-dialog')).toContain('var(--ui-layer-dialog)');
    expect(rule('duration-fast')).toContain('var(--ui-duration-fast)');
    expect(rule('shadow-ui')).toContain('--ui-shadow');
    expect(out).toContain('@media (width >= 48rem)');
    // The kit itself is in the components layer, so a Tailwind utility wins over it.
    expect(out).toMatch(/@layer components\s*\{[\s\S]*\.ui-button\s*\{/);
  });
});
