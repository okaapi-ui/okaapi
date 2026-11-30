import { DOCUMENT } from '@angular/common';
import { Component, inject, output } from '@angular/core';
import { ButtonComponent } from '@okaapi-ui/angular';
import { Analytics } from './analytics';

/** Asks before any analytics, in Europe. In the page flow, so it never covers what has focus. */
@Component({
  selector: 'app-consent-banner',
  imports: [ButtonComponent],
  template: `
    @if (analytics.ask()) {
      <section class="doc-consent" aria-labelledby="consent-title">
        <div>
          <h2 class="doc-consent__title" id="consent-title">
            Help us improve these docs?
          </h2>
          <p>
            With your OK, we use Google Analytics to see which pages and code
            people use. It sets cookies.
            <button
              type="button"
              class="doc-link"
              aria-haspopup="dialog"
              (click)="privacy.emit()"
            >
              Privacy
            </button>
          </p>
        </div>
        <div class="doc-consent__actions">
          <button
            ui-button
            variant="secondary"
            type="button"
            (click)="choose('accepted')"
          >
            Accept
          </button>
          <button
            ui-button
            variant="secondary"
            type="button"
            (click)="choose('rejected')"
          >
            Reject
          </button>
        </div>
      </section>
    }
  `,
})
export class ConsentBannerComponent {
  /** The reader wants to know more first. */
  readonly privacy = output<void>();

  protected readonly analytics = inject(Analytics);
  private readonly doc = inject(DOCUMENT);

  protected choose(choice: 'accepted' | 'rejected'): void {
    this.analytics.choose(choice);
    // The button is gone: the keyboard goes on from the page.
    this.doc.getElementById('main')?.focus({ preventScroll: true });
  }
}
