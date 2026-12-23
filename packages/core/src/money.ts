/**
 * Formats an amount stored in the currency's smallest unit (cents, for the Brazilian real).
 *
 * @param amount Integer amount in the smallest unit. Example: 123456 is R$ 1,234.56.
 * @param currency ISO 4217 currency code, such as "BRL", "USD" or "JPY".
 * @param locale Locale used for formatting, such as "pt-BR".
 * @returns Text ready to display, with the symbol and separators of the locale.
 * @throws {RangeError} When the amount is not a safe integer or the currency is invalid.
 */
export function formatMoney(amount: number, currency: string, locale: string): string {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError('The amount must be an integer in the smallest unit of the currency.');
  }

  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
  // The Brazilian real has 2 decimal places and the yen has none.
  const decimalPlaces = formatter.resolvedOptions().maximumFractionDigits ?? 2;

  return formatter.format(amount / 10 ** decimalPlaces);
}
