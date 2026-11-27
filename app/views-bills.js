// views-bills.js — kalender tagihan November 2026: tanggal jatuh tempo di
// grid kalender, daftar tagihan dengan status, dan total yang sudah lunas
// vs yang masih menunggu. Klik tanggal untuk melihat tagihannya.
import { BILLS, billsDue, billsPaidTotal, billsPendingTotal, state } from './data.js';
import { rupiah } from './format.js';
import { renderCurrent } from './router.js';

// November 2026: 1 Nov jatuh pada hari Minggu. Minggu mulai Senin.
const YEAR = 2026;
const MONTH = 10; // 0 = Januari
const DAYS = 30;
const FIRST_OFFSET = 6; // Senin=0 ... Minggu=6; 1 Nov 2026 = Minggu

export function renderBills() {
  const paid = billsPaidTotal();
  const pending = billsPendingTotal();
  const total = paid + pending;

  const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  let cells = dayNames.map((d) => '<div class="cal-head">' + d + '</div>').join('');
  for (let i = 0; i < FIRST_OFFSET; i++) cells += '<div class="cal-day empty"></div>';
  for (let day = 1; day <= DAYS; day++) {
    const bills = BILLS.filter((bill) => bill.day === day);
    const marks = bills.map((bill) =>
      '<span class="cal-mark' + (bill.status === 'Lunas' || state.paidExtra.includes(bill.id) ? ' paid' : ' due') + '">' +
      (bill.amount > 0 ? 'Rp ' + Math.round(bill.amount / 1000) + 'rb' : '•') + '</span>').join('');
    cells += '<button type="button" class="cal-day' + (bills.length ? ' has-bill' : '') +
      '" data-day="' + day + '"><span class="cal-num">' + day + '</span>' + marks + '</button>';
  }

  const rows = billsDue().map((bill) => {
    const isPaid = bill.status === 'Lunas' || state.paidExtra.includes(bill.id);
    return '<tr><td>' + bill.day + ' Nov</td><td>' + bill.label + '</td>' +
      '<td class="num">' + rupiah(bill.amount) + '</td>' +
      '<td><span class="tag ' + (isPaid ? 'paid' : 'due') + '">' +
      (isPaid ? 'Lunas' : 'Menunggu') + '</span></td>' +
      '<td>' + (isPaid ? '—' :
        '<button type="button" class="btn small" data-pay="' + bill.id + '">Tandai lunas</button>') + '</td></tr>';
  }).join('');

  return '<section class="page">' +
    '<header class="page-head"><p class="eyebrow">November 2026 · 7 tagihan terjadwal</p>' +
    '<h1>Kalender Tagihan</h1>' +
    '<p class="lede">Semua tanggal jatuh tempo dalam satu kalender. Hijau berarti ' +
    'sudah dibayar, kuning berarti masih menunggu — dan jumlahnya cocok dengan tracker.</p></header>' +

    '<div class="recon" role="status"><span class="recon-label">Tagihan bulan ini</span>' +
    '<strong>Total ' + rupiah(total) + ' — sudah lunas ' + rupiah(paid) +
    ', masih menunggu ' + rupiah(pending) + '</strong>' +
    '<span class="recon-note">Yang menunggu hanya tabungan otomatis 25 Nov (Rp 2.500.000). ' +
    'Tidak ada cicilan, tidak ada utang kartu.</span></div>' +

    '<div class="cols"><article class="card"><h2>November 2026</h2>' +
    '<div class="calendar">' + cells + '</div>' +
    '<p class="card-note" id="day-note">Klik tanggal untuk melihat tagihannya.</p></article>' +

    '<article class="card"><h2>Daftar tagihan</h2>' +
    '<table class="ledger"><thead><tr><th>Jatuh tempo</th><th>Tagihan</th>' +
    '<th class="num">Jumlah</th><th>Status</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>' +
    '<p class="card-note">Tagihan 20 Nov hanya pengingat cek langganan ganda — ' +
    'streaming Rp 200.000 sudah masuk tagihan 7 Nov, jadi tidak dihitung dua kali.</p>' +
    '</article></div></section>';
}

export function bindBills() {
  document.querySelectorAll('[data-day]').forEach((button) => {
    button.addEventListener('click', () => {
      const day = Number(button.getAttribute('data-day'));
      const bills = BILLS.filter((bill) => bill.day === day);
      const note = document.getElementById('day-note');
      if (!note) return;
      note.textContent = bills.length === 0
        ? day + ' Nov: tidak ada tagihan. Hari aman.'
        : day + ' Nov: ' + bills.map((bill) =>
          bill.label + ' — ' + rupiah(bill.amount) + ' (' + bill.status + ')').join('; ');
    });
  });
  document.querySelectorAll('[data-pay]').forEach((button) => {
    button.addEventListener('click', () => {
      state.paidExtra.push(button.getAttribute('data-pay'));
      renderCurrent();
    });
  });
}
