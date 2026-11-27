// router.js — pindah halaman lewat hash (#/tracker, #/kalkulator, ...).
// Setiap halaman dicapai lewat link di nav; tidak ada halaman tersembunyi.
import { renderDashboard } from './views-dashboard.js';
import { renderTracker, bindTracker } from './views-tracker.js';
import { renderCalculator, bindCalculator } from './views-calculator.js';
import { renderEnvelopes, bindEnvelopes } from './views-envelopes.js';
import { renderSavings, bindSavings } from './views-savings.js';
import { renderBills, bindBills } from './views-bills.js';

export const ROUTES = [
  { hash: '#/dashboard', label: 'Dashboard', render: renderDashboard, bind: null },
  { hash: '#/tracker', label: 'Tracker Pengeluaran', render: renderTracker, bind: bindTracker },
  { hash: '#/kalkulator', label: 'Kalkulator 50/30/20', render: renderCalculator, bind: bindCalculator },
  { hash: '#/amplop', label: 'Amplop', render: renderEnvelopes, bind: bindEnvelopes },
  { hash: '#/tabungan', label: 'Rencana Tabungan', render: renderSavings, bind: bindSavings },
  { hash: '#/tagihan', label: 'Kalender Tagihan', render: renderBills, bind: bindBills },
];

export function currentRoute() {
  const hash = window.location.hash || '#/dashboard';
  return ROUTES.find((route) => route.hash === hash) || ROUTES[0];
}

export function renderNav(activeHash) {
  const links = ROUTES.map((route) =>
    '<a href="' + route.hash + '"' +
    (route.hash === activeHash ? ' aria-current="page" class="active"' : '') +
    '>' + route.label + '</a>').join('');
  return '<nav class="mainnav" aria-label="Halaman utama">' + links + '</nav>';
}

export function renderCurrent() {
  const route = currentRoute();
  const app = document.getElementById('app');
  app.innerHTML = renderNav(route.hash) + route.render();
  document.querySelectorAll('.mainnav a').forEach((link) => {
    link.addEventListener('click', () => {
      window.setTimeout(() => { window.scrollTo(0, 0); }, 0);
    });
  });
  if (route.bind) route.bind();
  window.__shotReady = true;
}

export function startRouter() {
  window.addEventListener('hashchange', renderCurrent);
  renderCurrent();
}
