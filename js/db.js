const Storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  getOne(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  },
  setOne(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatMoney(amount) {
  return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

window.Storage = Storage;
window.generateId = generateId;
window.formatMoney = formatMoney;
window.todayISO = todayISO;

function createCoverSvg(title, author, bgColor, textColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="200" height="300">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${bgColor}"/>
        <stop offset="1" stop-color="${textColor}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="300" fill="url(#g)" rx="8"/>
    <rect x="12" y="12" width="176" height="276" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" rx="6"/>
    <text x="100" y="140" text-anchor="middle" fill="white" font-size="22" font-weight="700" font-family="Arial">${escapeXml(title)}</text>
    <text x="100" y="170" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-size="14" font-family="Arial">${escapeXml(author)}</text>
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

window.escapeHtml = escapeXml;

// Seed demo data if empty
function seedDemoData() {
  try {
    if (Storage.get('buku').length === 0) {
      const laskar = createCoverSvg('Laskar Pelangi', 'Andrea Hirata', '#f59e0b', '#b45309');
      const bumi = createCoverSvg('Bumi Manusia', 'Pramoedya', '#78716c', '#1c1917');
      const cantik = createCoverSvg('Cantik Itu Luka', 'Eka Kurniawan', '#fb7185', '#9f1239');
      const pulang = createCoverSvg('Pulang', 'Tere Liye', '#38bdf8', '#075985');
      const hujan = createCoverSvg('Hujan', 'Tere Liye', '#94a3b8', '#0f172a');
      Storage.set('buku', [
        { id: generateId(), judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', harga_beli: 50000, harga_jual: 85000, stok: 20, cover: laskar },
        { id: generateId(), judul: 'Bumi Manusia', penulis: 'Pramoedya A. Toer', harga_beli: 70000, harga_jual: 95000, stok: 15, cover: bumi },
        { id: generateId(), judul: 'Cantik Itu Luka', penulis: 'Eka Kurniawan', harga_beli: 45000, harga_jual: 75000, stok: 12, cover: cantik },
        { id: generateId(), judul: 'Pulang', penulis: 'Tere Liye', harga_beli: 40000, harga_jual: 65000, stok: 25, cover: pulang },
        { id: generateId(), judul: 'Hujan', penulis: 'Tere Liye', harga_beli: 35000, harga_jual: 60000, stok: 18, cover: hujan }
      ]);
    }
    if (Storage.get('pelanggan').length === 0) {
      Storage.set('pelanggan', [
        { id: generateId(), nama: 'Andi', telepon: '081234567890', alamat: 'Jl. Merpati 12', created_at: todayISO() },
        { id: generateId(), nama: 'Budi', telepon: '089876543210', alamat: 'Jl. Kenari 5', created_at: todayISO() }
      ]);
    }
    if (!Storage.getOne('pengaturan')) {
      Storage.setOne('pengaturan', {
        nama_toko: 'Toko Buku Novel',
        alamat: 'Jl. Buku No.1',
        telepon: '0812-3456-7890',
        struk_header: 'Terima kasih telah berbelanja',
        ppn: false,
        operator: 'Kasir'
      });
    }
  } catch (e) {
    console.warn('Gagal seeding demo data:', e);
  }
}

window.seedDemoData = seedDemoData;

(function seedData() {
  if (Storage.get('buku').length === 0) {
    const laskar = createCoverSvg('Laskar Pelangi', 'Andrea Hirata', '#f59e0b', '#b45309');
    const bumi = createCoverSvg('Bumi Manusia', 'Pramoedya', '#78716c', '#1c1917');
    const cantik = createCoverSvg('Cantik Itu Luka', 'Eka Kurniawan', '#fb7185', '#9f1239');
    const pulang = createCoverSvg('Pulang', 'Tere Liye', '#38bdf8', '#075985');
    const hujan = createCoverSvg('Hujan', 'Tere Liye', '#94a3b8', '#0f172a');
    Storage.set('buku', [
      { id: generateId(), judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', harga_beli: 50000, harga_jual: 85000, stok: 20, cover: laskar },
      { id: generateId(), judul: 'Bumi Manusia', penulis: 'Pramoedya A. Toer', harga_beli: 70000, harga_jual: 95000, stok: 15, cover: bumi },
      { id: generateId(), judul: 'Cantik Itu Luka', penulis: 'Eka Kurniawan', harga_beli: 45000, harga_jual: 75000, stok: 12, cover: cantik },
      { id: generateId(), judul: 'Pulang', penulis: 'Tere Liye', harga_beli: 40000, harga_jual: 65000, stok: 25, cover: pulang },
      { id: generateId(), judul: 'Hujan', penulis: 'Tere Liye', harga_beli: 35000, harga_jual: 60000, stok: 18, cover: hujan }
    ]);
  }
  if (Storage.get('pelanggan').length === 0) {
    Storage.set('pelanggan', [
      { id: generateId(), nama: 'Andi', telepon: '081234567890', alamat: 'Jl. Merpati 12', created_at: todayISO() },
      { id: generateId(), nama: 'Budi', telepon: '089876543210', alamat: 'Jl. Kenari 5', created_at: todayISO() }
    ]);
  }
  if (!Storage.getOne('pengaturan')) {
    Storage.setOne('pengaturan', {
      nama_toko: 'Toko Buku Novel',
      alamat: 'Jl. Buku No.1',
      telepon: '0812-3456-7890',
      struk_header: 'Terima kasih telah berbelanja',
      ppn: false,
      operator: 'Kasir'
    });
  }

})();