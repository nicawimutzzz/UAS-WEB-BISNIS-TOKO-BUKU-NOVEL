let currentPage = 'page-beranda';

function updateClock() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });
  const el = document.getElementById('clock');
  if (el) el.textContent = fmt.format(now);
}



function navigateTo(pageId) {
  currentPage = pageId;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(pageId);
  if (target) target.classList.add('active');
  document.querySelectorAll('.menu-item').forEach(b => b.classList.toggle('active', b.dataset.target === pageId));

  const titles = {
    'page-beranda': ['Beranda', 'Ringkasan toko buku novelmu'],
    'page-kasir': ['Kasir', 'Input penjualan dengan cepat'],
    'page-buku': ['Buku', 'Kelola koleksi buku novel'],
    'page-pelanggan': ['Pelanggan', 'Data pelanggan'],
    'page-kasbon': ['Kasbon', 'Catat piutang pelanggan'],
    'page-pengeluaran': ['Pengeluaran', 'Catat pengeluaran toko'],
    'page-transaksi': ['Transaksi', 'Riwayat transaksi'],
    'page-laporan': ['Laporan', 'Lihat pendapatan dan keuntungan'],
    'page-pengaturan': ['Pengaturan', 'Kelola preferensi toko']
  };
  const [title, sub] = titles[pageId] || ['Mini Kasir', ''];
  const titleEl = document.getElementById('page-title');
  const subEl = document.getElementById('page-subtitle');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = sub;

  if (pageId === 'page-beranda') renderBeranda();
  if (pageId === 'page-buku') renderBuku();
  if (pageId === 'page-laporan') renderLaporan();
  if (pageId === 'page-kasir') renderKasir();
  if (pageId === 'page-pelanggan') renderPelanggan();
  if (pageId === 'page-kasbon') renderKasbon();
  if (pageId === 'page-pengeluaran') renderPengeluaran();
  if (pageId === 'page-transaksi') renderTransaksi();
  if (pageId === 'page-pengaturan') renderPengaturan();
}

function init() {
  try { seedDemoData(); } catch (e) { console.warn('Auto-seed skipped:', e); }

  const bukuCount = Storage.get('buku').length;
  console.log('Mini Kasir init: buku count =', bukuCount);

  document.querySelectorAll('.menu-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.target));
  });

  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F2') { e.preventDefault(); navigateTo('page-kasir'); }
    if (e.key === 'F4') { e.preventDefault(); navigateTo('page-buku'); }
    if (e.key === 'F7') { e.preventDefault(); navigateTo('page-laporan'); }
    if (e.key === 'Escape') closeModal();
  });

  updateClock();
  setInterval(updateClock, 30000);
  navigateTo('page-beranda');
}

document.addEventListener('DOMContentLoaded', init);

window.navigateTo = navigateTo;