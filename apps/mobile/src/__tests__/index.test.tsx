import { render, screen } from '@testing-library/react-native';

import HomeScreen from '@/app/index';
import { texts } from '@/i18n';

describe('HomeScreen', () => {
  it('shows the title and the amount formatted by the core package', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText(texts.home.title)).toBeTruthy();
    expect(screen.getByText(/1\.234,56/)).toBeTruthy();
  });
});
