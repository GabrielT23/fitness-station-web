/** CPF and e-mail checks shared by the profile settings and the PIX payment form. */

export const onlyDigits = (v: string) => v.replace(/\D/g, '');

/** Formats up to 11 digits as 000.000.000-00 while the user types. */
export function formatCpf(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

/** Checks the two check digits, as Mercado Pago does; rejects repeated digits like 111.111.111-11. */
export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const checkDigit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return checkDigit(9) === Number(d[9]) && checkDigit(10) === Number(d[10]);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (value: string) => EMAIL_RE.test(value.trim());

/** Error message for a CPF field, or null. Empty is allowed unless required. */
export function cpfError(value: string, required = false): string | null {
  const d = onlyDigits(value);
  if (!d) return required ? 'Informe seu CPF.' : null;
  if (d.length !== 11) return 'O CPF deve ter 11 dígitos.';
  if (!isValidCpf(d)) return 'CPF inválido. Confira os números digitados.';
  return null;
}

/** Error message for an e-mail field, or null. Empty is allowed unless required. */
export function emailError(value: string, required = false): string | null {
  if (!value.trim()) return required ? 'Informe seu e-mail.' : null;
  if (!isValidEmail(value)) return 'E-mail inválido. Use o formato nome@exemplo.com.';
  return null;
}

/** The API's error message, when it sent a readable one. */
export function apiMessage(error: unknown): string | null {
  const data = (error as { response?: { status?: number; data?: { message?: unknown } } })?.response;
  if (!data || (data.status ?? 500) >= 500) return null;
  const msg = data.data?.message;
  if (typeof msg === 'string') return msg;
  if (Array.isArray(msg) && typeof msg[0] === 'string') return msg[0];
  return null;
}
