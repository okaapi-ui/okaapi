import { fireEvent, render, screen, within } from '@testing-library/react';
import { I18nProvider } from 'react-aria-components';
import { Calendar, RangeCalendar } from './calendar.js';

describe('Calendar', () => {
  it('names each day, marks the picked one and returns ISO dates', () => {
    const onChange = vi.fn();
    const { container } = render(
      <I18nProvider locale="en-GB">
        <Calendar
          label="Delivery"
          defaultValue="2026-11-19"
          min="2026-11-03"
          onChange={onChange}
        />
      </I18nProvider>,
    );
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(
      'November 2026',
    );
    const picked = container.querySelector('.ui-calendar__day--selected')!;
    expect(picked.textContent).toBe('19');
    expect(
      container.querySelector('.ui-calendar__day--disabled'),
    ).not.toBeNull();
    fireEvent.click(within(screen.getByRole('grid')).getByText('20'));
    expect(onChange).toHaveBeenCalledWith('2026-11-20');
  });

  it('zooms out to the years and months, inside min and max', () => {
    const outside = vi.fn();
    render(
      <I18nProvider locale="en-GB">
        <div onKeyDown={outside}>
          <Calendar label="Born" defaultValue="2026-11-19" max="2026-12-01" />
        </div>
      </I18nProvider>,
    );
    const button = (name: string | RegExp) =>
      screen.getByRole<HTMLButtonElement>('button', { name });
    const title = () =>
      document.getElementById(
        screen.getByRole('grid').getAttribute('aria-labelledby')!,
      )!.textContent;

    fireEvent.click(button('year: 2026'));
    expect(title()).toBe('2020 – 2029');
    expect(button('in 10 years').disabled).toBe(true);
    expect(button('2027').getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(button('2026'));
    for (let i = 0; i < 3; i++) fireEvent.click(button('10 years ago'));
    expect(title()).toBe('1990 – 1999');
    fireEvent.click(button('1993'));
    expect(title()).toBe('1993');
    fireEvent.click(button('Aug 1993'));
    expect(screen.getByRole('grid').getAttribute('aria-label')).toContain(
      'August 1993',
    );
    expect(document.activeElement!.getAttribute('aria-label')).toContain(
      '19 August 1993',
    );

    // Escape gives up the jump, returns to the button and does not reach the popup.
    fireEvent.click(button('month: August'));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(button('Nov 1993'));
    outside.mockClear();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(outside).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button('month: August'));
  });

  it('fills a range between its two ends', () => {
    const { container } = render(
      <RangeCalendar
        label="Stay"
        defaultValue={{ start: '2026-11-10', end: '2026-11-13' }}
      />,
    );
    expect(
      container.querySelectorAll('.ui-calendar__day--selected'),
    ).toHaveLength(2);
    expect(
      container.querySelectorAll('.ui-calendar__day--in-range'),
    ).toHaveLength(2);
  });
});
