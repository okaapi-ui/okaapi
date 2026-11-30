import { Component, computed, inject, input, signal } from '@angular/core';
import { ButtonComponent, IconComponent } from '@okaapi-ui/angular';
import { Analytics } from './analytics';
import { DocsSettings, FRAMEWORKS, type FrameworkCode } from './docs-settings';
import { FrameworkIconComponent } from './framework-icon.component';

/** A strip shows this many lines; longer code folds. */
const FOLD = 3;

/**
 * Code for the reader's framework, with a copy button. Pass `text` for code that is the same
 * everywhere. `strip` lays it out as one row: the framework, the code, Copy.
 */
@Component({
  selector: 'app-code-block',
  imports: [ButtonComponent, FrameworkIconComponent, IconComponent],
  host: {
    class: 'doc-code',
    '[class.doc-code--strip]': 'strip()',
    '[attr.data-item]': 'item()',
  },
  template: `
    @if (strip()) {
      <span class="doc-code__fw">
        <span class="ui-visually-hidden">Use it in</span>
        <app-framework-icon
          [id]="settings.framework()"
          where="use"
          aria-hidden="true"
        />
        {{ frameworkLabel() }}
      </span>
      @if (source(); as text) {
        <pre tabindex="0"><code>{{ shown() }}</code></pre>
        @if (lines() > fold) {
          <button
            ui-button
            variant="ghost"
            size="sm"
            type="button"
            class="doc-code__more"
            [attr.aria-expanded]="!folded()"
            (click)="folded.set(!folded())"
          >
            {{ folded() ? 'Show all ' + lines() + ' lines' : 'Show less' }}
          </button>
        }
        <button
          ui-button
          variant="secondary"
          size="sm"
          type="button"
          class="doc-code__copy"
          (click)="copyCode()"
        >
          <ui-icon [name]="copied() ? 'check' : 'copy'" ui-button-start />
          {{ copied() ? 'Copied' : 'Copy' }}
        </button>
      } @else {
        <p class="doc-code__none">
          Not available in {{ frameworkLabel() }} yet.
        </p>
      }
    } @else {
      <div class="doc-code__bar">
        <span class="ui-label">{{ caption() || frameworkLabel() }}</span>
        @if (source()) {
          <button
            type="button"
            class="ui-button ui-button--ghost ui-button--sm"
            (click)="copyCode()"
          >
            {{ copied() ? 'Copied' : 'Copy' }}
          </button>
        }
      </div>
      @if (source(); as text) {
        <pre tabindex="0"><code>{{ text }}</code></pre>
      } @else {
        <p class="doc-note">Not available in {{ frameworkLabel() }} yet.</p>
      }
    }
    <span class="doc-visually-hidden" aria-live="polite">{{
      copied() ? 'Code copied' : ''
    }}</span>
  `,
})
export class CodeBlockComponent {
  readonly code = input<FrameworkCode>({});
  readonly text = input<string>();
  readonly caption = input<string>();
  /** What the code is, for analytics; the caption when left out. */
  readonly name = input<string>();
  /** One row at the foot of a page header. */
  readonly strip = input(false);

  private readonly analytics = inject(Analytics);
  protected readonly item = computed(
    () => this.name() ?? this.caption() ?? (this.strip() ? 'import' : 'other'),
  );
  protected readonly settings = inject(DocsSettings);
  protected readonly copied = signal(false);
  protected readonly fold = FOLD;
  protected readonly folded = signal(true);
  protected readonly source = computed(
    () => this.text() ?? this.code()[this.settings.framework()],
  );
  protected readonly lines = computed(
    () => this.source()?.split('\n').length ?? 0,
  );
  /** What a strip shows: the first lines until it is opened. Copy always takes all of it. */
  protected readonly shown = computed(() =>
    this.folded()
      ? this.source()?.split('\n').slice(0, FOLD).join('\n')
      : this.source(),
  );
  protected readonly frameworkLabel = computed(
    () =>
      FRAMEWORKS.find((f) => f.id === this.settings.framework())?.label ?? '',
  );

  protected async copyCode(): Promise<void> {
    const text = this.source();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      this.analytics.track('code_copy', {
        item: this.item(),
        method: 'button',
      });
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // Clipboard blocked: the code stays selectable in the block.
    }
  }
}
