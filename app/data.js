// data.js — SATU dataset untuk seluruh situs DompetKita.
// Keluarga fiksi Prasetyo, 4 orang, November 2026. Semua halaman membaca
// angka dari sini, jadi total dashboard = jumlah tracker = saldo amplop =
// rencana tabungan. Tidak ada angka yang ditulis tangan di halaman lain.
export const FAMILY = {
  name: 'Keluarga Prasetyo',
  members: 'Budi & Sari + Raka (12) & Nia (8)',
  month: 'November 2026',
  currency: 'Rp',
};

export const INCOME_SOURCES = [
  { label: 'Gaji Budi (ayah)', amount: 8500000 },
  { label: 'Gaji Sari (ibu)', amount: 3200000 },
  { label: 'Jualan online Sari', amount: 800000 },
];

// Pemasukan total: 12.500.000 — jumlahkan dari sumber di atas.
export function totalIncome() {
  return INCOME_SOURCES.reduce((sum, source) => sum + source.amount, 0);
}

// Pengeluaran November — satu-satunya daftar belanja. Totalnya 8.750.000.
// Kategori hanya dua: kebutuhan atau keinginan (dipakai kalkulator 50/30/20).
export const EXPENSES = [
  { id: 'e01', date: '1 Nov', label: 'SPP & les Raka dan Nia', category: 'Kebutuhan', amount: 1500000 },
  { id: 'e02', date: '3 Nov', label: 'Belanja dapur & sembako', category: 'Kebutuhan', amount: 2400000 },
  { id: 'e03', date: '5 Nov', label: 'Listrik', category: 'Kebutuhan', amount: 500000 },
  { id: 'e04', date: '7 Nov', label: 'Internet & streaming', category: 'Keinginan', amount: 450000 },
  { id: 'e05', date: '8 Nov', label: 'Transport & bensin', category: 'Kebutuhan', amount: 900000 },
  { id: 'e06', date: '12 Nov', label: 'Kesehatan & obat', category: 'Kebutuhan', amount: 350000 },
  { id: 'e07', date: '14 Nov', label: 'Makan di luar & jajan', category: 'Keinginan', amount: 700000 },
  { id: 'e08', date: '15 Nov', label: 'Air PDAM', category: 'Kebutuhan', amount: 150000 },
  { id: 'e09', date: '18 Nov', label: 'Pakaian & keperluan rumah', category: 'Keinginan', amount: 500000 },
  { id: 'e10', date: '21 Nov', label: 'Hiburan & rekreasi', category: 'Keinginan', amount: 300000 },
  { id: 'e11', date: '24 Nov', label: 'Lain-lain', category: 'Keinginan', amount: 1000000 },
];

// Keadaan yang bisa diubah pengguna (tambah/hapus baris tracker). Selalu
// mulai dari EXPENSES di atas supaya screenshot deterministik.
export const state = {
  expenses: EXPENSES.map((row) => ({ ...row })),
  // Persen aturan 50/30/20 yang sedang digeser pengguna (tabungan = sisanya).
  splitNeeds: 50,
  splitWants: 30,
  // Potongan langganan per bulan (rupiah) untuk kalkulator what-if.
  cutSubscriptions: 150000,
  // Tagihan yang sudah ditandai lunas di kalender (di luar daftar awal).
  paidExtra: [],
};

export function totalExpenses() {
  return state.expenses.reduce((sum, row) => sum + row.amount, 0);
}

export function totalByCategory(category) {
  return state.expenses
    .filter((row) => row.category === category)
    .reduce((sum, row) => sum + row.amount, 0);
}

// Tabungan bulan ini: 2.500.000 — dibagi ke tiga target di bawah.
export const SAVINGS_PLAN = [
  { id: 's1', label: 'Dana darurat', target: 15000000, saved: 9000000, monthly: 1500000 },
  { id: 's2', label: 'Liburan keluarga', target: 6000000, saved: 2400000, monthly: 600000 },
  { id: 's3', label: 'Pendidikan anak', target: 12000000, saved: 4800000, monthly: 400000 },
];

