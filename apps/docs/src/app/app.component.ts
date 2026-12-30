import { DOCUMENT, NgTemplateOutlet, ViewportScroller } from '@angular/common';
import { Analytics, cleanTerm } from './shared/analytics';
import { ConsentBannerComponent } from './shared/consent-banner.component';
import { FrameworkIconComponent } from './shared/framework-icon.component';
import { LogoComponent } from './shared/logo.component';
import { DialogRef } from '@angular/cdk/dialog';
import { Meta } from '@angular/platform-browser';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  ButtonComponent,
  CommandPaletteComponent,
  DialogComponent,
  IconComponent,
  UiDialog,
  type IconName,
  type Command,
} from '@okaapi-ui/angular';
import { filter } from 'rxjs';
import {
  DocsSettings,
  FRAMEWORKS,
  THEMES,
  type Framework,
  type Theme,
} from './shared/docs-settings';
import { NAV } from './shared/nav';
import { AboutComponent } from './pages/about.component';
import { PrivacyComponent } from './shared/privacy.component';
import { SITE_URL } from './shared/site';
import versions from './shared/versions.json';

@Component({
  selector: 'app-root',
  host: { '(document:input)': 'searchTyped($event)' },
  imports: [
    IconComponent,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgTemplateOutlet,
    ButtonComponent,
    CommandPaletteComponent,
    ConsentBannerComponent,
    DialogComponent,
    FrameworkIconComponent,
    LogoComponent,
    PrivacyComponent,
    AboutComponent,
  ],
  template: `
    <a class="doc-skip" href="#main">Skip to content</a>
    <header class="doc-header">
      <button
        ui-button
        variant="ghost"
        type="button"
        class="doc-header__button doc-menu-button"
        aria-haspopup="dialog"
        (click)="openNav()"
      >
        <ui-icon name="menu" size="22px" />
        <span class="ui-visually-hidden">Menu</span>
      </button>
      <a class="doc-brand" routerLink="/">
        <app-logo />
        <span class="ui-visually-hidden">Okaapi</span>
        <span class="doc-brand__ar" lang="ar" dir="rtl">أوكابي</span>
      </a>
      <a class="doc-version" [href]="changelog()">
        v{{ version()
        }}<span class="ui-visually-hidden"
          >: what changed in Okaapi for {{ frameworkLabel() }}</span
        >
      </a>
      <button
        ui-button
        variant="secondary"
        type="button"
        class="doc-search-trigger"
        aria-haspopup="dialog"
        (click)="searchOpen.set(true)"
      >
        <ui-icon name="search" size="18px" />
        <span class="doc-search-trigger__label">Search pages</span>
        @if (!onPalettePage()) {
          <kbd class="doc-search-trigger__shortcut" aria-hidden="true"
            >Ctrl K</kbd
          >
        }
      </button>
      <div class="doc-settings">
        <ng-container
          *ngTemplateOutlet="pickers; context: { $implicit: 'header' }"
        />
      </div>
      <!-- Small screens: one chip that shows the current choices and opens them in a sheet. -->
      <button
        ui-button
        variant="secondary"
        type="button"
        class="doc-header__button doc-settings-button"
        aria-haspopup="dialog"
        (click)="openSettings()"
      >
        <span class="doc-settings-button__icon" aria-hidden="true">
          <ng-container
            *ngTemplateOutlet="
              frameworkIcon;
              context: { $implicit: settings.framework(), where: 'chip' }
            "
          />
        </span>
        <span class="doc-settings-button__divider" aria-hidden="true"></span>
        <span class="doc-settings-button__icon" aria-hidden="true">
          <ng-container
            *ngTemplateOutlet="
              themeIcon;
              context: { $implicit: settings.theme() }
            "
          />
        </span>
        <span class="ui-visually-hidden"
          >Settings: {{ frameworkLabel() }} code, {{ themeLabel() }} theme</span
        >
      </button>
      <a
        class="ui-button ui-button--ghost ui-button--icon doc-github"
        href="https://github.com/okaapi-ui/okaapi"
      >
        <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true">
          <path
            fill="currentColor"
            d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
          />
        </svg>
        <span class="ui-visually-hidden">Okaapi on GitHub</span>
      </a>
      <a
        class="ui-button ui-button--ghost ui-button--icon"
        href="https://www.youtube.com/playlist?list=PLbs6F0HdpfsI"
        (click)="analytics.track('youtube_open', { item: 'playlist' })"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path
            fill="currentColor"
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
          />
        </svg>
        <span class="ui-visually-hidden">Okaapi video guide on YouTube</span>
      </a>
    </header>
    <app-consent-banner (privacy)="openPrivacy()" />
    <!-- The home page is one full-width hero; every other page has the side bar. -->
    <div class="doc-layout" [class.doc-layout--home]="isHome()">
      @if (!isHome()) {
        <nav #sideNav class="doc-nav doc-nav--side" aria-label="Docs">
          <ng-container *ngTemplateOutlet="navLinks" />
        </nav>
      }
      <main class="doc-main" id="main" tabindex="-1">
        <router-outlet />
      </main>
    </div>
    <footer class="doc-footer">
      Built by
      <button type="button" aria-haspopup="dialog" (click)="openAbout()">
        Hatem Ahmad
      </button>
    </footer>
    <ui-command-palette
      [commands]="pageCommands"
      [(open)]="searchOpen"
      [shortcut]="onPalettePage() ? null : 'k'"
      title="Search pages"
      placeholder="Search components and pages..."
      emptyLabel="No pages match your search."
      [countLabel]="pageCountLabel"
      (run)="navigateToPage($event.id)"
    />

    <ng-template #navLinks>
      @for (group of nav; track group.title) {
        <h2 class="ui-label doc-nav__title" [attr.data-chapter]="group.title">
          {{ group.title }}
        </h2>
        <ul>
          @for (link of group.links; track link.path) {
            <li>
              <a
                [routerLink]="link.path"
                routerLinkActive
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="{ exact: true }"
                >{{ link.label }}</a
              >
            </li>
          }
          @if (group.title === 'Start' && analytics.europe()) {
            <li>
              <button
                type="button"
                class="doc-nav__button"
                aria-haspopup="dialog"
                (click)="openPrivacy()"
              >
                Privacy
              </button>
            </li>
          }
        </ul>
      }
    </ng-template>

    <ng-template #aboutPopup><app-about /></ng-template>

    <ng-template #privacyPopup>
      <ui-dialog title="Privacy" size="lg">
        <app-privacy />
      </ui-dialog>
    </ng-template>

    <!-- The side bar on small screens: the kit's own drawer, from the inline start. -->
    <ng-template #navDrawer>
      <ui-dialog
        title="Contents"
        variant="drawer"
        class="doc-nav-drawer"
        closeLabel="Close menu"
      >
        <nav class="doc-nav" aria-label="Docs">
          <ng-container *ngTemplateOutlet="navLinks" />
        </nav>
      </ui-dialog>
    </ng-template>

    <ng-template #settingsSheet>
      <ui-dialog
        title="Settings"
        description="Saved in this browser."
        variant="sheet"
        size="sm"
        class="doc-settings-sheet"
      >
        <ng-container
          *ngTemplateOutlet="pickers; context: { $implicit: 'sheet' }"
        />
      </ui-dialog>
    </ng-template>

    <!-- Framework and theme pickers: native radios under a segmented control.
         'where' keeps radio names and gradient ids unique to each copy. -->
    <ng-template #pickers let-where>
      <fieldset class="doc-picker">
        <legend
          class="ui-label doc-picker__legend"
          [class.ui-visually-hidden]="where === 'header'"
        >
          Framework for the code
        </legend>
        <div class="doc-segmented doc-segmented--framework">
          @for (f of frameworks; track f.id) {
            <label class="doc-segment" [attr.data-framework]="f.id">
              <input
                class="ui-visually-hidden"
                type="radio"
                [name]="'framework-' + where"
                [value]="f.id"
                [checked]="settings.framework() === f.id"
                (change)="setFramework(f.id)"
              />
              <span class="doc-segment__icon" aria-hidden="true">
                <ng-container
                  *ngTemplateOutlet="
                    frameworkIcon;
                    context: { $implicit: f.id, where: where }
                  "
                />
              </span>
              <span class="doc-segment__label">{{ f.label }}</span>
            </label>
          }
        </div>
      </fieldset>
      <fieldset class="doc-picker">
        <legend
          class="ui-label doc-picker__legend"
          [class.ui-visually-hidden]="where === 'header'"
        >
          Theme
        </legend>
        <div class="doc-segmented doc-segmented--theme">
          @for (t of themes; track t.id) {
            <label class="doc-segment">
              <input
                class="ui-visually-hidden"
                type="radio"
                [name]="'theme-' + where"
                [value]="t.id"
                [checked]="settings.theme() === t.id"
                (change)="setTheme(t.id)"
              />
              <span class="doc-segment__icon" aria-hidden="true">
                <ng-container
                  *ngTemplateOutlet="themeIcon; context: { $implicit: t.id }"
                />
              </span>
              <span class="doc-segment__label">{{ t.label }}</span>
            </label>
          }
        </div>
      </fieldset>
    </ng-template>

    <ng-template #frameworkIcon let-id let-where="where">
      <app-framework-icon [id]="id" [where]="where" />
    </ng-template>

    <ng-template #themeIcon let-id>
      <ui-icon [name]="themeIcons[id]" size="18px" />
    </ng-template>
  `,
})
export class AppComponent {
  protected readonly themeIcons: Record<string, IconName> = {
    system: 'monitor',
    light: 'sun',
    dark: 'moon',
  };
  protected readonly settings = inject(DocsSettings);
  protected readonly frameworks = FRAMEWORKS;
  protected readonly themes = THEMES;
  protected readonly frameworkLabel = computed(
    () => FRAMEWORKS.find((f) => f.id === this.settings.framework())?.label,
  );
  /** Each package has its own version; plain HTML uses the css package. */
  private readonly package = computed(() => {
    const framework = this.settings.framework();
    return framework === 'html' ? 'css' : framework;
  });
  /** On npm now. tools/release.mjs writes versions.json with each release. */
  protected readonly version = computed(() => versions[this.package()]);
  protected readonly changelog = computed(
    () =>
      `https://github.com/okaapi-ui/okaapi/blob/main/packages/${this.package()}/CHANGELOG.md`,
  );
  protected readonly themeLabel = computed(
    () => THEMES.find((t) => t.id === this.settings.theme())?.label,
  );
  private readonly dialog = inject(UiDialog);
  private readonly navDrawer =
    viewChild.required<TemplateRef<unknown>>('navDrawer');
  private readonly settingsSheet =
    viewChild.required<TemplateRef<unknown>>('settingsSheet');
  private readonly aboutPopup =
    viewChild.required<TemplateRef<unknown>>('aboutPopup');
  private readonly privacyPopup =
    viewChild.required<TemplateRef<unknown>>('privacyPopup');
  private navRef?: DialogRef;

