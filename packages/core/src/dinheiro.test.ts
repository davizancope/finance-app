import { formatarValor } from './dinheiro';

/**
 * Troca o espaço especial que o Intl usa depois do símbolo por um espaço comum.
 *
 * @param texto Texto formatado.
 * @returns Texto apenas com espaços comuns.
 */
function normalizarEspacos(texto: string): string {
  return texto.replace(/\s/g, ' ');
}

describe('formatarValor', () => {
  it('formata centavos em reais', () => {
    expect(normalizarEspacos(formatarValor(123456, 'BRL', 'pt-BR'))).toBe('R$ 1.234,56');
  });

  it('mantém o sinal de um reembolso', () => {
    expect(normalizarEspacos(formatarValor(-500, 'BRL', 'pt-BR'))).toBe('-R$ 5,00');
  });

  it('respeita uma moeda sem casas decimais', () => {
    expect(formatarValor(1500, 'JPY', 'en-US')).toBe('¥1,500');
  });

  it('recusa um valor quebrado', () => {
    expect(() => formatarValor(10.5, 'BRL', 'pt-BR')).toThrow(RangeError);
  });
});
