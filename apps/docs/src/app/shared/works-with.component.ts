import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { ToggleComponent } from '@okaapi-ui/angular';
import { CodeBlockComponent } from './code-block.component';
import { DocsSettings, FRAMEWORKS } from './docs-settings';
import { WORKS_WITH } from './works-with';

/** The libraries a component works with, in the reader's framework. Press one for its code. */
@Component({
  selector: 'app-works-with',
  imports: [CodeBlockComponent, ToggleComponent],
  template: `
    @if (libraries(); as list) {
      <div class="doc-works" role="group" aria-labelledby="works-with">
        <span class="doc-works__label" id="works-with">Works with</span>
        @for (lib of list; track lib.name) {
          <button
            ui-toggle
            size="sm"
            [pressed]="lib.name === picked()"
            (pressedChange)="picked.set($event ? lib.name : null)"
          >
            {{ lib.name }}
          </button>
        }
      </div>
      @if (open(); as lib) {
        <div class="doc-works__panel">
          @if (lib.install) {
            <app-code-block caption="Terminal" [text]="lib.install" />
          }
          <app-code-block
            [caption]="'With ' + lib.name"
            [text]="lib.code"
            [name]="'Works with ' + lib.name"
          />
          <p class="doc-muted">
            {{
              lib.install
                ? lib.name + ' is not part of the kit: install it in your app.'
                : lib.name + ' comes with ' + frameworkLabel() + '.'
            }}
            <a [href]="lib.url">Read its documentation.</a>
          </p>
        </div>
      }
    }
  `,
})
export class WorksWithComponent {
  /** The page's last path segment. */
  readonly page = input.required<string>();

  private readonly settings = inject(DocsSettings);
  protected readonly libraries = computed(
    () => WORKS_WITH[this.page()]?.[this.settings.framework()],
  );
  protected readonly frameworkLabel = computed(
    () =>
      FRAMEWORKS.find((f) => f.id === this.settings.framework())?.label ?? '',
  );
  /** Closed, and closed again when the framework changes. */
  protected readonly picked = linkedSignal<unknown, string | null>({
    source: this.libraries,
    computation: () => null,
  });
  protected readonly open = computed(() =>
    this.libraries()?.find((lib) => lib.name === this.picked()),
  );
}
