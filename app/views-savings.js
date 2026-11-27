// views-savings.js — rencana tabungan: tiga target, progres, bulan menuju
// selesai, dan what-if bila sisa bulan ikut ditabung.
import { SAVINGS_PLAN, totalSavingsMonthly, reconciliation, state } from './data.js';
import { rupiah, percent, monthsToGo } from './format.js';
import { progressBar } from './render.js';
import { renderCurrent } from './router.js';

export function renderSavings() {
  const rec = reconciliation();
  const monthly = totalSavingsMonthly();
  const boost = state.cutSubscriptions;

  const cards = SAVINGS_PLAN.map((plan) => {
    const months = monthsToGo(plan.target, plan.saved, plan.monthly);
    const monthsBoost = monthsToGo(plan.target, plan.saved, plan.monthly + (plan.id === 's1' ? boost : 0));
    const done = months === 0 ? 'Selesai — target tercapai.' :
      'Selesai dalam <strong>' + months + ' bulan</strong> lagi dengan iuran ' + rupiah(plan.monthly) + '/bulan.';
    const boostLine = plan.id === 's1' && boost > 0
      ? '<p class="card-note">Dengan potongan langganan ' + rupiah(boost) + '/bulan: selesai dalam ' +
        monthsBoost + ' bulan, dan total tabungan setahun naik ' + rupiah(boost * 12) + '.</p>' : '';
    return '<article class="card"><h2>' + plan.label + '</h2>' +
      progressBar('Terkumpul', plan.saved, plan.target,
        rupiah(plan.saved) + ' dari ' + rupiah(plan.target) + ' (' + percent(plan.saved, plan.target) + ')', 'green') +
      '<ul class="rows">' +
      '<li><span>Iuran/bulan</span><strong>' + rupiah(plan.monthly) + '</strong></li>' +
      '<li><span>Kurang</span><strong>' + rupiah(plan.target - plan.saved) + '</strong></li>' +
      '<li><span>Status</span><strong>' + done + '</strong></li></ul>' + boostLine + '</article>';
  }).join('');

  const withLeft = monthly + rec.left;
  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">Tabungan bulan ini ' + rupiah(monthly) + ' dari pemasukan Rp 12.500.000</p>' +
    '<h1>Rencana Tabungan</h1>' +
    '<p class="lede">Tiga target, satu iuran bulanan. Dana darurat didahulukan — ' +
    'targetnya 6 bulan pengeluaran kebutuhan.</p></header>' +

    '<div class="recon" role="status"><span class="recon-label">Keputusan tercepat bulan ini</span>' +
    '<strong>Sisa ' + rupiah(rec.left) + ' kalau ikut ditabung, tabungan bulan ini jadi ' +
    rupiah(withLeft) + ' (' + percent(withLeft, rec.income) + ' dari pemasukan)</strong>' +
    '<span class="recon-note">Satu ketukan di bawah memindahkan seluruh sisa ke dana darurat — ' +
    'angka dashboard dan amplop ikut berubah.</span></div>' +

    '<div class="cols">' + cards + '</div>' +

    '<article class="card"><h2>Pindahkan sisa bulan ke dana darurat</h2>' +
    '<p class="lede">Sisa ' + rupiah(rec.left) + ' sekarang belum dialokasikan. ' +
    'Pindahkan ke Dana Darurat: terkumpul jadi ' + rupiah(9000000 + rec.left) +
    ' dari target Rp 15.000.000 (' + percent(9000000 + rec.left, 15000000) + '), ' +
    'selesai dalam ' + monthsToGo(15000000, 9000000 + rec.left, 1500000) + ' bulan lagi.</p>' +
    '<button type="button" class="btn" id="move-left">Pindahkan ' + rupiah(rec.left) + ' ke Dana Darurat</button>' +
    '<p class="card-note" id="move-note">Dana darurat bulan ini: iuran Rp 1.500.000 + pindahan ini. ' +
    'Tabungan bulan ini naik jadi ' + rupiah(monthly + rec.left) + '.</p></article>' +
    '</section>';
}

export function bindSavings() {
  const button = document.getElementById('move-left');
  if (!button) return;
  button.addEventListener('click', () => {
    const rec = reconciliation();
    if (rec.left <= 0) return;
    const plan = SAVINGS_PLAN.find((item) => item.id === 's1');
    plan.saved += rec.left;
    plan.monthly += rec.left;
    const note = document.getElementById('move-note');
    if (note) note.textContent = 'Sudah dipindahkan. Dana darurat sekarang ' + rupiah(plan.saved) +
      ' — cek dashboard: tabungan naik dan sisa bulan jadi Rp 0.';
    button.disabled = true;
    button.textContent = 'Sudah dipindahkan ✓';
    window.setTimeout(() => renderCurrent(), 900);
  });
}
