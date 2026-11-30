import { render } from '@testing-library/react';
import { I18nProvider } from 'react-aria-components';
import { Meter } from './actions';
import { Progress } from './loading';

describe('percentages', () => {
  it.each([
    ['en-US', '64%'],
    ['ar-EG', '٦٤'],
  ])('follow the I18nProvider: %s', (locale, text) => {
    const { container } = render(
      <I18nProvider locale={locale}>
        <Progress label="Upload" value={64} />
        <Meter label="Storage" value={64} />
      </I18nProvider>,
    );
    for (const kit of ['progress', 'meter'])
      expect(
        container.querySelector(`.ui-${kit}__head`)?.textContent,
      ).toContain(text);
  });
});
