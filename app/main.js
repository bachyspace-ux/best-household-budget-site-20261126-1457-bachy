// main.js — titik masuk situs. Membaca mode screenshot (?shot=...),
// membuka rute yang diminta, lalu menyalakan router hash.
import { startRouter } from './router.js';

const SHOT_ROUTES = {
  dashboard: '#/dashboard',
  tracker: '#/tracker',
  kalkulator: '#/kalkulator',
  amplop: '#/amplop',
  tabungan: '#/tabungan',
  tagihan: '#/tagihan',
};

function applyShotMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && SHOT_ROUTES[shot]) {
    window.location.hash = SHOT_ROUTES[shot];
  }
  // Deterministik: tidak ada tanggal "hari ini", tidak ada angka acak.
  window.__shotReady = false;
}

applyShotMode();
startRouter();
