import {
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  NgZone,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { DocsSettings } from '../shared/docs-settings';
import { COMPONENT_GROUPS } from '../shared/nav';

type Point = [number, number];
interface Hot {
  kind: 'dot' | 'name';
  label: string;
  group: number;
  path: string;
  p: Point;
}
interface Blade {
  outline: Point[];
  dots: Hot[];
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const hex = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const q = hex(b);
  return `rgb(${hex(a)
    .map((v, i) => Math.round(lerp(v, q[i], t)))
    .join()})`;
};

const INK = '#0b1020';
const PAPER = '#f6f7fb';
const BLUE = '#0059ff';
const TINT = '#8fb4ff';
/** The logo's colours, outside layer first. */
const LIGHT = [
  BLUE,
  '#ffffff',
  INK,
  '#ffffff',
  BLUE,
  '#ffffff',
  INK,
  BLUE,
  '#ffffff',
  '#dc4b4b',
];
const DARK = [
  '#5c96ff',
  '#1a2444',
  PAPER,
  '#1a2444',
  '#5c96ff',
  '#1a2444',
  PAPER,
  '#5c96ff',
  '#1a2444',
  '#f06a6a',
];
/** A dot's colour on each layer colour. */
const DOT: Record<string, string> = {
  '#ffffff': BLUE,
  [PAPER]: BLUE,
  '#1a2444': TINT,
  '#5c96ff': INK,
  '#f06a6a': INK,
};

/** The closed logo is a square of 2 × HALF; all layers share its bottom right corner. */
const HALF = 150;
/** Every open blade is a drop of this radius. */
const BLADE = 101;
/** How far past each blade's end its name sits, so neighbours do not touch. */
const NAME_AT = [56, 64, 36, 80, 34, 80, 34, 80, 64, 56];
/** One cycle in seconds: opens, stays open, closes into the logo. */
const CYCLE = 14;
/** A tap moves less than this, in px; more is a drag. */
const TAP = 6;
const S = Math.SQRT1_2;
/** How high over the floor the view starts, in degrees of tilt. */
const RX = 66;

const TOTAL = COMPONENT_GROUPS.reduce((n, g) => n + g.links.length, 0);
/** One layer of the logo per group, as thick as the group is big. */
const LAYERS = COMPONENT_GROUPS.map((g, i, all) => {
  const before = all.slice(0, i).reduce((n, x) => n + x.links.length, 0);
  return { ...g, r: HALF * (1 - (0.9 * before) / TOTAL) };
});

/** The logo's drop: round, with one sharp corner at the bottom right. */
const drop = (r: number): Point[] => {
  const o: Point[] = [];
  for (let k = 0; k <= 30; k++) {
    const a = (k / 30) * 1.5 * Math.PI;
    o.push([HALF - r + r * Math.cos(a), -HALF + r + r * Math.sin(a)]);
  }
  o.push([HALF, -HALF]);
  return o;
};

const inside = (q: Point, pts: Point[]) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = [pts[i], pts[j]];
    if (
      a[1] > q[1] !== b[1] > q[1] &&
      q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      c = !c;
  }
  return c;
};

/**
 * The library as a swatch fan: the logo's layers are the component groups, as thick as the group is
 * big, and each dot is a component. They turn on the logo's sharp corner, show their names, and close
 * into the logo again. Drag to turn it all the way round: from behind it reads right to left. Point
 * at a dot to read its name, tap it to open its page; tap the floor to send a ripple.
 * Decorative (aria-hidden): every page is also in the side bar.
 */