  protected readonly nav = NAV;
  protected readonly searchOpen = signal(false);
  protected readonly pageCommands: Command[] = [
    { id: '/', label: 'Home', keywords: ['start', 'homepage', 'demo'] },
    ...NAV.flatMap((group) =>
      group.links.map((link) => ({
        id: link.path,
        label: link.label,
        keywords: [group.title, link.path.replace(/[/-]/g, ' '), 'demo'],
      })),
    ),
  ];
  protected readonly pageCountLabel = (count: number) =>
    count === 1 ? '1 page' : `${count} pages`;

  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);
  protected readonly analytics = inject(Analytics);
  /** The site search, for analytics: what was typed, how many pages it found, the one chosen. */
  private searched = { term: '', count: 0, picked: 'none' };
  private readonly meta = inject(Meta);
  private readonly sideNav = viewChild<ElementRef<HTMLElement>>('sideNav');
  // From the address at once, not on NavigationEnd: hydration's first pass must match the
  // prerendered home layout, or the hero jumps (Lighthouse CLS 0.37).
  protected readonly isHome = signal(this.doc.location.pathname === '/');
  /** The command palette page has its own Ctrl+K demo, so the site search gives the key up there. */
  protected readonly onPalettePage = signal(false);

  constructor() {
    // Angular's anchor jump ignores CSS scroll-padding, so land headings below the sticky header.
    inject(ViewportScroller).setOffset(() => [
      0,
      (document.querySelector('.doc-header')?.getBoundingClientRect().height ??
        0) + 16,
    ]);
    effect(() => {
      if (!this.searchOpen()) untracked(() => this.sendSearch());
    });
    // A link chosen in the drawer closes it.
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        const path = e.urlAfterRedirects.split(/[?#]/)[0];
        this.setAddress(path);
        this.isHome.set(path === '/');
        this.onPalettePage.set(path === '/components/command-palette');
        this.navRef?.close();
        const asked = e.url.split(/[?#]/)[0];
        afterNextRender(
          () => {
            this.scrollActiveLinkIntoView();
            // After the page has set its title.
            queueMicrotask(() => {
              // An unknown address lands on the home page.
              this.analytics.opened(
                path,
                path === '/' && asked !== '/' ? asked : '',
              );
            });
          },
          { injector: this.injector },
        );
      });
    afterNextRender(() => this.scrollActiveLinkIntoView(), {
      injector: this.injector,
    });
  }

  /** The page's one address for search engines, as GitHub Pages serves it: with the slash. */
  private setAddress(path: string): void {
    const url = SITE_URL + (path === '/' ? '' : `${path.slice(1)}/`);
    let link = this.doc.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
    this.meta.updateTag({ property: 'og:url', content: url });
  }

  protected searchTyped(event: Event): void {
    const field = event.target as HTMLInputElement;
    if (!this.searchOpen() || !field.closest('.ui-command')) return;
    this.searched.term = field.value;
    afterNextRender(
      () => {
        this.searched.count = this.doc.querySelectorAll(
          '.ui-command [role="option"]',
        ).length;
      },
      { injector: this.injector },
    );
  }

  private sendSearch(): void {
    const { term, count, picked } = this.searched;
    this.searched = { term: '', count: 0, picked: 'none' };
    const search_term = cleanTerm(term);
    if (search_term)
      this.analytics.track('search', {
        search_term,
        search_area: 'pages',
        result_count: count,
        picked,
      });
  }

  private scrollActiveLinkIntoView(): void {
    const nav = this.sideNav()?.nativeElement;
    if (!nav?.clientHeight) return;

    // Matched by href: aria-current lands a microtask after render, so it is
    // still missing on first load and when the side bar was just created.
    const path = this.router.url.split(/[?#]/)[0];
    const link = nav.querySelector<HTMLElement>(`a[href$="${path}"]`);
    if (!link) return;

    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const visibleTop = navRect.top + nav.clientTop;
    const visibleBottom = visibleTop + nav.clientHeight;

    // Already in view (you just clicked it): leave the list still.
    if (linkRect.top >= visibleTop && linkRect.bottom <= visibleBottom) return;

    // Otherwise bring it to the middle, so the links around it show too.
    nav.scrollTop +=
      linkRect.top - visibleTop - (nav.clientHeight - linkRect.height) / 2;
  }

  protected openNav(): void {
    // Start on the current page's link, scrolled into view. Matched by href, which is
    // set on render (aria-current comes a tick later); off the list, the heading.
    const path = this.router.url.split(/[?#]/)[0];
    const listed = this.nav.some((g) => g.links.some((l) => l.path === path));
    this.navRef = this.dialog.open(this.navDrawer(), {
      initialFocus: listed ? `.doc-nav a[href$="${path}"]` : undefined,
    });
  }

  protected openAbout(): void {
    this.analytics.track('about_open');
    this.dialog.open(this.aboutPopup());
  }

  protected openPrivacy(): void {
    // From the drawer: that closes first, so focus comes back to the menu button.
    this.navRef?.close();
    this.dialog.open(this.privacyPopup()).closed.subscribe(() =>
      // Answered in the popup: the banner that opened it is gone.
      setTimeout(() => {
        if (this.doc.activeElement === this.doc.body)
          this.doc.getElementById('main')?.focus({ preventScroll: true });
      }),
    );
  }

  protected openSettings(): void {
    this.dialog.open(this.settingsSheet(), {
      initialFocus: 'input:checked',
    });
  }

  protected navigateToPage(path: string): void {
    this.searched.picked = path;
    void this.router.navigateByUrl(path);
  }

  protected setFramework(id: Framework): void {
    this.settings.framework.set(id);
  }

  protected setTheme(id: Theme): void {
    this.settings.theme.set(id);
  }
}
