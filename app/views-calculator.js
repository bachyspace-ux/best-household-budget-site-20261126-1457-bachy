// views-calculator.js — aturan 50/30/20 yang bisa digeser. Geser slider,
// target tiap kelompok, bar aktual-vs-target, dan vonis bulan itu langsung
// menghitung ulang. Termasuk kalkulator what-if potong langganan.
import { state, totalIncome, totalByCategory, totalSavingsMonthly, reconciliation } from './data.js';
import { rupiah, percent, wholePercent } from './format.js';
import { progressBar, verdictLine } from './render.js';
import { renderCurrent } from './router.js';

function clampSplit() {
  if (state.splitNeeds + state.splitWants > 100) {
    state.splitWants = 100 - state.splitNeeds;
  }
  if (state.splitNeeds < 0) state.splitNeeds = 0;
  if (state.splitWants < 0) state.splitWants = 0;
}

export function renderCalculator() {
  clampSplit();
  const income = totalIncome();
  const savePct = 100 - state.splitNeeds - state.splitWants;
  const needs = totalByCategory('Kebutuhan');
  const wants = totalByCategory('Keinginan');
  const saved = totalSavingsMonthly();
  const needsPct = wholePercent(needs, income);
  const wantsPct = wholePercent(wants, income);
  const savedPct = wholePercent(saved, income);

  const targetNeeds = Math.round(income * state.splitNeeds / 100);
  const targetWants = Math.round(income * state.splitWants / 100);
  const targetSave = Math.round(income * savePct / 100);

  const extraYear = state.cutSubscriptions * 12;
  const newMonthlySave = saved + state.cutSubscriptions;
  const emergencyMonthly = 1500000 + state.cutSubscriptions;
  const emergencyMonths = Math.ceil(6000000 / emergencyMonthly);

  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">Pemasukan Rp 12.500.000 · November 2026</p>' +
    '<h1>Kalkulator 50/30/20</h1>' +
    '<p class="lede">Geser pembagiannya dan lihat target tiap kelompok berubah. ' +
    'Bar di bawah membandingkan targetmu dengan kenyataan bulan ini.</p></header>' +

    '<article class="card"><h2>Geser pembagianmu</h2>' +
    '<div class="sliders">' +
    '<label>Kebutuhan <strong id="needs-pct">' + state.splitNeeds + '%</strong> ' +
    '<span class="target-amount">target ' + rupiah(targetNeeds) + '</span>' +
    '<input id="slider-needs" type="range" min="30" max="70" value="' + state.splitNeeds + '"></label>' +
    '<label>Keinginan <strong id="wants-pct">' + state.splitWants + '%</strong> ' +
    '<span class="target-amount">target ' + rupiah(targetWants) + '</span>' +
    '<input id="slider-wants" type="range" min="10" max="50" value="' + state.splitWants + '"></label>' +
    '<p class="split-save">Tabungan <strong>' + savePct + '%</strong> ' +
    '<span class="target-amount">target ' + rupiah(targetSave) + '</span> ' +
    '<span class="muted">(sisanya — otomatis mengikuti dua slider di atas)</span></p>' +
    '</div></article>' +

    '<div class="cols"><article class="card"><h2>Target vs kenyataan</h2>' +
    progressBar('Kebutuhan', needs, targetNeeds,
      rupiah(needs) + ' dari target ' + rupiah(targetNeeds) + ' (' + needsPct + '%)', needs <= targetNeeds ? 'green' : 'red') +
    progressBar('Keinginan', wants, targetWants,
      rupiah(wants) + ' dari target ' + rupiah(targetWants) + ' (' + wantsPct + '%)', wants <= targetWants ? 'green' : 'red') +
    progressBar('Tabungan', saved, targetSave,
      rupiah(saved) + ' dari target ' + rupiah(targetSave) + ' (' + savedPct + '%)', saved >= targetSave ? 'green' : 'red') +
    '<p class="verdict"><strong>Vonis bulan ini:</strong> ' + verdictLine(needsPct, wantsPct, savedPct) +
    ' Sisa ' + rupiah(reconciliation().left) + ' belum dialokasikan.</p></article>' +

    '<article class="card"><h2>What-if: potong langganan</h2>' +
    '<p class="lede">Langganan sekarang Rp 450.000/bulan (internet 250rb + streaming 200rb). ' +
    'Berapa yang bisa dipotong?</p>' +
    '<label class="slider-label">Potong <strong id="cut-amount">' + rupiah(state.cutSubscriptions) + '</strong> /bulan' +
    '<input id="slider-cut" type="range" min="0" max="300000" step="50000" value="' + state.cutSubscriptions + '"></label>' +
    '<ul class="rows">' +
    '<li><span>Tabungan/bulan jadi</span><strong>' + rupiah(newMonthlySave) + '</strong></li>' +
    '<li><span>Tabungan tahunan bertambah</span><strong>+' + rupiah(extraYear) + '</strong></li>' +
    '<li><span>Dana darurat (kurang Rp 6.000.000) selesai dalam</span><strong>' +
    emergencyMonths + ' bulan lagi</strong></li>' +
    '<li><span>Total tabungan setahun jadi</span><strong>' + rupiah(newMonthlySave * 12) + '</strong></li>' +
    '</ul>' +
    '<p class="card-note">Contoh: potong langganan Rp 150.000/bulan → tabungan tahunan ' +
    '+Rp 1.800.000. Uang yang sama, dialihkan dari streaming ke dana darurat.</p>' +
    '</article></div></section>';
}

export function bindCalculator() {
  const needs = document.getElementById('slider-needs');
  const wants = document.getElementById('slider-wants');
  const cut = document.getElementById('slider-cut');
  if (needs) {
    needs.addEventListener('input', () => {
      state.splitNeeds = Number(needs.value);
      if (state.splitNeeds + state.splitWants > 100) state.splitWants = 100 - state.splitNeeds;
      renderCurrent();
    });
  }
  if (wants) {
    wants.addEventListener('input', () => {
      state.splitWants = Number(wants.value);
      if (state.splitNeeds + state.splitWants > 100) state.splitNeeds = 100 - state.splitWants;
      renderCurrent();
    });
  }
  if (cut) {
    cut.addEventListener('input', () => {
      state.cutSubscriptions = Number(cut.value);
      renderCurrent();
    });
  }
}