@Component({
  selector: 'app-home-fan',
  template: `
    <div class="doc-ripple" aria-hidden="true">
      <div
        #stage
        class="doc-ripple__stage"
        [class.doc-ripple__stage--dragging]="dragging()"
        [class.doc-ripple__stage--hot]="hotPath()"
        [attr.data-hot]="hotPath()"
        (pointerdown)="down($event)"
        (pointermove)="move($event)"
        (pointerup)="up($event)"
        (pointercancel)="up(null)"
        (pointerleave)="leave($event)"
      >
        <div #world class="doc-ripple__world">
          <div class="doc-ripple__grid"></div>
          <div class="doc-ripple__floor"></div>
          @for (i of rings; track i) {
            <span class="doc-ripple__ring" [style.--i]="i"></span>
          }
          @for (w of waves(); track w.id) {
            <span
              class="doc-ripple__wave"
              [style.--x]="w.x"
              [style.--y]="w.y"
            ></span>
          }
        </div>
        <canvas #canvas class="doc-fan"></canvas>
      </div>
      <p class="doc-fan__caption">{{ caption() }}</p>
    </div>
  `,
})
export class HomeFanComponent {
  protected readonly rings = [0, 1, 2, 3, 4, 5];
  protected readonly waves = signal<{ id: number; x: number; y: number }[]>([]);
  protected readonly dragging = signal(false);
  protected readonly caption = signal('');
  /** The page under the pointer, if any. */
  protected readonly hotPath = signal<string | null>(null);

  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly settings = inject(DocsSettings);
  private readonly doc = inject(DOCUMENT);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly world = viewChild.required<ElementRef<HTMLElement>>('world');
  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  /** Set in the browser, before the first drawing. */
  private still!: MediaQueryList;
  private osDark!: MediaQueryList;

