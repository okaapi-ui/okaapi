import { describe, expect, it } from 'vitest';
import { CHECKS } from './contrast';
import {
  BASE,
  buildTheme,
  DEFAULTS,
  fromHsl,
  LOCKED_TOKENS,
  measure,
  themeCss,
} from './theme';

/*
 * Rule 6: whatever the builder makes, the kit's rules hold. Every hue in 15° steps, a dark,
 * a middle and a pale brand of each, on neutral greys: every check passes in both themes.
 */
describe('every theme the builder makes passes every check', () => {
  const brands = Array.from({ length: 24 }, (_, i) => i * 15).flatMap((h) =>
    [25, 50, 80].map((l) => fromHsl([h, 85, l])),
  );
  it('72 brands', () => {
    for (const brand of brands) {
      const rows = measure(buildTheme({ ...DEFAULTS, brand }));
      const failing = rows.filter((r) => r.light < r.min || r.dark < r.min);
      expect(failing, brand).toEqual([]);
    }
  });

  it('Okaapi blue keeps its own blue-grey; any other brand gets neutral greys', () => {
    expect(buildTheme(DEFAULTS).light.colours['border']).toBe(
      BASE['border'].light,
    );
    const [r, g, b] =
      buildTheme({ ...DEFAULTS, brand: '#0f766e' })
        .light.colours['border'].slice(1)
        .match(/../g) ?? [];
    expect(r === g && g === b).toBe(true);
  });

  it('never touches the locked colours', () => {
    const t = buildTheme({ ...DEFAULTS, brand: '#d97706' });
    for (const name of LOCKED_TOKENS) {
      expect(t.light.colours[name]).toBe(BASE[name].light);
      expect(t.dark.colours[name]).toBe(BASE[name].dark);
    }
  });
});

describe('theme.css', () => {
  it('is empty for the kit as it ships', () => {
    expect(themeCss(buildTheme(DEFAULTS))).toBe('');
  });

  it('writes one line for one change', () => {
    const css = themeCss(buildTheme({ ...DEFAULTS, radius: 1 }));
    expect(css.match(/^ {2}--ui-/gm)).toHaveLength(1);
    expect(css).toContain('--ui-radius: 1rem;');
  });

  it('keeps the focus ring at its minimum or bigger (rule 4)', () => {
    expect(
      themeCss(buildTheme({ ...DEFAULTS, focusWidth: 1, focusOffset: 0 })),
    ).toBe('');
    const css = themeCss(buildTheme({ ...DEFAULTS, focusWidth: 4 }));
    expect(css).toContain('--ui-focus-width: 4px;');
  });

  it('keeps "more contrast" working when the greys change', () => {
    const css = themeCss(buildTheme({ ...DEFAULTS, brand: '#0f766e' }));
    expect(css).toContain('@media (prefers-contrast: more)');
    expect(css).toContain('--ui-text-muted: var(--ui-text);');
  });

  it('never writes type, spacing or the control size (rules 4 and 5)', () => {
    const css = themeCss(
      buildTheme({
        ...DEFAULTS,
        brand: '#0f766e',
        radius: 1,
        shadow: 'strong',
        speed: 'faster',
        ease: 'linear',
      }),
    );
    expect(css).not.toMatch(
      /--ui-(font|head-|body-|space-|gap|control-height|text-(sm|lg|xl|2xl|3xl):)/,
    );
    // Motion is free (rule 6): speed scales all three durations.
    expect(css).toContain('--ui-duration: 150ms;');
  });

  it('measures the same checks CI runs on ui.css', () => {
    expect(measure(buildTheme(DEFAULTS))).toHaveLength(CHECKS.length);
  });
});
