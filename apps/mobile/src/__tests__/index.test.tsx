import { render, screen } from '@testing-library/react-native';

import TelaInicial from '@/app/index';
import { textos } from '@/textos';

describe('TelaInicial', () => {
  it('mostra o título e o valor formatado pelo pacote core', async () => {
    await render(<TelaInicial />);

    expect(screen.getByText(textos.inicio.titulo)).toBeTruthy();
    expect(screen.getByText(/1\.234,56/)).toBeTruthy();
  });
});
