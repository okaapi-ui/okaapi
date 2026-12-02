/**
 * The theme builder's engine. It turns a brand colour and a few choices into a theme the
 * kit's rules hold for: every colour is worked out and measured against CHECKS
 * (contrast.ts), and the sizes keep their minimums. The docs page draws it; theme.spec.ts
 * proves it for every hue. Not published.
 */
import { CHECKS, type Colours, type Mode, rgb, toHex } from './contrast';

export type Pair = { light: string; dark: string };

/** The colours in ui.css on :root. tokens.spec.ts fails if they drift apart. */
export const BASE: Record<string, Pair> = {
  bg: { light: '#f6f7fb', dark: '#0b1020' },
  surface: { light: '#ffffff', dark: '#151b30' },
  text: { light: '#0b1020', dark: '#f6f7fb' },
  'text-muted': { light: '#454c6e', dark: '#c9cee3' },
  border: { light: '#586087', dark: '#9fa5c0' },
  divider: { light: '#e4e7f2', dark: '#262d48' },
  secondary: { light: '#e4e7f2', dark: '#232a45' },
  'on-secondary': { light: '#0b1020', dark: '#f6f7fb' },
  primary: { light: '#0047cc', dark: '#8fb4ff' },
  'on-primary': { light: '#ffffff', dark: '#0b1020' },
  focus: { light: '#0047cc', dark: '#8fb4ff' },
  highlight: { light: '#dbe6ff', dark: '#1d3a8a' },
  'on-highlight': { light: '#0b1020', dark: '#f6f7fb' },
  danger: { light: '#9a1d1d', dark: '#f2a3a3' },
  'on-danger': { light: '#ffffff', dark: '#0b1020' },
  'danger-soft': { light: '#fdeeee', dark: '#3a1418' },
  success: { light: '#14532d', dark: '#86efac' },
  'on-success': { light: '#ffffff', dark: '#0b1020' },
  'success-soft': { light: '#e3f5e9', dark: '#0f2e1c' },
  warning: { light: '#7a3a0a', dark: '#fcd34d' },
  'on-warning': { light: '#ffffff', dark: '#0b1020' },
  'warning-soft': { light: '#fdf1dc', dark: '#33260a' },
  'chart-1': { light: '#0059ff', dark: '#5c96ff' },
  'chart-2': { light: '#b06a00', dark: '#c48a1a' },
  'chart-3': { light: '#8a4bd6', dark: '#a377e8' },
  'chart-4': { light: '#0b8f6a', dark: '#1fa37c' },
  'chart-muted': { light: '#767fa3', dark: '#7f88ac' },
  'chart-heat-1': { light: '#e4edff', dark: '#22305c' },
  'chart-heat-2': { light: '#b5cfff', dark: '#2a4796' },
  'chart-heat-3': { light: '#7dabff', dark: '#7dabff' },
  'chart-heat-4': { light: '#0047cc', dark: '#aecbff' },
  'chart-heat-5': { light: '#00287a', dark: '#e0eaff' },
  'chart-on-heat-1': { light: '#0b1020', dark: '#f6f7fb' },
  'chart-on-heat-2': { light: '#0b1020', dark: '#f6f7fb' },
  'chart-on-heat-3': { light: '#0b1020', dark: '#0b1020' },
  'chart-on-heat-4': { light: '#f6f7fb', dark: '#0b1020' },
  'chart-on-heat-5': { light: '#f6f7fb', dark: '#0b1020' },
};

/** Made from the brand colour. */
export const BRAND_TOKENS = [
  'primary',
  'on-primary',
  'focus',
  'highlight',
  'on-highlight',
];
/** Made from the grey choice: grounds first, then what sits on them. */
const GROUNDS = ['surface', 'bg', 'secondary'];
const ON_GROUNDS = ['text', 'on-secondary', 'text-muted', 'border', 'divider'];
export const GREY_TOKENS = [...GROUNDS, ...ON_GROUNDS];
/** Never made: one meaning each (rule 3), and chart colours tuned for colour blindness. */
export const LOCKED_TOKENS = Object.keys(BASE).filter(
  (t) => !BRAND_TOKENS.includes(t) && !GREY_TOKENS.includes(t),
);

export type Shadow = 'none' | 'soft' | 'okaapi' | 'strong';
export type Speed = 'slower' | 'okaapi' | 'faster';
export type Ease = 'okaapi' | 'even' | 'linear';

export interface Settings {
  brand: string;
  /** rem */
  radius: number;
  shadow: Shadow;
  speed: Speed;
  ease: Ease;
  /** px */
  focusWidth: number;
  focusOffset: number;
}

