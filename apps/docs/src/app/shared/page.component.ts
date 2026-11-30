import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '@okaapi-ui/angular';
import { A11Y, KEY_WORDS } from './a11y';
import { Analytics } from './analytics';
import { CodeBlockComponent } from './code-block.component';
import { DocsSettings, type FrameworkCode } from './docs-settings';
import { pageHead } from './head';
import { NAV } from './nav';
import { WorksWithComponent } from './works-with.component';

const PAGES = NAV.flatMap((g) => g.links);

/**
 * Page chrome: a patterned hero with the chapter, the heading and lead, then for components
 * the import line. The chapter comes from the route.
 * Around the content: an "On this page" list of its h2s (wide screens) and links to the
 * previous and next page in side-bar order.
 */
@Component({
  selector: 'app-page',
  imports: [
    ButtonComponent,
    CodeBlockComponent,
    RouterLink,
    WorksWithComponent,
  ],
  host: { class: 'doc-page' },
  template: `
    <header class="doc-section doc-hero" [attr.data-chapter]="chapter.title">
      <span class="doc-hero__art" aria-hidden="true"></span>
      <p class="ui-label doc-hero__eyebrow">
        <span class="doc-hero__chapter">Chapter {{ chapter.number }}</span>
        {{ chapter.title }}
      </p>
      <h1 class="ui-heading doc-h1">{{ title() }}</h1>
      <p class="doc-lead">{{ lead() }}</p>
      @if (usage(); as code) {
        <app-code-block [strip]="true" [code]="code" />
      }
    </header>
    @if (component; as name) {
      <app-works-with [page]="name" />
    }
    @if (toc().length > 1) {
      <nav class="doc-toc" aria-label="On this page">
        <p class="ui-label doc-toc__title">On this page</p>
        <ol>
          @for (h of toc(); track h.id) {
            <li>
              <a [routerLink]="[]" [fragment]="h.id">{{ h.text }}</a>
            </li>
          }
        </ol>
      </nav>
    }
    <ng-content />
    @if (a11y; as a) {
      <section class="doc-section">
        <h2 class="ui-heading doc-h2" id="keyboard">
          Keyboard and screen readers
        </h2>
        @if (a.script && settings.framework() === 'html') {
          <p>
            In plain HTML these keys come from your own script, following the
            matching WAI-ARIA pattern; the markup and classes are on this page.
          </p>
        }
        @if (a.keys; as keys) {
          <div
            class="doc-table-wrap"
            tabindex="0"
            role="region"
            aria-label="Keys"
          >
            <table class="doc-table">
              <thead>
                <tr>
                  <th scope="col">Keys</th>
                  <th scope="col">What they do</th>
                </tr>
              </thead>
              <tbody>
                @for (row of keys; track $index) {
                  <tr>
                    <td>
                      @for (key of row[0]; track key; let last = $last) {
                        @if (keyWords.includes(key)) {
                          {{ key }}
                        } @else {
                          @for (
                            part of key.split(' + ');
                            track $index;
                            let lastPart = $last
                          ) {
                            <kbd class="ui-kbd">{{ part }}</kbd>{{
                              lastPart ? '' : ' + '
                            }}
                          }
                        }
                        {{ last ? '' : ' or ' }}
                      }
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <ul class="doc-list">
          @for (note of a.notes; track note) {
            <li>{{ note }}</li>
          }
        </ul>
      </section>
    }
    <!-- Only where the answer can be sent. -->
    @if (analytics.on()) {
      <div class="doc-feedback" role="group" aria-labelledby="feedback">
        <p id="feedback">Was this page helpful?</p>
        @if (!answered()) {
          <button
            ui-button
            variant="secondary"
            size="sm"
            type="button"
            (click)="answer('yes')"
          >
            Yes
          </button>
          <button
            ui-button
            variant="secondary"
            size="sm"
            type="button"
            (click)="answer('no')"
          >
            No
          </button>
        }
        <p #thanks tabindex="-1" role="status" class="doc-feedback__thanks">
          {{ answered() ? 'Thank you.' : '' }}
        </p>
      </div>
    }
    <nav class="doc-pager" aria-label="Previous and next page">
      @if (prev; as p) {
        <a class="doc-pager__link" [routerLink]="p.path" rel="prev">
          <span class="ui-label">Previous</span>{{ p.label }}
        </a>
      }
      @if (next; as n) {
        <a
          class="doc-pager__link doc-pager__link--next"
          [routerLink]="n.path"
          rel="next"
        >
          <span class="ui-label">Next</span>{{ n.label }}
        </a>
      }
    </nav>
  `,
})
export class PageComponent {
  readonly title = input.required<string>();
  readonly lead = input.required<string>();
  readonly usage = input<FrameworkCode>();

  private readonly path = inject(Router).url.split(/[?#]/)[0];
  protected readonly chapter = this.findChapter();
  private readonly at = PAGES.findIndex((p) => p.path === this.path);
  protected readonly prev = this.at > 0 ? PAGES[this.at - 1] : null;
  protected readonly next = this.at >= 0 ? (PAGES[this.at + 1] ?? null) : null;
  protected readonly toc = signal<{ id: string; text: string }[]>([]);
  protected readonly settings = inject(DocsSettings);
  protected readonly keyWords = KEY_WORDS;
  /** The component this page is about; null on the other pages. */
  protected readonly component = this.path.startsWith('/components/')
    ? (this.path.split('/').pop() ?? null)
    : null;
  protected readonly a11y = A11Y[this.component ?? ''] ?? null;

  protected readonly analytics = inject(Analytics);
  protected readonly answered = signal(false);
  private readonly thanks = viewChild<ElementRef<HTMLElement>>('thanks');

  protected answer(helpful: 'yes' | 'no'): void {
    this.analytics.track('page_feedback', { helpful });
    this.answered.set(true);
    // The buttons go: keep the keyboard here.
    this.thanks()?.nativeElement.focus();
  }

  constructor() {
    const head = pageHead();
    queueMicrotask(() => head(`${this.title()} · Okaapi`, this.lead()));
    const host: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => {
      const headings = [...host.querySelectorAll('h2')];
      this.toc.set(
        headings.map((h, i) => {
          const text = h.textContent?.trim() ?? '';
          h.id ||=
            text
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') || `section-${i + 1}`;
          return { id: h.id, text };
        }),
      );
    });
  }

  private findChapter(): { title: string; number: string } {
    const index = NAV.findIndex((g) =>
      g.links.some((l) => l.path === this.path),
    );
    const at = Math.max(index, 0);
    return {
      title: NAV[at].title,
      number: String(at + 1).padStart(2, '0'),
    };
  }
}