export function totalSavingsMonthly() {
  return SAVINGS_PLAN.reduce((sum, plan) => sum + plan.monthly, 0);
}

// Rekonsiliasi bulan ini — baris yang tampil di dashboard dan di tracker:
// Sisa = Pemasukan − Pengeluaran − Tabungan = 1.250.000.
export function reconciliation() {
  const income = totalIncome();
  const spent = totalExpenses();
  const saved = totalSavingsMonthly();
  return { income, spent, saved, left: income - spent - saved };
}

// Amplop: anggaran per kelompok belanja. "Terpakai" dihitung dari baris
// tracker di atas (bukan angka terpisah), jadi amplop tidak pernah bohong.
// Total anggaran 9.250.000, terpakai 8.750.000, sisa amplop 500.000.
export const ENVELOPES = [
  { id: 'a1', label: 'Dapur & Sembako', budget: 2500000, expenseIds: ['e02'] },
  { id: 'a2', label: 'Tagihan Rumah', budget: 1100000, expenseIds: ['e03', 'e08', 'e04'], note: 'Listrik + air + internet' },
  { id: 'a3', label: 'Transport', budget: 1000000, expenseIds: ['e05'] },
  { id: 'a4', label: 'Sekolah Anak', budget: 1500000, expenseIds: ['e01'] },
  { id: 'a5', label: 'Kesehatan', budget: 400000, expenseIds: ['e06'] },
  { id: 'a6', label: 'Makan di Luar', budget: 800000, expenseIds: ['e07'] },
  { id: 'a7', label: 'Pakaian & Rumah', budget: 600000, expenseIds: ['e09'] },
  { id: 'a8', label: 'Hiburan', budget: 350000, expenseIds: ['e10'] },
  { id: 'a9', label: 'Lain-lain', budget: 1000000, expenseIds: ['e11'] },
];

export function envelopeStatus() {
  return ENVELOPES.map((env) => {
    const spent = env.expenseIds.reduce((sum, id) => {
      const row = state.expenses.find((item) => item.id === id);
      return sum + (row ? row.amount : 0);
    }, 0);
    return { ...env, spent, left: env.budget - spent };
  });
}

export function totalEnvelopeLeft() {
  return envelopeStatus().reduce((sum, env) => sum + env.left, 0);
}

// Kalender tagihan November 2026. Jumlah yang "lunas" cocok dengan baris
// tracker yang sama tanggalnya; tagihan 25 Nov adalah tabungan otomatis.
export const BILLS = [
  { id: 'b1', day: 1, label: 'SPP & les Raka dan Nia', amount: 1500000, status: 'Lunas' },
  { id: 'b2', day: 5, label: 'Listrik', amount: 500000, status: 'Lunas' },
  { id: 'b3', day: 7, label: 'Internet (250rb) + streaming (200rb)', amount: 450000, status: 'Lunas' },
  { id: 'b4', day: 10, label: 'Kesehatan & obat', amount: 350000, status: 'Lunas' },
  { id: 'b5', day: 15, label: 'Air PDAM', amount: 150000, status: 'Lunas' },
  { id: 'b6', day: 20, label: 'Streaming — cek langganan ganda', amount: 200000, status: 'Lunas', note: 'Sudah masuk tagihan 7 Nov; ini pengingat cek, bukan tagihan baru.' },
  { id: 'b7', day: 25, label: 'Tabungan otomatis (dana darurat + liburan + pendidikan)', amount: 2500000, status: 'Terjadwal' },
  { id: 'b8', day: 30, label: 'Evaluasi budget bulanan', amount: 0, status: 'Terjadwal' },
];

export function billsDue() {
  return BILLS.filter((bill) => bill.amount > 0 && bill.id !== 'b6');
}

export function billsPaidTotal() {
  return billsDue()
    .filter((bill) => bill.status === 'Lunas' || state.paidExtra.includes(bill.id))
    .reduce((sum, bill) => sum + bill.amount, 0);
}

export function billsPendingTotal() {
  return billsDue()
    .filter((bill) => bill.status !== 'Lunas' && !state.paidExtra.includes(bill.id))
    .reduce((sum, bill) => sum + bill.amount, 0);
}
