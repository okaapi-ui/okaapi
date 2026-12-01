import { Directionality } from '@angular/cdk/bidi';
import { ElementRef, inject, type Provider } from '@angular/core';

/** The direction of one element, read when it is asked for. */
class ElementDirectionality extends Directionality {
  constructor(private readonly element: HTMLElement) {
    super();
  }

  override get value() {
    const view = this.element.ownerDocument.defaultView;
    const direction = view?.getComputedStyle?.(this.element).direction;
    return direction === 'rtl' || direction === 'ltr'
      ? direction
      : this.valueSignal();
  }
}

/**
 * The CDK reads the direction of the page once and writes it on every overlay. With this, an
 * overlay follows the element that opens it, so an Arabic part of an English page works too.
 */
export const ELEMENT_DIRECTION: Provider = {
  provide: Directionality,
  useFactory: () =>
    new ElementDirectionality(
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
    ),
};
