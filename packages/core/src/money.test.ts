import { formatMoney } from './money';

/**
 * Replaces the special space that Intl adds after the symbol with a regular one.
 *
 * @param text Formatted text.
 * @returns Text with regular spaces only.
 */
function normalizeSpaces(text: string): string {
  return text.replace(/\s/g, ' ');
}

describe('formatMoney', () => {
  it('formats cents as Brazilian reais', () => {
    expect(normalizeSpaces(formatMoney(123456, 'BRL', 'pt-BR'))).toBe('R$ 1.234,56');
  });

  it('keeps the sign of a refund', () => {
    expect(normalizeSpaces(formatMoney(-500, 'BRL', 'pt-BR'))).toBe('-R$ 5,00');
  });

  it('respects a currency without decimal places', () => {
    expect(formatMoney(1500, 'JPY', 'en-US')).toBe('¥1,500');
  });

  it('rejects a fractional amount', () => {
    expect(() => formatMoney(10.5, 'BRL', 'pt-BR')).toThrow(RangeError);
  });
});