  private yaw = 0;
  private pitch = 2;
  private vx = 0;
  private vy = 0;
  private time = 0;
  private before = 0;
  /** How far each blade has come forward, 0 to 1. */
  private readonly lift = LAYERS.map(() => 0);
  private start: Point | null = null;
  private last: Point = [0, 0];
  private moved = false;
  private touch = false;
  /** Where the pointer is over the stage, in px, or null. */
  private at: Point | null = null;
  private hot: Hot | null = null;
  private dirty = true;
  private shown = true;
  private frame = 0;
  private waveId = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    effect(() => {
      this.settings.theme();
      this.dirty = true;
    });
    afterNextRender(() =>
      this.zone.runOutsideAngular(() => {
        this.still = matchMedia('(prefers-reduced-motion: reduce)');
        this.osDark = matchMedia('(prefers-color-scheme: dark)');
        const redraw = () => (this.dirty = true);
        const seen = new IntersectionObserver(([e]) => {
          this.shown = e.isIntersecting;
        });
        const sized = new ResizeObserver(redraw);
        seen.observe(this.stage().nativeElement);
        sized.observe(this.stage().nativeElement);
        this.osDark.addEventListener('change', redraw);
        // The names are drawn with the kit's font: draw again once it is here.
        this.doc.fonts?.ready.then(redraw);
        this.turnFloor();
        this.frame = requestAnimationFrame(this.tick);
        destroy.onDestroy(() => {
          cancelAnimationFrame(this.frame);
          seen.disconnect();
          sized.disconnect();
          this.osDark.removeEventListener('change', redraw);
        });
      }),
    );
  }

  protected down(e: PointerEvent): void {
    if (e.button !== 0) return;
    // Keep focus out of the decorative scene.
    e.preventDefault();
    this.start = this.last = [e.clientX, e.clientY];
    this.moved = false;
    this.touch = e.pointerType === 'touch';
    this.vx = this.vy = 0;
  }

  protected move(e: PointerEvent): void {
    this.point(e);
    if (!this.start) return;
    if (!this.moved) {
      if (
        Math.hypot(e.clientX - this.start[0], e.clientY - this.start[1]) < TAP
      )
        return;
      this.moved = true;
      this.dragging.set(true);
      this.setHot(null);
      this.stage().nativeElement.setPointerCapture(e.pointerId);
    }
    this.vx = (e.clientX - this.last[0]) * 0.4;
    this.vy = (e.clientY - this.last[1]) * 0.3;
    this.turn(this.vx, this.vy);
    this.last = [e.clientX, e.clientY];
  }

  protected up(e: PointerEvent | null): void {
    const tap = this.start && !this.moved && e;
    this.start = null;
    this.dragging.set(false);
    if (!tap) return;
    const was = this.hot;
    this.point(e);
    this.draw();
    const now = this.hot as Hot | null;
    // A finger has no hover: the first tap names the dot, the second opens it.
    if (now && (!this.touch || was?.path === now.path))
      this.zone.run(() => this.router.navigateByUrl(now.path));
    else if (!now) this.ripple(e);
  }

  protected leave(e: PointerEvent): void {
    if (e.pointerType === 'touch') return;
    this.at = null;
    this.dirty = true;
  }

  private point(e: PointerEvent): void {
    const r = this.stage().nativeElement.getBoundingClientRect();
    this.at = [e.clientX - r.left, e.clientY - r.top];
    this.dirty = true;
  }

  private turn(dx: number, dy: number): void {
    this.yaw = (this.yaw + dx) % 360;
    this.pitch = clamp(this.pitch + dy, -60, 60);
    this.turnFloor();
    this.dirty = true;
  }

  private turnFloor(): void {
    const s = this.world().nativeElement.style;
    s.setProperty(
      '--rx',
      `${clamp(RX - this.pitch * 0.4, 40, 82).toFixed(2)}deg`,
    );
    s.setProperty('--rz', `${(-this.yaw - 14).toFixed(2)}deg`);
  }

  private readonly tick = (now: number): void => {
    const dt = clamp((now - this.before) / 1000, 0, 0.05);
    this.before = now;
    if (this.shown) {
      if (!this.still.matches && !this.start) {
        // Nothing moves while you point at something.
        if (!this.hot) this.time += dt;
        if (Math.abs(this.vx) > 0.02 || Math.abs(this.vy) > 0.02) {
          this.turn(this.vx, this.vy);
          this.vx *= 0.94;
          this.vy *= 0.88;
        }
      }
      if (!this.still.matches || this.dirty) this.draw();
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  private setHot(hot: Hot | null): void {
    this.hot = hot;
    this.hotPath.set(hot?.path ?? null);
  }

  private draw(): void {
    this.dirty = false;
    const cv = this.canvas().nativeElement;
    const x = cv.getContext('2d');
    const css = cv.clientWidth;
    if (!x || !css) return;
    const still = this.still.matches;
    const theme = this.settings.theme();
    const dark = theme === 'system' ? this.osDark.matches : theme === 'dark';
    // A narrow stage has no room for names: the fan fills it and the line below names the group.
    const named = css >= 600;
    const view = named ? 700 : 540;
    const px = view / css;
    const size = Math.round(css * Math.min(devicePixelRatio || 1, 2));
    if (cv.width !== size || cv.height !== size) cv.width = cv.height = size;
    const k = size / view;
    const cx = view / 2;
    const cy = view * (named ? 0.386 : 0.42);
    x.setTransform(k, 0, 0, k, 0, 0);
    x.clearRect(0, 0, view, view);
    x.translate(cx, cy);

    const cycle = still ? 6 : this.time % CYCLE;
    const open =
      ease(clamp(cycle / 2, 0, 1)) *
      (1 - ease(clamp((cycle - 11.6) / 1.8, 0, 1)));
    const on = Math.floor((still ? 0 : this.time) / 2.4) % LAYERS.length;
    const yaw = rad(this.yaw + (still ? 0 : 9 * Math.sin(this.time * 0.5)));
    const pitch = rad(this.pitch);
    const back = Math.cos(yaw) < 0;
    const face = back ? -1 : 1;
    const colours = dark ? DARK : LIGHT;

    const project = (X: number, Y: number, Z: number): Point => {
      const a = X * Math.cos(yaw) + Z * Math.sin(yaw);
      const z = -X * Math.sin(yaw) + Z * Math.cos(yaw);
      const depth = z * Math.cos(pitch) + Y * Math.sin(pitch);
      const s = 1 / (1 - depth * 0.0009);
      return [a * s, -(Y * Math.cos(pitch) - z * Math.sin(pitch)) * s];
    };
    const fill = (pts: Point[], colour: string) => {
      x.beginPath();
      pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.closePath();
      x.fillStyle = colour;
      x.fill();
    };
    const dot = (p: Point, r: number, colour: string) => {
      x.beginPath();
      x.arc(p[0], p[1], r, 0, 2 * Math.PI);
      x.fillStyle = colour;
      x.fill();
    };

    const places = LAYERS.map((layer, i) => {
      this.lift[i] +=
        ((on === i ? open : 0) - this.lift[i]) * (still ? 1 : 0.12);
      const up = this.lift[i];
      const r = lerp(layer.r, BLADE, open);
      const turn = rad((31 - i * 19) * open);
      const along = lerp(1, 0.985, open) * (1 + 0.06 * up);
      const across = lerp(1, 0.6, open);
      const [ox, oy] = [lerp(HALF, 0, open), lerp(-HALF, -132, open)];
      const at = (qx: number, qy: number, z: number): Point => {
        // The blade's own axes: along runs from the sharp corner to the far end.
        const [X, Y] = [qx - HALF, qy + HALF];
        const a = (Y - X) * S * along;
        const n = (X + Y) * S * across;
        const [X1, Y1] = [(n - a) * S, (a + n) * S];
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        return project(ox + X1 * c - Y1 * s, oy + X1 * s + Y1 * c, z);
      };
      return { layer, i, r, at, z: (i - 4) * lerp(13, 8, open) + 14 * up };
    });

    const blades: Blade[] = [];
    for (const { layer, i, r, at, z } of back
      ? [...places].reverse()
      : places) {
      const shape = drop(r);
      const base = colours[i];
      const edge = mix(
        base,
        dark ? '#000000' : INK,
        base === '#ffffff' ? 0.24 : 0.45,
      );
      for (let q = 0; q < 6; q++)
        fill(
          shape.map((v) => at(v[0], v[1], z - face * (4 - q * 1.4))),
          edge,
        );
      const top = z + face * 4;
      const outline = shape.map((v) => at(v[0], v[1], top));
      fill(outline, base);
      const held = this.hot?.group === i;
      x.strokeStyle = held
        ? dark
          ? PAPER
          : base === INK
            ? TINT
            : INK
        : dark
          ? 'rgba(143,180,255,.55)'
          : 'rgba(11,16,32,.38)';
      x.lineWidth = held ? 2.4 : 0.9;
      x.stroke();

      const n = layer.links.length;
      const inner = i < LAYERS.length - 1 ? LAYERS[i + 1].r : 0;
      const ring = inner ? (layer.r + inner) / 2 : layer.r;
      const ringR = inner ? ring : layer.r * 0.5;
      const span = Math.min(170, n * 19);
      const clear = i === (back ? 0 : LAYERS.length - 1);
      const dots = layer.links.map((link, j): Hot => {
        const u = (j + 0.5) / n;
        // Closed: round the layer. Open: on the edge the next blade leaves uncovered, which is the
        // other edge from behind.
        const closedAt = rad(inner ? 135 - span / 2 + span * u : (j * 360) / n);
        const front = clear ? 69 + 132 * u : 143 + Math.min(112, 22 * n) * u;
        const openAt = rad(back && !clear ? 270 - front : front);
        const R = r * 0.83;
        const p = at(
          lerp(
            HALF - ring + ringR * Math.cos(closedAt),
            HALF - r + R * Math.cos(openAt),
            open,
          ),
          lerp(
            -HALF + ring + ringR * Math.sin(closedAt),
            -HALF + r + R * Math.sin(openAt),
            open,
          ),
          top,
        );
        const ink = DOT[base] ?? '#ffffff';
        if (this.hot?.kind === 'dot' && this.hot.path === link.path) {
          dot(p, 9.5, ink);
          dot(p, 7, i === LAYERS.length - 1 ? INK : '#dc4b4b');
        } else
          dot(p, lerp(Math.min(4, (layer.r - inner) * 0.5), 4.2, open), ink);
        return { kind: 'dot', label: link.label, group: i, path: link.path, p };
      });
      blades.push({ outline, dots });
    }

    const names: { hot: Hot; w: number; h: number }[] = [];
    const unit = Math.max(1, px);
    const font = (weight: number) =>
      `${weight} ${15 * unit}px "IBM Plex Sans", system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (named && open > 0.8) {
      x.globalAlpha = clamp((open - 0.8) / 0.18, 0, 1);
      for (const { layer, i, r, at, z } of places) {
        const hit = on === i;
        const far = r + NAME_AT[i];
        const p = at(HALF - r - far * S, -HALF + r + far * S, z);
        const label = `${layer.title} ${layer.links.length}`;
        x.font = font(hit ? 700 : 600);
        const w = x.measureText(label).width + 20 * unit;
        const h = 28 * unit;
        p[0] = clamp(p[0], w / 2 - cx + 4, cx - w / 2 - 4);
        x.beginPath();
        x.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, h / 2);
        x.fillStyle = hit ? (dark ? PAPER : INK) : dark ? INK : '#ffffff';
        x.fill();
        x.strokeStyle = dark ? TINT : '#0047cc';
        x.lineWidth = 1.3;
        x.stroke();
        x.fillStyle = hit === dark ? INK : PAPER;
        x.fillText(label, p[0], p[1] + 1);
        names.push({
          hot: {
            kind: 'name',
            label: layer.title,
            group: i,
            path: layer.links[0].path,
            p,
          },
          w,
          h,
        });
      }
      x.globalAlpha = 1;
    }

    if (!this.dragging())
      this.setHot(
        this.at &&
          this.pick(
            [this.at[0] * px - cx, this.at[1] * px - cy],
            blades,
            names,
            unit,
          ),
      );
    const hot = this.hot;
    if (hot?.kind === 'dot') {
      // The component's name right beside its dot.
      x.font = font(600);
      const w = x.measureText(hot.label).width + 22 * unit;
      const tx = clamp(hot.p[0], w / 2 - cx + 4, cx - w / 2 - 4);
      const ty = hot.p[1] - 30 * unit;
      x.beginPath();
      x.roundRect(tx - w / 2, ty - 15 * unit, w, 30 * unit, 8);
      x.fillStyle = dark ? PAPER : INK;
      x.fill();
      x.strokeStyle = dark ? INK : '#ffffff';
      x.lineWidth = 1.5;
      x.stroke();
      x.fillStyle = dark ? INK : '#ffffff';
      x.fillText(hot.label, tx, ty + 1);
    }

    const shownGroup = LAYERS[hot?.group ?? on];
    this.caption.set(
      hot?.kind === 'dot'
        ? `${hot.label}, ${shownGroup.title}`
        : !hot && open < 0.5
          ? `Okaapi, ${TOTAL} components`
          : `${shownGroup.title}, ${shownGroup.links.length} components`,
    );
  }

  /** A name first, then a dot of the blade on top. A dot once picked is held a little longer. */
  private pick(
    q: Point,
    blades: Blade[],
    names: { hot: Hot; w: number; h: number }[],
    unit: number,
  ): Hot | null {
    const name = names.find(
      (m) =>
        Math.abs(q[0] - m.hot.p[0]) < m.w / 2 + 3 &&
        Math.abs(q[1] - m.hot.p[1]) < m.h / 2 + 3,
    );
    if (name) return name.hot;
    const top = [...blades].reverse().find((b) => inside(q, b.outline));
    let best: Hot | null = null;
    let reach = (this.touch ? 20 : 14) * unit;
    for (const d of top?.dots ?? []) {
      const hold = this.hot?.kind === 'dot' && this.hot.path === d.path ? 4 : 0;
      const far = Math.hypot(d.p[0] - q[0], d.p[1] - q[1]) - hold;
      if (far < reach) {
        reach = far;
        best = d;
      }
    }
    return best;
  }

  /** A tap beside the fan sends a ring out on the floor. */
  private ripple(e: PointerEvent): void {
    if (this.still.matches) return;
    const r = this.stage().nativeElement.getBoundingClientRect();
    const cq = r.width / 100;
    // Undo the tilt and the turn to find the point on the floor under the finger.
    const rx = rad(clamp(RX - this.pitch * 0.4, 40, 82));
    const dx = (e.clientX - r.left - r.width / 2) / cq;
    // The floor sits 8cqi below the stage centre (translateY on .doc-ripple__world).
    const dy = ((e.clientY - r.top - r.height / 2) / cq - 8) / Math.cos(rx);
    const a = rad(this.yaw + 14);
    const x = clamp(dx * Math.cos(a) - dy * Math.sin(a), -48, 48);
    const y = clamp(dx * Math.sin(a) + dy * Math.cos(a), -48, 48);
    const id = ++this.waveId;
    this.waves.update((list) => [...list, { id, x, y }]);
    // A timer, not animationend: WebKit did not always fire it for this ring.
    setTimeout(
      () => this.waves.update((list) => list.filter((w) => w.id !== id)),
      1200,
    );
  }
}
