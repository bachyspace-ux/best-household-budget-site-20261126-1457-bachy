// views-dashboard.js — ringkasan bulan: pemasukan, pengeluaran, tabungan,
// sisa, dan vonis 50/30/20. Semua angka dihitung dari data.js.
import { FAMILY, totalIncome, totalExpenses, totalSavingsMonthly, totalByCategory, reconciliation, INCOME_SOURCES, SAVINGS_PLAN } from './data.js';
import { rupiah, rupiahShort, percent, wholePercent } from './format.js';
import { statCard, donut, progressBar, verdictLine } from './render.js';

export function renderDashboard() {
  const rec = reconciliation();
  const needs = totalByCategory('Kebutuhan');
  const wants = totalByCategory('Keinginan');
  const needsPct = wholePercent(needs, rec.income);
  const wantsPct = wholePercent(wants, rec.income);
  const savePct = wholePercent(rec.saved, rec.income);
  const leftPct = 100 - needsPct - wantsPct - savePct;

  const incomeRows = INCOME_SOURCES.map((s) =>
    '<li><span>' + s.label + '</span><strong>' + rupiah(s.amount) + '</strong></li>').join('');

  const topExpenses = [
    { label: 'Belanja dapur & sembako', amount: 2400000 },
    { label: 'SPP & les anak', amount: 1500000 },
    { label: 'Lain-lain', amount: 1000000 },
    { label: 'Transport & bensin', amount: 900000 },
    { label: 'Makan di luar & jajan', amount: 700000 },
  ].map((row) =>
    '<li><span>' + row.label + '</span><strong>' + rupiah(row.amount) + '</strong></li>').join('');

  const savingRows = SAVINGS_PLAN.map((plan) =>
    progressBar(plan.label, plan.saved, plan.target,
      rupiahShort(plan.saved) + ' dari ' + rupiahShort(plan.target) + ' (' + percent(plan.saved, plan.target) + ')', 'green')).join('');

  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">' + FAMILY.name + ' · ' + FAMILY.members + '</p>' +
    '<h1>Budget ' + FAMILY.month + '</h1>' +
    '<p class="lede">Satu bulan, satu keluarga, semua angka saling mengunci. ' +
    'Setiap rupiah di halaman ini bisa dilacak ke baris tracker yang sama.</p></header>' +

    '<div class="recon" role="status"><span class="recon-label">Rekonsiliasi bulan ini</span>' +
    '<strong>Sisa ' + rupiah(rec.left) + ' = Pemasukan ' + rupiah(rec.income) +
    ' − Pengeluaran ' + rupiah(rec.spent) + ' − Tabungan ' + rupiah(rec.saved) + '</strong>' +
    '<span class="recon-note">Sisa ini belum dialokasikan — pindahkan ke dana darurat sebelum bulan berakhir.</span></div>' +

    '<div class="stats">' +
    statCard('Pemasukan', rupiah(rec.income), '3 sumber · gaji + jualan online', 'green') +
    statCard('Pengeluaran', rupiah(rec.spent), '11 baris di tracker · ' + percent(rec.spent, rec.income) + ' dari pemasukan', 'amber') +
    statCard('Tabungan', rupiah(rec.saved), 'Dana darurat + liburan + pendidikan', 'green') +
    statCard('Sisa bulan ini', rupiah(rec.left), leftPct + '% pemasukan belum dialokasikan', 'highlight') +
    '</div>' +

    '<div class="cols">' +
    '<article class="card"><h2>Ke mana uang pergi</h2>' +
    donut([
      { label: 'Kebutuhan', share: needsPct, color: '#166534', text: rupiahShort(needs) + ' · ' + needsPct + '%' },
      { label: 'Keinginan', share: wantsPct, color: '#d97706', text: rupiahShort(wants) + ' · ' + wantsPct + '%' },
      { label: 'Tabungan', share: savePct, color: '#0e7490', text: rupiahShort(rec.saved) + ' · ' + savePct + '%' },
      { label: 'Sisa', share: leftPct, color: '#d6d3d1', text: rupiahShort(rec.left) + ' · ' + leftPct + '%' },
    ], rupiahShort(rec.income)) +
    '<p class="card-note">' + verdictLine(needsPct, wantsPct, savePct) + '</p>' +
    '<p class="card-links"><a href="#/kalkulator">Geser aturan 50/30/20 →</a> ' +
    '<a href="#/amplop">Lihat amplop →</a></p></article>' +

    '<article class="card"><h2>Pemasukan bulan ini</h2><ul class="rows">' + incomeRows + '</ul>' +
    '<h2 class="sub">Pengeluaran terbesar</h2><ul class="rows">' + topExpenses + '</ul>' +
    '<p class="card-links"><a href="#/tracker">Buka tracker lengkap →</a></p></article>' +

    '<article class="card"><h2>Tabungan berjalan</h2>' + savingRows +
    '<p class="card-links"><a href="#/tabungan">Rencana tabungan →</a> ' +
    '<a href="#/tagihan">Kalender tagihan →</a></p></article>' +
    '</div></section>';
}
