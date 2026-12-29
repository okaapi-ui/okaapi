import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CalendarComponent, type DateRange } from './calendar.component';

@Component({
  imports: [CalendarComponent],
  template: `
    <ui-calendar
      label="Delivery"
      locale="en-GB"
      [(value)]="day"
      min="2026-11-03"
    />
    <ui-calendar
      label="Stay"
      locale="en-GB"
      selection="range"
      [(range)]="stay"
    />
  `,
})
class HostComponent {
  readonly day = signal<string | null>('2026-11-19');
  readonly stay = signal<DateRange | null>(null);
}

const day = (root: Element, iso: string) =>
  root.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;

describe('CalendarComponent', () => {
  it('shows the month, names each day and moves with the keyboard', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const [single] = fixture.nativeElement.querySelectorAll('ui-calendar');

    expect(single.querySelector('h2').textContent.trim()).toBe('November 2026');
    // en-GB weeks start on Monday; 1 November 2026 is a Sunday.
    expect(single.querySelector('th').getAttribute('abbr')).toBe('Monday');
    expect(
      single
        .querySelectorAll('tbody tr')[0]
        .querySelectorAll('td')[6]
        .textContent.trim(),
    ).toBe('1');
    const picked = day(single, '2026-11-19');
    expect(picked.getAttribute('aria-label')).toBe(
      'Thursday, 19 November 2026',
    );
    expect(picked.tabIndex).toBe(0);
    expect(picked.closest('td')!.getAttribute('aria-selected')).toBe('true');
    expect(day(single, '2026-11-02').getAttribute('aria-disabled')).toBe(
      'true',
    );

    picked.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    await fixture.whenStable();
    expect(day(single, '2026-11-26').tabIndex).toBe(0);

    day(single, '2026-11-26').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }),
    );
    await fixture.whenStable();
    expect(single.querySelector('h2').textContent.trim()).toBe('December 2026');

    day(single, '2026-12-01').click();
    expect(fixture.componentInstance.day()).toBe('2026-12-01');

    // Before min: nothing changes, and the month can't go back past it.
    single.querySelector('[aria-label="Previous month"]').click();
    await fixture.whenStable();
    day(single, '2026-11-02').click();
    expect(fixture.componentInstance.day()).toBe('2026-12-01');
    expect(single.querySelector('[aria-label="Previous month"]').disabled).toBe(
      true,
    );
  });

  it('zooms out to the years and months, inside min and max', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const [single, stay] =
      fixture.nativeElement.querySelectorAll('ui-calendar');
    const opener = (root: Element, view: string) =>
      root.querySelector<HTMLButtonElement>(`[data-view="${view}"]`)!;
    const arrows = (root: Element) =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.ui-calendar__nav'));
    const title = (root: Element) =>
      root.querySelector('h2')!.textContent!.trim();
    const click = async (button: HTMLElement) => {
      button.click();
      await fixture.whenStable();
    };
    const press = async (key: string) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      });
      document.activeElement!.dispatchEvent(event);
      await fixture.whenStable();
    };

    // A year, then its months, then its days.
    const start = title(stay);
    expect(opener(stay, 'years').getAttribute('aria-label')).toMatch(
      /^year: \d{4}$/,
    );
    await click(opener(stay, 'years'));
    expect(opener(stay, 'years').getAttribute('aria-expanded')).toBe('true');
    expect(arrows(stay)[0].getAttribute('aria-label')).toBe('10 years ago');
    while (!day(stay, '1993-01-01')) await click(arrows(stay)[0]);
    expect(title(stay)).toBe('1990 – 1999');
    await click(day(stay, '1993-01-01'));
    expect(title(stay)).toBe('1993');
    expect(arrows(stay)[0].getAttribute('aria-label')).toBe('last year');
    await click(day(stay, '1993-08-01'));
    expect(title(stay)).toBe('August 1993');
    expect(document.activeElement!.getAttribute('data-date')).toMatch(
      /^1993-08/,
    );

    // Escape gives up the jump, returns to the button and does not reach the popup.
    const outside = vi.fn();
    document.body.addEventListener('keydown', outside);
    await click(opener(stay, 'months'));
    await press('ArrowDown');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Nov 1993');
    outside.mockClear();
    await press('Escape');
    expect(outside).not.toHaveBeenCalled();
    expect(title(stay)).toBe('August 1993');
    expect(document.activeElement).toBe(opener(stay, 'months'));
    await press('Escape');
    expect(outside).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('keydown', outside);
    expect(start).not.toBe('August 1993');

    // min is 3 November 2026.
    await click(opener(single, 'months'));
    expect(arrows(single)[0].disabled).toBe(true);
    const october = day(single, '2026-10-01');
    expect(october.getAttribute('aria-disabled')).toBe('true');
    await click(october);
    expect(title(single)).toBe('2026');
    await click(opener(single, 'years'));
    expect(arrows(single)[0].disabled).toBe(true);
    expect(day(single, '2025-01-01').getAttribute('aria-disabled')).toBe(
      'true',
    );
    await click(day(single, '2027-01-01'));
    await click(day(single, '2027-03-01'));
    expect(title(single)).toBe('March 2027');
    fixture.nativeElement.remove();
  });

  it('picks a range in either order', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const range = fixture.nativeElement.querySelectorAll('ui-calendar')[1];
    const month = fixture.componentInstance; // today's month is shown
    const [a, b, c] = Array.from(
      range.querySelectorAll('.ui-calendar__day'),
    ).slice(9, 12) as HTMLButtonElement[];

    c.click();
    a.click();
    await fixture.whenStable();
    expect(month.stay()).toEqual({
      start: a.dataset['date'],
      end: c.dataset['date'],
    });
    expect(b.classList).toContain('ui-calendar__day--in-range');
    expect(a.classList).toContain('ui-calendar__day--selected');
    expect(b.closest('td')!.getAttribute('aria-selected')).toBe('true');
  });
});
