import { Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MeterComponent } from '../meter/meter.component';
import { ProgressComponent } from './progress.component';

@Component({
  imports: [MeterComponent, ProgressComponent],
  template: `
    <ui-progress label="Upload" [value]="64" />
    <ui-meter label="Storage" [value]="64" />
  `,
})
class HostComponent {}

describe('percentages', () => {
  it.each([
    ['en-US', '64%'],
    ['ar-EG', '٦٤'],
  ])('follow LOCALE_ID: %s', (locale, text) => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_ID, useValue: locale }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    for (const kit of ['progress', 'meter'])
      expect(
        fixture.nativeElement.querySelector(`.ui-${kit}__head`).textContent,
      ).toContain(text);
  });
});
