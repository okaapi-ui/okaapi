import { Component, computed, input } from '@angular/core';
import { WCAG_COUNT } from './wcag';

/** How many WCAG 2.2 A and AA criteria the components support: one bar, and its key in words. */
@Component({
  selector: 'app-wcag-bar',
  host: { class: 'doc-wcag' },
  template: `
    <div class="doc-wcag__bar" aria-hidden="true">
      @for (p of parts(); track p.kind) {
        <span
          [class]="'doc-wcag__part doc-wcag__part--' + p.kind"
          [style.flex-grow]="p.count"
        ></span>
      }
    </div>
    <ul class="doc-wcag__key">
      @for (p of parts(); track p.kind) {
        <li>
          <span
            [class]="'doc-wcag__swatch doc-wcag__part--' + p.kind"
            aria-hidden="true"
          ></span>
          {{ p.text }}
        </li>
      }
    </ul>
  `,
})
export class WcagBarComponent {
  /** The key in Arabic. */
  readonly ar = input(false);

  protected readonly parts = computed(() => {
    const n = WCAG_COUNT;
    const [yes, app, none] = this.ar()
      ? [
          `${n['Supports']} مدعومة`,
          `${n['Your app']} على تطبيقك`,
          `${n['Not applicable']} لا تنطبق`,
        ]
      : [
          `${n['Supports']} supported`,
          `${n['Your app']} depend on your app`,
          `${n['Not applicable']} do not apply`,
        ];
    return [
      { kind: 'yes', count: n['Supports'], text: yes },
      { kind: 'app', count: n['Your app'], text: app },
      { kind: 'none', count: n['Not applicable'], text: none },
    ];
  });
}
