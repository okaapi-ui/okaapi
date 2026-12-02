/**
 * The contrast rules, in one place: tokens.spec.ts holds ui.css to them in CI, and the theme
 * builder holds every theme it makes to the same list. Not published; the docs import it.
 */

export type Mode = 'light' | 'dark';
/** Token name (without --ui-) to a #rrggbb colour, for one theme. */
export type Colours = Record<string, string>;

export function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

export function toHex(channels: number[]): string {
  return (
    '#' +
    channels
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

/** color-mix(in srgb, a, b p) for opaque colours. */
export function mix(a: string, b: string, p: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((v, i) => v * (1 - p) + y[i] * p));
}

/** WCAG 2.x relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex)
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export interface Check {
  /** What a person reads in the contrast table. */
  name: string;
  /** The tokens the check reads; a theme builder solves a token against the checks that use it. */
  uses: string[];
  min: number;
  ratio(c: Colours, mode: Mode): number;
}

// Small text needs 7:1; borders, focus rings and large text need 3:1.
const PAIRS: [fg: string, bg: string, min: number, name?: string][] = [
  ['text', 'bg', 7],
  ['text', 'surface', 7],
  ['text-muted', 'surface', 7],
  ['on-primary', 'primary', 7],
  ['on-secondary', 'secondary', 7],
  ['on-danger', 'danger', 7],
  ['on-highlight', 'highlight', 7],
  ['danger', 'surface', 7],
  ['danger', 'danger-soft', 7],
  ['on-success', 'success', 7],
  ['success', 'success-soft', 7],
  ['on-warning', 'warning', 7],
  ['warning', 'warning-soft', 7],
  ['text-muted', 'bg', 7],
  ['primary', 'bg', 7, 'Links: primary on the page'],
  // Alert and toast: body text on the soft tones.
  ['text', 'success-soft', 7],
  ['text', 'warning-soft', 7],
  ['text', 'danger-soft', 7],
  ['border', 'surface', 3],
  ['border', 'bg', 3],
  ['focus', 'bg', 3, 'Focus ring on the page'],
  ['focus', 'surface', 3, 'Focus ring on a surface'],
  // Graphics: the info icon on its fill, the progress fill on its track, a switch knob.
  ['primary', 'highlight', 3],
  ['primary', 'secondary', 3],
  // Chart lines.
  ['chart-1', 'surface', 3],
  ['chart-2', 'surface', 3],
  ['chart-3', 'surface', 3],
  ['chart-4', 'surface', 3],
  ['chart-muted', 'surface', 3],
  // The number in a heatmap cell.
  ['chart-on-heat-1', 'chart-heat-1', 7],
  ['chart-on-heat-2', 'chart-heat-2', 7],
  ['chart-on-heat-3', 'chart-heat-3', 7],
  ['chart-on-heat-4', 'chart-heat-4', 7],
  ['chart-on-heat-5', 'chart-heat-5', 7],
];

/*
 * Buttons, as ui.css paints them: hover mixes 10% of the shade into the ground, pressed 18%,
 * and the ripple 8% more on top. The shade moves away from the label: black or white for
 * filled buttons, the label itself in light for the pale ones and black in dark.
 */
const HOVER = 0.1;
const PRESSED = 0.18;
const RIPPLE = 0.08;
type Shade = 'away' | 'fg-then-black' | 'fg';
const shadeOf = (shade: Shade, fg: string, mode: Mode) =>
  shade === 'fg' || (shade === 'fg-then-black' && mode === 'light')
    ? fg
    : shade === 'away' && mode === 'dark'
      ? '#ffffff'
      : '#000000';

const BUTTONS: [name: string, ground: string, fg: string, shade: Shade][] = [
  ['Primary', 'primary', 'on-primary', 'away'],
  ['Danger', 'danger', 'on-danger', 'away'],
  ['Success', 'success', 'on-success', 'away'],
  ['Warning', 'warning', 'on-warning', 'away'],
  ['Secondary', 'secondary', 'on-secondary', 'fg-then-black'],
  ['Soft', 'highlight', 'on-highlight', 'fg-then-black'],
  ['Plain, on the page', 'bg', 'text', 'fg'],
  ['Plain, on a surface', 'surface', 'text', 'fg'],
];

function buttonChecks(): Check[] {
  const out: Check[] = [];
  for (const [name, ground, fg, shade] of BUTTONS) {
    const states: [string, (g: string, s: string) => string][] = [
      ['hover', (g, s) => mix(g, s, HOVER)],
      ['pressed', (g, s) => mix(mix(g, s, PRESSED), s, RIPPLE)],
    ];
    for (const [state, paint] of states) {
      out.push({
        name: `${name} button, ${state}`,
        uses: [ground, fg],
        min: 7,
        ratio: (c, mode) =>
          contrast(c[fg], paint(c[ground], shadeOf(shade, c[fg], mode))),
      });
    }
  }
  // Ghost: hover is the secondary ground, pressed mixes the shade into it.
  out.push({
    name: 'Ghost button, hover',
    uses: ['secondary', 'text'],
    min: 7,
    ratio: (c) => contrast(c['text'], c['secondary']),
  });
  out.push({
    name: 'Ghost button, pressed',
    uses: ['secondary', 'text'],
    min: 7,
    ratio: (c, mode) => {
      const s = shadeOf('fg-then-black', c['text'], mode);
      return contrast(c['text'], mix(mix(c['secondary'], s, HOVER), s, RIPPLE));
    },
  });
  // Outline: fills with primary under on-primary text on hover and press.
  out.push({
    name: 'Outline button, pressed',
    uses: ['primary', 'on-primary'],
    min: 7,
    ratio: (c, mode) => {
      const s = shadeOf('away', '', mode);
      return contrast(
        c['on-primary'],
        mix(mix(c['primary'], s, PRESSED), s, RIPPLE),
      );
    },
  });
  return out;
}

export const CHECKS: Check[] = [
  ...PAIRS.map(([fg, bg, min, name]): Check => ({
    name: name ?? `${fg} on ${bg}`,
    uses: [fg, bg],
    min,
    ratio: (c) => contrast(c[fg], c[bg]),
  })),
  ...buttonChecks(),
];

/** The mix steps ui.css must use for the button checks above to hold. */
export const BUTTON_MIX = { HOVER, PRESSED, RIPPLE };
