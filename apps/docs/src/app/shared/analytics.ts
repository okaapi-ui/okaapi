import { DOCUMENT } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { DocsSettings, read, write } from './docs-settings';
import { asksFirst } from './europe';
import { NAV } from './nav';
import { SITE_URL } from './site';

const ID = 'G-4V3ET1B88J';
const KEY = 'okaapi:analytics';
const CHOICES = [
  { id: 'unset' },
  { id: 'accepted' },
  { id: 'rejected' },
] as const;
type Consent = (typeof CHOICES)[number]['id'];

type GaWindow = Window &
  Record<`ga-disable-${string}`, boolean> & { dataLayer?: unknown[] };

/** What was typed, safe to send: short, and nothing that looks like an email or a phone number. */
export function cleanTerm(text: string): string | null {
  const term = text.trim().toLowerCase().slice(0, 40);
  return !term || term.includes('@') || term.replace(/\D/g, '').length >= 6
    ? null
    : term;
}

/**
 * Google Analytics, on the published site only. In Europe nothing is loaded or sent until the
 * reader accepts; elsewhere it is on until they reject.
 */
@Injectable({ providedIn: 'root' })
export class Analytics {
  private readonly doc = inject(DOCUMENT);
  private readonly settings = inject(DocsSettings);
  private readonly enabled =
    this.doc.location.hostname === new URL(SITE_URL).hostname;

  readonly consent = signal<Consent>('unset');
  private readonly mustAsk = asksFirst(
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
  );
  /** Who is asked, and can open the privacy popup. */
  readonly europe = computed(
    () => this.enabled && this.mustAsk && this.known(),
  );
  /** The saved choice is in: before that, 'unset' means nothing. */
  private readonly known = signal(false);
  readonly on = computed(
    () =>
      this.enabled &&
      this.known() &&
      (this.consent() === 'accepted' ||
        (this.consent() === 'unset' && !this.mustAsk)),
  );
  /** Ask once the saved choice is known, so it never flashes for a reader who already answered. */
  readonly ask = computed(
    () =>
      this.enabled &&
      this.known() &&
      this.mustAsk &&
      this.consent() === 'unset',
  );

  /** `missing`: the unknown address that led here. */
  private readonly page = signal(
    { path: '', missing: '' },
    { equal: (a, b) => a.path === b.path && a.missing === b.missing },
  );
  private loaded = false;

  constructor() {
    if (!this.enabled) return;
    effect(() => {
      if (this.settings.restored())
        untracked(() => {
          this.consent.set(read(KEY, CHOICES, 'unset'));
          this.known.set(true);
        });
    });
    // One view per page: the first, each new path, and the current one when it turns on.
    effect(() => {
      if (this.page().path && this.on()) untracked(() => this.view());
    });
    let first = true;
    effect(() => {
      const framework = this.settings.framework();
      if (!this.settings.restored()) return;
      if (!first)
        untracked(() => this.track('framework_select', { framework }));
      first = false;
    });
    this.doc.addEventListener('copy', () => {
      const at = this.doc.getSelection()?.anchorNode?.parentElement;
      const code = at?.closest('.doc-code');
      if (code)
        this.track('code_copy', {
          item: code.getAttribute('data-item') ?? 'other',
          method: 'keyboard',
        });
    });
  }

  /** The reader is on this path and its title is set. */
  opened(path: string, missing = ''): void {
    this.page.set({ path, missing });
  }

  track(event: string, params: Record<string, string | number> = {}): void {
    if (!this.on()) return;
    this.load();
    this.gtag('event', event, {
      framework: this.settings.framework(),
      page_group: this.group(),
      ...params,
    });
  }

  choose(choice: 'accepted' | 'rejected'): void {
    const was = this.on();
    write(KEY, choice);
    this.consent.set(choice);
    if (was && choice === 'rejected') this.forget();
  }

  private view(): void {
    this.track('page_view', {
      page_title: this.doc.title,
      page_location: this.doc.location.href,
    });
    const { missing } = this.page();
    if (missing)
      this.track('page_not_found', { requested_path: missing.slice(0, 100) });
  }

  private group(): string {
    const { path } = this.page();
    if (path === '/') return 'Home';
    return (
      NAV.find((g) => g.links.some((l) => l.path === path))?.title ?? 'Other'
    );
  }

  private load(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.gtag('js', new Date());
    this.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    this.gtag('config', ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = this.doc.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    this.doc.head.appendChild(script);
  }

  // gtag.js reads the arguments object itself, not an array.
  private gtag(..._args: unknown[]): void {
    const win = this.doc.defaultView as GaWindow | null;
    if (!win) return;
    // eslint-disable-next-line prefer-rest-params
    (win.dataLayer ??= []).push(arguments);
  }

  /** Stops sending, removes Google's cookies and starts the page without the script. */
  private forget(): void {
    const win = this.doc.defaultView as GaWindow | null;
    if (!win) return;
    win[`ga-disable-${ID}`] = true;
    const { hostname } = this.doc.location;
    for (const cookie of this.doc.cookie.split('; ')) {
      const name = cookie.split('=')[0];
      if (!name.startsWith('_ga')) continue;
      for (const domain of ['', `; domain=${hostname}`])
        this.doc.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
    win.location.reload();
  }
}
