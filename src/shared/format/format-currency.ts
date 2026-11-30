const COLON_SYMBOL = '₡';
const NO_BREAK_SPACE = ' ';
const THOUSANDS_GROUP_SIZE = 3;

/** `15000` -> `15 000`. El agrupador se arma a mano: `es` no agrupa los números de 4 dígitos. */
export function formatThousands(amount: number): string {
  const digits = String(Math.trunc(amount));
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= THOUSANDS_GROUP_SIZE) {
    groups.unshift(digits.slice(Math.max(0, end - THOUSANDS_GROUP_SIZE), end));
  }
  return groups.join(NO_BREAK_SPACE);
}

/** `15000` -> `₡15 000`. */
export function formatCurrency(amount: number): string {
  return `${COLON_SYMBOL}${formatThousands(amount)}`;
}
