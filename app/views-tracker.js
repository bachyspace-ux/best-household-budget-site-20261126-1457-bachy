// views-tracker.js — daftar semua pengeluaran November. Tambah baris,
// hapus baris, total jalan dan rekonsiliasi ikut berubah langsung.
import { state, totalExpenses, totalIncome, totalSavingsMonthly, reconciliation } from './data.js';
import { rupiah, escapeHtml } from './format.js';
import { renderCurrent } from './router.js';

function expenseRows() {
  return state.expenses.map((row) =>
    '<tr><td>' + escapeHtml(row.date) + '</td><td>' + escapeHtml(row.label) + '</td>' +
    '<td><span class="tag ' + (row.category === 'Kebutuhan' ? 'need' : 'want') + '">' +
    row.category + '</span></td>' +
    '<td class="num">' + rupiah(row.amount) + '</td>' +
    '<td><button type="button" class="del" data-del="' + row.id + '" aria-label="Hapus ' +
    escapeHtml(row.label) + '">Hapus</button></td></tr>').join('');
}

export function renderTracker() {
  const rec = reconciliation();
  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">Semua pengeluaran November 2026</p>' +
    '<h1>Tracker Pengeluaran</h1>' +
    '<p class="lede">Total di sini harus sama dengan pengeluaran di dashboard dan ' +
    'dengan jumlah terpakai di amplop — semuanya membaca daftar yang sama.</p></header>' +

    '<div class="recon" role="status"><span class="recon-label">Total berjalan</span>' +
    '<strong>Pengeluaran ' + rupiah(rec.spent) + ' dari pemasukan ' + rupiah(rec.income) +
    ' — sisa setelah tabungan ' + rupiah(rec.saved) + ' adalah ' + rupiah(rec.left) + '</strong></div>' +

    '<article class="card"><table class="ledger"><thead><tr>' +
    '<th>Tanggal</th><th>Pengeluaran</th><th>Kategori</th><th class="num">Jumlah</th><th></th>' +
    '</tr></thead><tbody>' + expenseRows() + '</tbody>' +
    '<tfoot><tr><td colspan="3">Total ' + state.expenses.length + ' baris</td>' +
    '<td class="num"><strong>' + rupiah(totalExpenses()) + '</strong></td><td></td></tr></tfoot></table></article>' +

    '<article class="card"><h2>Tambah pengeluaran</h2>' +
    '<form id="add-expense" class="form">' +
    '<label>Tanggal <input name="date" value="27 Nov" required></label>' +
    '<label>Nama pengeluaran <input name="label" placeholder="cth: Beli gas LPG" required></label>' +
    '<label>Kategori <select name="category"><option>Kebutuhan</option><option>Keinginan</option></select></label>' +
    '<label>Jumlah (Rp) <input name="amount" type="number" min="1000" step="1000" placeholder="50000" required></label>' +
    '<button type="submit" class="btn">Tambah ke tracker</button></form>' +
    '<p class="card-note">Baris baru langsung masuk ke total, ke donat dashboard, ' +
    'dan ke hitungan 50/30/20. Hapus baris dengan tombol Hapus di tabel.</p></article>' +
    '</section>';
}

export function bindTracker() {
  const form = document.getElementById('add-expense');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      if (!amount || amount <= 0) return;
      state.expenses.push({
        id: 'u' + Date.now(),
        date: String(data.get('date') || '27 Nov'),
        label: String(data.get('label') || '').trim(),
        category: String(data.get('category') || 'Kebutuhan'),
        amount,
      });
      renderCurrent();
    });
  }
  document.querySelectorAll('[data-del]').forEach((button) => {
    button.addEventListener('click', () => {
      state.expenses = state.expenses.filter((row) => row.id !== button.getAttribute('data-del'));
      renderCurrent();
    });
  });
}
