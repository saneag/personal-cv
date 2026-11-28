const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
export function parseMonth(value: string) {
  const match = MONTH.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, 1) : undefined;
}
export function formatMonth(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
export function monthLabel(value: string, locale: string, empty: string) {
  const date = parseMonth(value);
  if (!date) return empty;
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(date);
}
