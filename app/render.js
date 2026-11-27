// render.js — potongan HTML kecil yang dipakai banyak halaman.
import { rupiah, percent } from './format.js';

// Bilah kemajuan horizontal: label kiri, angka kanan, bar di bawah.
export function progressBar(label, value, max, display, tone) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const cls = tone ? 'bar ' + tone : 'bar';
  return '<div class="meter"><div class="meter-head"><span>' + label + '</span><strong>' +
    display + '</strong></div><div class="track"><div class="' + cls +
    '" style="width:' + pct + '%"></div></div></div>';
}

// Donat sederhana dari conic-gradient — tanpa gambar, tanpa library.
export function donut(parts, totalText) {
  let start = 0;
  const stops = parts.map((part) => {
    const from = start;
    start += part.share;
    return part.color + ' ' + from + '% ' + start + '%';
  }).join(', ');
  const legend = parts.map((part) =>
    '<li><span class="dot" style="background:' + part.color + '"></span>' +
    part.label + ' <strong>' + part.text + '</strong></li>').join('');
  return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' +
    stops + ')"><div class="donut-hole"><span>Total</span><strong>' +
    totalText + '</strong></div></div><ul class="legend">' + legend + '</ul></div>';
}

// Kartu angka besar: label kecil, nilai besar, keterangan kecil.
export function statCard(label, value, note, tone) {
  return '<article class="stat' + (tone ? ' ' + tone : '') + '"><p class="stat-label">' +
    label + '</p><p class="stat-value">' + value + '</p><p class="stat-note">' +
    note + '</p></article>';
}

// Vonis satu kalimat untuk bulan ini, dari angka yang sebenarnya.
export function verdictLine(needsPct, wantsPct, savePct) {
  const bits = [];
  bits.push(needsPct <= 50
    ? 'Kebutuhan ' + needsPct + '% — di bawah batas 50%, bagus.'
    : 'Kebutuhan ' + needsPct + '% — di atas batas 50%, perlu dipangkas.');
  bits.push(wantsPct <= 30
    ? 'Keinginan ' + wantsPct + '% — masih di bawah 30%.'
    : 'Keinginan ' + wantsPct + '% — melewati 30%, tahan dulu.');
  bits.push(savePct >= 20
    ? 'Tabungan ' + savePct + '% — target 20% tercapai.'
    : 'Tabungan ' + savePct + '% — di bawah target 20%.');
  return bits.join(' ');
}

export { percent, rupiah };
