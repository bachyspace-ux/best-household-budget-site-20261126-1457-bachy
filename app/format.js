// format.js — semua tampilan angka situs. Satu tempat, satu cara tulis.
export function rupiah(amount) {
  const value = Math.round(amount);
  return 'Rp ' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rupiahShort(amount) {
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    return 'Rp ' + (Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (amount >= 1000) return 'Rp ' + Math.round(amount / 1000) + ' rb';
  return 'Rp ' + Math.round(amount);
}

export function percent(part, whole) {
  if (!whole) return '0%';
  return (Math.round((part / whole) * 1000) / 10).toString().replace('.', ',') + '%';
}

export function wholePercent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function monthsToGo(target, saved, monthly) {
  if (monthly <= 0) return null;
  const rest = target - saved;
  if (rest <= 0) return 0;
  return Math.ceil(rest / monthly);
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
