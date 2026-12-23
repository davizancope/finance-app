/**
 * Formata um valor guardado na menor unidade da moeda (centavos, no caso do real).
 *
 * @param valorMinimo Valor inteiro na menor unidade. Exemplo: 123456 equivale a R$ 1.234,56.
 * @param moeda Código ISO 4217 da moeda, como "BRL", "USD" ou "JPY".
 * @param idioma Código do idioma usado na formatação, como "pt-BR".
 * @returns Texto pronto para exibir, com símbolo e separadores do idioma.
 * @throws {RangeError} Quando o valor não é um inteiro seguro ou a moeda é inválida.
 */
export function formatarValor(valorMinimo: number, moeda: string, idioma: string): string {
  if (!Number.isSafeInteger(valorMinimo)) {
    throw new RangeError('O valor precisa ser um inteiro na menor unidade da moeda.');
  }

  const formatador = new Intl.NumberFormat(idioma, { style: 'currency', currency: moeda });
  // O real tem 2 casas decimais e o iene não tem nenhuma.
  const casasDecimais = formatador.resolvedOptions().maximumFractionDigits ?? 2;

  return formatador.format(valorMinimo / 10 ** casasDecimais);
}