export const DEFAULTS: Settings = {
  brand: '#0059ff',
  radius: 0.5,
  shadow: 'okaapi',
  speed: 'okaapi',
  ease: 'okaapi',
  focusWidth: 3,
  focusOffset: 2,
};

/** Rule 4: the focus ring can grow, never shrink. */
export const MINIMUMS = { focusWidth: 3, focusOffset: 2 } as const;

/*
 * Not settings at all: type, spacing and the control size (rules 4 and 5). They are what
 * every page is tested with, so the builder never writes them.
 */
export const SHADOWS: Record<Shadow, string> = {
  none: 'none',
  soft: '0 2px 8px var(--ui-shadow-color)',
  okaapi: '0 8px 24px var(--ui-shadow-color)',
  strong: '0 16px 40px var(--ui-shadow-color)',
};
export const SPEEDS: Record<Speed, number> = {
  slower: 1.5,
  okaapi: 1,
  faster: 0.6,
};
export const EASES: Record<Ease, string> = {
  okaapi: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  even: 'cubic-bezier(0.4, 0, 0.2, 1)',
  linear: 'linear',
};
const DURATIONS = { fast: 150, base: 250, slow: 400 };

/** `#abc` or `#aabbcc` (any case) to `#aabbcc`, or null. */
export function normalizeHex(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/^#?/, '#');
  if (/^#[0-9a-f]{6}$/.test(t)) return t;
  if (/^#[0-9a-f]{3}$/.test(t))
    return '#' + [...t.slice(1)].map((c) => c + c).join('');
  return null;
}

/** Keeps a setting inside what the builder offers. */
export function clampSettings(s: Settings): Settings {
  return {
    ...s,
    radius: Math.min(1.5, Math.max(0, s.radius)),
    focusWidth: Math.max(MINIMUMS.focusWidth, s.focusWidth),
    focusOffset: Math.max(MINIMUMS.focusOffset, s.focusOffset),
  };
}
type Hsl = [h: number, s: number, l: number];

export function toHsl(hex: string): Hsl {
  const [r, g, b] = rgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === r
      ? (g - b) / d + (g < b ? 6 : 0)
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

export function fromHsl([h, s, l]: Hsl): string {
  const sat = s / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) =>
    light - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return toHex([f(0), f(8), f(4)].map((c) => c * 255));
}

const STEP = 0.5;

/** Every check that reads `tokens` and nothing outside `known`. */
function checksFor(tokens: string[], known: Set<string>) {
  return CHECKS.filter(
    (c) =>
      c.uses.some((u) => tokens.includes(u)) &&
      c.uses.every((u) => known.has(u)),
  );
}

function passes(c: Colours, mode: Mode, checks: typeof CHECKS): boolean {
  return checks.every((check) => check.ratio(c, mode) >= check.min);
}

/**
 * Moves `tokens` (all set to one colour) along lightness from `start` in `direction` until
 * every check on them passes; lightness 0 or 100 always does, black or white on the kit's
 * grounds.
 */
function walk(
  c: Colours,
  mode: Mode,
  tokens: string[],
  known: Set<string>,
  start: Hsl,
  direction: 1 | -1,
): number {
  const checks = checksFor(tokens, known);
  for (let l = start[2]; l >= 0 && l <= 100; l += STEP * direction) {
    const colour = fromHsl([start[0], start[1], l]);
    for (const t of tokens) c[t] = colour;
    if (passes(c, mode, checks)) return l;
  }
  const end = direction < 0 ? 0 : 100;
  for (const t of tokens) c[t] = fromHsl([start[0], start[1], end]);
  return end;
}

export interface ModeResult {
  colours: Colours;
}

/** Light: darker is away from the ground for text, lighter is away for grounds. Dark: the reverse. */
const away = (mode: Mode, ground: boolean): 1 | -1 =>
  (mode === 'light') === ground ? 1 : -1;

function isDefaultColour(s: Settings) {
  return s.brand === DEFAULTS.brand;
}

export function buildMode(s: Settings, mode: Mode): ModeResult {
  const c: Colours = Object.fromEntries(
    Object.entries(BASE).map(([n, v]) => [n, v[mode]]),
  );
  const brand = toHsl(s.brand);
  const known = new Set(LOCKED_TOKENS);

  // Okaapi's blue-grey belongs to Okaapi's blue. With any other brand the greys turn
  // neutral, so they never clash with it.
  if (isDefaultColour(s)) {
    GREY_TOKENS.forEach((t) => known.add(t));
  } else {
    for (const t of [...GROUNDS, ...ON_GROUNDS]) {
      const tint: Hsl = [0, 0, toHsl(c[t])[2]];
      known.add(t);
      // The light surface stays white.
      if (t === 'surface' && mode === 'light') continue;
      walk(c, mode, [t], known, tint, away(mode, GROUNDS.includes(t)));
    }
    // A ground was set before the text on it was known. With every grey known, push each
    // ground further away where text on it (a pressed button, say) still falls short:
    // a ground moving away from its text only raises every ratio on it.
    for (const t of GROUNDS) {
      if (t === 'surface' && mode === 'light') continue;
      walk(c, mode, [t], known, toHsl(c[t]), away(mode, true));
    }
  }

  // Primary and its focus ring: white text on it in light, ink in dark.
  const primary = ['primary', 'focus'];
  primary.forEach((t) => known.add(t));
  known.add('on-primary');
  if (!isDefaultColour(s)) {
    walk(c, mode, primary, known, brand, away(mode, false));
  }

  // Highlight: a pale tint (light) or a deep shade (dark) of the brand, for selected rows.
  known.add('highlight');
  known.add('on-highlight');
  if (!isDefaultColour(s)) {
    const start: Hsl =
      mode === 'light'
        ? [brand[0], Math.min(brand[1], 90), 92]
        : [brand[0], Math.min(brand[1], 65), 32];
    walk(c, mode, ['highlight'], known, start, away(mode, true));
  }
  return { colours: c };
}

export interface Theme {
  settings: Settings;
  light: ModeResult;
  dark: ModeResult;
}

export function buildTheme(settings: Settings): Theme {
  const s = clampSettings(settings);
  return {
    settings: s,
    light: buildMode(s, 'light'),
    dark: buildMode(s, 'dark'),
  };
}

/** Every check in both themes, for the contrast table. */
export function measure(t: Theme) {
  return CHECKS.map((check) => ({
    name: check.name,
    uses: check.uses,
    min: check.min,
    light: check.ratio(t.light.colours, 'light'),
    dark: check.ratio(t.dark.colours, 'dark'),
  }));
}

const ms = (n: number) => `${Math.round(n)}ms`;

/**
 * The :root block for theme.css: only what differs from the kit, so the file stays short and
 * a later kit release still reaches everything left out.
 */
export function themeCss(t: Theme): string {
  const s = t.settings;
  const lines: string[] = [];
  const colour = (name: string) => {
    const [l, d] = [t.light.colours[name], t.dark.colours[name]];
    if (l !== BASE[name].light || d !== BASE[name].dark)
      lines.push(`  --ui-${name}: light-dark(${l}, ${d});`);
  };
  [...BRAND_TOKENS, ...GREY_TOKENS].forEach(colour);

  const set = (name: string, value: string, changed: boolean) => {
    if (changed) lines.push(`  --ui-${name}: ${value};`);
  };
  const d = DEFAULTS;
  set('radius', `${s.radius}rem`, s.radius !== d.radius);
  set('shadow', SHADOWS[s.shadow], s.shadow !== d.shadow);
  set('focus-width', `${s.focusWidth}px`, s.focusWidth !== d.focusWidth);
  set('focus-offset', `${s.focusOffset}px`, s.focusOffset !== d.focusOffset);
  const k = SPEEDS[s.speed];
  set('duration-fast', ms(DURATIONS.fast * k), s.speed !== d.speed);
  set('duration', ms(DURATIONS.base * k), s.speed !== d.speed);
  set('duration-slow', ms(DURATIONS.slow * k), s.speed !== d.speed);
  set('ease', EASES[s.ease], s.ease !== d.ease);

  if (!lines.length) return '';
  let css = `/* Okaapi theme from https://okaapi.dev/foundations/theme/
   Load it after the kit's stylesheet. Every colour here was measured against the kit's
   contrast rules in light and dark. */
:root {
${lines.join('\n')}
}`;
  // "More contrast" in the system settings still wins over the neutral greys.
  const greysChanged = ['text-muted', 'border', 'divider'].some((n) =>
    lines.some((l) => l.startsWith(`  --ui-${n}:`)),
  );
  if (greysChanged) {
    const border = `light-dark(${t.light.colours['border']}, ${t.dark.colours['border']})`;
    css += `
@media (prefers-contrast: more) {
  :root {
    --ui-text-muted: var(--ui-text);
    --ui-border: var(--ui-text);
    --ui-divider: ${border};
  }
}`;
  }
  return css + '\n';
}
