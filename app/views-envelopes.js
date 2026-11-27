// views-envelopes.js — sistem amplop: tiap kelompok belanja punya anggaran,
// terpakai (dihitung dari baris tracker), dan sisa yang nyata. Tombol tambah
// mencatat belanja baru ke tracker DAN ke amplop ini sekaligus.
import { state, ENVELOPES, envelopeStatus, totalEnvelopeLeft, totalIncome, totalSavingsMonthly } from './data.js';
import { rupiah, percent } from './format.js';
import { progressBar } from './render.js';
import { renderCurrent } from './router.js';

export function renderEnvelopes() {
  const envs = envelopeStatus();
  const totalBudget = envs.reduce((sum, env) => sum + env.budget, 0);
  const totalSpent = envs.reduce((sum, env) => sum + env.spent, 0);
  const totalLeft = totalEnvelopeLeft();
  const unbudgeted = totalIncome() - totalBudget - totalSavingsMonthly();

  const cards = envs.map((env) => {
    const tone = env.left < 0 ? 'red' : (env.left === 0 ? 'amber' : 'green');
    const status = env.left < 0
      ? 'LEBIH ' + rupiah(-env.left) + ' dari anggaran — pangkas minggu ini.'
      : (env.left === 0 ? 'Pas — anggaran habis tepat.' : 'Sisa ' + rupiah(env.left) + ' aman dipakai sampai akhir bulan.');
    return '<article class="card env"><h2>' + env.label + '</h2>' +
      (env.note ? '<p class="muted">' + env.note + '</p>' : '') +
      progressBar('Terpakai', env.spent, env.budget,
        rupiah(env.spent) + ' dari ' + rupiah(env.budget) + ' (' + percent(env.spent, env.budget) + ')', tone) +
      '<p class="env-left"><strong>Sisa amplop: ' + rupiah(env.left) + '</strong><br>' + status + '</p>' +
      '<div class="env-actions"><button type="button" class="btn small" data-env="' + env.id + '" data-amount="50000">+ Rp 50rb belanja</button>' +
      '<button type="button" class="btn small ghost" data-env="' + env.id + '" data-amount="100000">+ Rp 100rb belanja</button></div>' +
      '</article>';
  }).join('');

  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">9 amplop · anggaran total Rp 9.250.000</p>' +
    '<h1>Amplop Bulanan</h1>' +
    '<p class="lede">Uang dibagi ke amplop di awal bulan. Amplop kosong berarti ' +
    'berhenti belanja di kelompok itu — bukan pinjam dari amplop lain.</p></header>' +

    '<div class="recon" role="status"><span class="recon-label">Sisa amplop bertemu sisa bulan</span>' +
    '<strong>Sisa amplop ' + rupiah(totalLeft) + ' + dana belum dianggarkan ' + rupiah(unbudgeted) +
    ' = Sisa bulan ' + rupiah(totalLeft + unbudgeted) + '</strong>' +
    '<span class="recon-note">Terpakai amplop ' + rupiah(totalSpent) + ' = pengeluaran tracker ' +
    rupiah(totalSpent) + '. Satu angka, dua tempat.</span></div>' +

    '<div class="env-grid">' + cards + '</div>' +
    '<p class="card-note">Tombol “+ belanja” mencatat pengeluaran baru ke tracker dan ' +
    'langsung mengurangi sisa amplop ini. Coba di amplop Dapur — dashboard ikut berubah.</p>' +
    '</section>';
}

export function bindEnvelopes() {
  document.querySelectorAll('[data-env]').forEach((button) => {
    button.addEventListener('click', () => {
      const env = ENVELOPES.find((item) => item.id === button.getAttribute('data-env'));
      if (!env) return;
      const amount = Number(button.getAttribute('data-amount'));
      const id = 'u' + Date.now();
      const first = state.expenses.find((row) => row.id === env.expenseIds[0]);
      state.expenses.push({
        id,
        date: '27 Nov',
        label: env.label + ' (tambahan)',
        category: first ? first.category : 'Kebutuhan',
        amount,
      });
      env.expenseIds.push(id);
      renderCurrent();
    });
  });
}
