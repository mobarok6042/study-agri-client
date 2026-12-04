// Taka amount, e.g. "Tk 1,234.50".
export const tk = (n) =>
  `Tk ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Plain number with up to 2 decimals, e.g. "5.6".
export const amount = (n) => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

// Today's date as YYYY-MM-DD in local time (for date inputs).
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
