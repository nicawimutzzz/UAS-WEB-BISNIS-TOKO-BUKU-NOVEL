function showModal(html) {
  const overlay = document.getElementById('modal-overlay');
  const sheet = document.getElementById('modal-sheet');
  if (!overlay || !sheet) return;
  sheet.innerHTML = html;
  overlay.style.display = 'flex';
  overlay.classList.add('active');
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  const sheet = document.getElementById('modal-sheet');
  if (!overlay || !sheet) return;
  overlay.style.display = 'none';
  overlay.classList.remove('active');
  sheet.innerHTML = '';
}

function renderBeranda() {
  const buku = Storage.get('buku');
  const transaksi = Storage.get('transaksi');
  const today = todayISO();
  const transaksiHariIni = transaksi.filter(t => t.tanggal === today && !t.void);
  const pendapatanHariIni = transaksiHariIni.reduce((sum, t) => sum + (t.total || 0), 0);

  document.getElementById('stat-stok').textContent = buku.reduce((sum, b) => sum + (Number(b.stok) || 0), 0);
  document.getElementById('stat-transaksi').textContent = transaksiHariIni.length;
  document.getElementById('stat-pendapatan').textContent = formatMoney(pendapatanHariIni);

  const lowStock = buku.filter(b => (Number(b.stok) || 0) < 5 && (Number(b.stok) || 0) > 0);
  const emptyStock = buku.filter(b => (Number(b.stok) || 0) <= 0);
  const alertEl = document.getElementById('low-stock-alert');
  const alertText = document.getElementById('low-stock-text');
  if ((lowStock.length + emptyStock.length) > 0) {
    const names = [...emptyStock.map(b => b.judul + ' (habis)'), ...lowStock.map(b => b.judul + ' (' + b.stok + ')')];
    alertText.textContent = 'Stok menipis: ' + names.slice(0, 5).join(', ') + (names.length > 5 ? '...' : '');
    alertEl.style.display = 'flex';
  } else {
    alertEl.style.display = 'none';
  }
}

function renderBuku() {
  const semua = Storage.get('buku');
  const term = document.getElementById('search-buku')?.value?.toLowerCase() || '';
  const list = semua.filter(b => (b.judul || '').toLowerCase().includes(term) || (b.penulis || '').toLowerCase().includes(term));

  console.log('renderBuku: total buku =', semua.length, 'filtered =', list.length);

  const el = document.getElementById('buku-list');
  if (!el) return;
  el.innerHTML = list.length ? list.map(b => {
    const stok = Number(b.stok) || 0;
    const stokClass = stok > 10 ? 'stock-ok' : stok > 0 ? 'stock-low' : 'stock-empty';
    const coverHtml = b.cover
      ? `<img src="${escapeHtml(b.cover)}" class="book-cover-img" alt="cover">`
      : `<div class="book-cover-placeholder">${escapeHtml((b.judul || 'B').charAt(0).toUpperCase())}</div>`;
    return `
      <div class="book-card" onclick="showDetailBuku('${b.id}')">
        <div class="book-cover">${coverHtml}</div>
        <div class="book-card-title">${escapeHtml(b.judul)}</div>
        <div class="book-card-author">${escapeHtml(b.penulis || 'Penulis tidak diketahui')}</div>
        <div class="book-card-price">${formatMoney(b.harga_jual)}</div>
        <span class="stock-dot ${stokClass}"></span>
      </div>
    `;
  }).join('') : '<div class="empty-state"><div class="empty-state-icon">📚</div><p>Belum ada data buku.<br>Yuk tambahkan koleksi buku pertama!</p></div>';
}

function showDetailBuku(id) {
  const buku = Storage.get('buku');
  const b = buku.find(x => x.id === id);
  if (!b) return;
  const coverHtml = b.cover
    ? `<img src="${escapeHtml(b.cover)}" class="detail-cover-img" alt="cover" style="width:100%;max-width:180px;border-radius:12px;display:block;margin:0 auto 12px;">`
    : `<div class="book-cover-placeholder" style="width:100%;max-width:180px;height:240px;border-radius:12px;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:48px;background:linear-gradient(135deg,#fce7f3,#ede9fe);color:#be185d;font-weight:700;">${escapeHtml((b.judul || 'B').charAt(0).toUpperCase())}</div>`;
  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">Detail Buku</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    ${coverHtml}
    <div style="padding:6px 0;">
      <p style="margin-bottom:6px;"><strong>Judul:</strong> ${escapeHtml(b.judul)}</p>
      <p style="margin-bottom:6px;"><strong>Penulis:</strong> ${escapeHtml(b.penulis || '-')}</p>
      <p style="margin-bottom:6px;"><strong>Harga Beli:</strong> ${formatMoney(b.harga_beli)}</p>
      <p style="margin-bottom:6px;"><strong>Harga Jual:</strong> ${formatMoney(b.harga_jual)}</p>
      <p style="margin-bottom:6px;"><strong>Stok:</strong> ${b.stok}</p>
    </div>
    <div style="display:grid;gap:8px;margin-top:12px;">
      <button class="btn btn-primary btn-block" onclick="editBuku('${b.id}')">✏️ Edit</button>
      <button class="btn btn-danger btn-block" onclick="hapusBuku('${b.id}')">🗑️ Hapus</button>
    </div>
  `);
}

function readCoverFile(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 200;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxSize) { height *= maxSize / width; width = maxSize; }
        } else {
          if (height > maxSize) { width *= maxSize / height; height = maxSize; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function showTambahBuku() {
  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">📚 Tambah Buku Baru</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    <label class="label">Judul Buku</label>
    <input type="text" id="inp-judul" class="input" placeholder="Contoh: Laskar Pelangi">
    <label class="label">Penulis</label>
    <input type="text" id="inp-penulis" class="input" placeholder="Contoh: Andrea Hirata">
    <label class="label">Harga Beli (Rp)</label>
    <input type="number" id="inp-hbeli" class="input" placeholder="0" min="0">
    <label class="label">Harga Jual (Rp)</label>
    <input type="number" id="inp-hjual" class="input" placeholder="0" min="0">
    <label class="label">Stok Awal</label>
    <input type="number" id="inp-stok" class="input" value="0" min="0">
    <label class="label">Cover Buku (opsional)</label>
    <input type="file" id="inp-cover" class="input" accept="image/*" onchange="previewCover(this)">
    <img id="cover-preview" style="display:none; width:120px; height:auto; border-radius:8px; margin:8px 0;" alt="preview">
    <button class="btn btn-primary btn-block" onclick="simpanBuku()">Simpan Buku</button>
  `);
}

function previewCover(input) {
  const preview = document.getElementById('cover-preview');
  if (input.files && input.files[0]) {
    preview.src = URL.createObjectURL(input.files[0]);
    preview.style.display = 'block';
  }
}

function editBuku(id) {
  const buku = Storage.get('buku');
  const b = buku.find(x => x.id === id);
  if (!b) return;
  closeModal();
  const coverPreview = b.cover
    ? `<img src="${escapeHtml(b.cover)}" id="cover-preview" style="width:120px; height:auto; border-radius:8px; margin:8px 0; display:block;" alt="cover"><button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('inp-cover').click()" style="margin-top:6px;">Ganti Cover</button>`
    : `<img id="cover-preview" style="display:none; width:120px; height:auto; border-radius:8px; margin:8px 0;" alt="preview"><button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('inp-cover').click()">Tambah Cover</button>`;
  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">✏️ Edit Buku</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    <label class="label">Judul Buku</label>
    <input type="text" id="inp-judul" class="input" value="${escapeHtml(b.judul)}">
    <label class="label">Penulis</label>
    <input type="text" id="inp-penulis" class="input" value="${escapeHtml(b.penulis || '')}">
    <label class="label">Harga Beli (Rp)</label>
    <input type="number" id="inp-hbeli" class="input" value="${b.harga_beli || ''}" min="0">
    <label class="label">Harga Jual (Rp)</label>
    <input type="number" id="inp-hjual" class="input" value="${b.harga_jual || ''}" min="0">
    <label class="label">Stok</label>
    <input type="number" id="inp-stok" class="input" value="${b.stok || 0}" min="0">
    <label class="label">Cover Buku</label>
    <input type="file" id="inp-cover" class="input" accept="image/*" onchange="previewCover(this)">
    <div id="cover-preview-wrapper">${coverPreview}</div>
    <div style="display:grid;gap:8px;margin-top:14px;">
      <button class="btn btn-secondary btn-block" onclick="closeModal()">Batal</button>
      <button class="btn btn-danger btn-block" onclick="hapusBuku('${b.id}')">🗑️ Hapus Buku</button>
      <button class="btn btn-primary btn-block" onclick="updateBuku('${b.id}')">Update Buku</button>
    </div>
  `);
}

async function updateBuku(id) {
  const judul = document.getElementById('inp-judul').value.trim();
  if (!judul) return alert('Judul buku wajib diisi');
  const penulis = document.getElementById('inp-penulis').value.trim();
  const hargaBeli = Number(document.getElementById('inp-hbeli').value) || 0;
  const hargaJual = Number(document.getElementById('inp-hjual').value) || 0;
  const stok = Number(document.getElementById('inp-stok').value) || 0;

  const coverFile = document.getElementById('inp-cover')?.files[0];
  const cover = await readCoverFile(coverFile);

  const buku = Storage.get('buku');
  const idx = buku.findIndex(x => x.id === id);
  if (idx !== -1) {
    buku[idx] = { ...buku[idx], judul, penulis, harga_beli: hargaBeli, harga_jual: hargaJual, stok, cover: cover || buku[idx].cover };
    Storage.set('buku', buku);
  }
  closeModal();
  renderBuku();
}

function hapusBuku(id) {
  if (!confirm('Hapus buku ini secara permanen?')) return;
  let buku = Storage.get('buku');
  buku = buku.filter(x => x.id !== id);
  Storage.set('buku', buku);
  closeModal();
  renderBuku();
}

async function simpanBuku() {
  const judul = document.getElementById('inp-judul').value.trim();
  const penulis = document.getElementById('inp-penulis').value.trim();
  const hargaBeli = Number(document.getElementById('inp-hbeli').value) || 0;
  const hargaJual = Number(document.getElementById('inp-hjual').value) || 0;
  const stok = Number(document.getElementById('inp-stok').value) || 0;
  if (!judul) return alert('Judul buku wajib diisi');

  const coverFile = document.getElementById('inp-cover')?.files[0];
  const cover = await readCoverFile(coverFile);

  const buku = Storage.get('buku');
  buku.push({ id: generateId(), judul, penulis, harga_beli: hargaBeli, harga_jual: hargaJual, stok, cover });
  Storage.set('buku', buku);

  closeModal();
  renderBuku();
}

function renderPelanggan() {
  const data = {
    buku: Storage.get('buku'),
    transaksi: Storage.get('transaksi'),
    pelanggan: Storage.get('pelanggan'),
    pengaturan: Storage.getOne('pengaturan'),
    exported_at: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mini-kasir-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.buku) Storage.set('buku', data.buku);
      if (data.transaksi) Storage.set('transaksi', data.transaksi);
      if (data.pelanggan) Storage.set('pelanggan', data.pelanggan);
      if (data.pengaturan) Storage.setOne('pengaturan', data.pengaturan);
      alert('Data berhasil di-restore!');
      location.reload();
    } catch (err) {
      alert('Gagal import data: file tidak valid');
    }
  };
  reader.readAsText(file);
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  Storage.setOne('darkMode', document.body.classList.contains('dark-mode'));
}

function renderPengaturan() {
  const set = Storage.getOne('pengaturan') || {};
  const namaEl = document.getElementById('set-nama');
  const alamatEl = document.getElementById('set-alamat');
  const teleponEl = document.getElementById('set-telepon');
  const strukEl = document.getElementById('set-struk');
  const ppnEl = document.getElementById('set-ppn');
  const operatorEl = document.getElementById('set-operator');
  if (namaEl) namaEl.value = set.nama_toko || '';
  if (alamatEl) alamatEl.value = set.alamat || '';
  if (teleponEl) teleponEl.value = set.telepon || '';
  if (strukEl) strukEl.value = set.struk_header || '';
  if (ppnEl) ppnEl.checked = !!set.ppn;
  if (operatorEl) operatorEl.value = set.operator || '';
}

function simpanPengaturan() {
  const pengaturan = {
    nama_toko: document.getElementById('set-nama').value.trim(),
    alamat: document.getElementById('set-alamat').value.trim(),
    telepon: document.getElementById('set-telepon').value.trim(),
    struk_header: document.getElementById('set-struk').value.trim(),
    ppn: document.getElementById('set-ppn').checked,
    operator: document.getElementById('set-operator').value.trim()
  };
  Storage.setOne('pengaturan', pengaturan);
  const pill = document.getElementById('operator-pill');
  if (pill) pill.textContent = pengaturan.operator || 'Kasir';
  alert('Pengaturan tersimpan!');
}

function exportData() {
  const data = {
    buku: Storage.get('buku'),
    transaksi: Storage.get('transaksi'),
    pelanggan: Storage.get('pelanggan'),
    kasbon: Storage.get('kasbon'),
    pengeluaran: Storage.get('pengeluaran'),
    pengaturan: Storage.getOne('pengaturan'),
    exported_at: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mini-kasir-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

(function initDarkMode() {
  if (Storage.getOne('darkMode')) {
    document.body.classList.add('dark-mode');
  }
})();

// KASBON
function renderKasbon() {
  const kasbon = Storage.get('kasbon');
  const aktif = kasbon.filter(k => k.status === 'aktif');
  const totalAktif = aktif.reduce((sum, k) => sum + (Number(k.jumlah) || 0), 0);
  const totalLunas = kasbon.filter(k => k.status === 'lunas').reduce((sum, k) => sum + (Number(k.jumlah) || 0), 0);

  const summaryEl = document.getElementById('kasbon-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-pink"></span><small>Aktif</small></div>
        <strong>${formatMoney(totalAktif)}</strong>
      </div>
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-green"></span><small>Lunas</small></div>
        <strong>${formatMoney(totalLunas)}</strong>
      </div>
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-purple"></span><small>Total</small></div>
        <strong>${formatMoney(totalAktif + totalLunas)}</strong>
      </div>
    `;
  }

  document.getElementById('kasbon-list').innerHTML = kasbon.length ? kasbon.map(k => `
    <div class="list-item">
      <div class="list-info">
        <h4>${escapeHtml(k.nama)}</h4>
        <p>${escapeHtml(k.keterangan || '-')} • ${k.tanggal}</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="list-price">${formatMoney(k.jumlah)}</div>
        ${k.status === 'aktif' ? `<button class="btn btn-sm btn-primary" onclick="bayarKasbon('${k.id}')">Bayar</button>` : '<span style="color:#10b981;font-size:12px;font-weight:600;">Lunas</span>'}
      </div>
    </div>
  `).join('') : '<div class="empty-state"><div class="empty-state-icon">💳</div><p>Belum ada kasbon.</p></div>';
}

function showTambahKasbon() {
  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">Tambah Kasbon</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    <label class="label">Nama Pelanggan</label>
    <input type="text" id="kasbon-nama" class="input" placeholder="Nama">
    <label class="label">Jumlah (Rp)</label>
    <input type="number" id="kasbon-jumlah" class="input" placeholder="0" min="0">
    <label class="label">Keterangan</label>
    <input type="text" id="kasbon-ket" class="input" placeholder="Opsional">
    <button class="btn btn-primary btn-block" onclick="simpanKasbon()">Simpan</button>
  `);
}

function simpanKasbon() {
  const nama = document.getElementById('kasbon-nama').value.trim();
  const jumlah = Number(document.getElementById('kasbon-jumlah').value) || 0;
  const ket = document.getElementById('kasbon-ket').value.trim();
  if (!nama || !jumlah) return alert('Nama dan jumlah wajib diisi');
  const kasbon = Storage.get('kasbon');
  kasbon.push({ id: generateId(), nama, jumlah, keterangan: ket, status: 'aktif', tanggal: todayISO() });
  Storage.set('kasbon', kasbon);
  closeModal();
  renderKasbon();
}

function bayarKasbon(id) {
  if (!confirm('Tandai kasbon ini lunas?')) return;
  const kasbon = Storage.get('kasbon');
  const k = kasbon.find(x => x.id === id);
  if (!k) return;
  k.status = 'lunas';
  k.lunas_at = new Date().toISOString();
  Storage.set('kasbon', kasbon);
  renderKasbon();
}

// PENGELUARAN
function renderPengeluaran() {
  const list = Storage.get('pengeluaran');
  const total = list.reduce((sum, p) => sum + (Number(p.jumlah) || 0), 0);

  const summaryEl = document.getElementById('pengeluaran-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-pink"></span><small>Total Pengeluaran</small></div>
        <strong>${formatMoney(total)}</strong>
      </div>
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-green"></span><small>Jumlah Transaksi</small></div>
        <strong>${list.length}</strong>
      </div>
      <div class="summary-card">
        <div class="summary-header"><span class="summary-dot summary-dot-purple"></span><small>Rata-rata</small></div>
        <strong>${formatMoney(list.length ? total / list.length : 0)}</strong>
      </div>
    `;
  }

  document.getElementById('pengeluaran-list').innerHTML = list.length ? list.slice(0, 50).map(p => `
    <div class="list-item">
      <div class="list-info">
        <h4>${escapeHtml(p.kategori || 'Lainnya')}</h4>
        <p>${escapeHtml(p.keterangan || '-')} • ${p.tanggal}</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="list-price">${formatMoney(p.jumlah)}</div>
        <span class="void-btn" onclick="hapusPengeluaran('${p.id}')">Hapus</span>
      </div>
    </div>
  `).join('') : '<div class="empty-state"><div class="empty-state-icon">💸</div><p>Belum ada pengeluaran.</p></div>';
}

function showTambahPengeluaran() {
  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">Tambah Pengeluaran</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    <label class="label">Kategori</label>
    <select id="pengeluaran-kategori" class="select-input">
      <option value="Pembelian Buku">Pembelian Buku</option>
      <option value="Operasional">Operasional</option>
      <option value="Gaji">Gaji</option>
      <option value="Listrik/Internet">Listrik/Internet</option>
      <option value="Lainnya">Lainnya</option>
    </select>
    <label class="label">Jumlah (Rp)</label>
    <input type="number" id="pengeluaran-jumlah" class="input" placeholder="0" min="0">
    <label class="label">Keterangan</label>
    <input type="text" id="pengeluaran-ket" class="input" placeholder="Opsional">
    <button class="btn btn-primary btn-block" onclick="simpanPengeluaran()">Simpan</button>
  `);
}

function simpanPengeluaran() {
  const kategori = document.getElementById('pengeluaran-kategori').value;
  const jumlah = Number(document.getElementById('pengeluaran-jumlah').value) || 0;
  const ket = document.getElementById('pengeluaran-ket').value.trim();
  if (!jumlah) return alert('Jumlah wajib diisi');
  const pengeluaran = Storage.get('pengeluaran');
  pengeluaran.unshift({ id: generateId(), kategori, jumlah, keterangan: ket, tanggal: todayISO() });
  Storage.set('pengeluaran', pengeluaran);
  closeModal();
  renderPengeluaran();
}

function hapusPengeluaran(id) {
  if (!confirm('Hapus pengeluaran ini?')) return;
  let pengeluaran = Storage.get('pengeluaran');
  pengeluaran = pengeluaran.filter(x => x.id !== id);
  Storage.set('pengeluaran', pengeluaran);
  renderPengeluaran();
}

function renderTransaksi() {
  const transaksi = Storage.get('transaksi');
  const mulai = document.getElementById('tx-mulai')?.value || todayISO();
  const sampai = document.getElementById('tx-sampai')?.value || todayISO();
  const list = transaksi.filter(t => t.tanggal >= mulai && t.tanggal <= sampai).sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const el = document.getElementById('transaksi-list');
  if (!el) return;
  el.innerHTML = list.length ? list.map(t => `
    <div class="list-item">
      <div class="list-info">
        <h4>${escapeHtml(t.metode === 'tunai' ? 'Tunai' : t.metode === 'transfer_bca' ? 'Transfer BCA' : t.metode === 'transfer_bni' ? 'Transfer BNI' : t.metode === 'transfer_bri' ? 'Transfer BRI' : t.metode === 'transfer_mandiri' ? 'Transfer Mandiri' : t.metode === 'qris' ? 'QRIS' : t.metode === 'gopay' ? 'GoPay' : t.metode === 'shopeepay' ? 'ShopeePay' : t.metode === 'dana' ? 'DANA' : t.metode)} • ${escapeHtml(t.keterangan || 'Penjualan')}</h4>
        <p>${t.tanggal} • ${t.items?.length || 0} item</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="list-price">${formatMoney(t.total)}</div>
        ${!t.void ? `<span class="void-btn" onclick="voidTransaksi('${t.id}')">Void</span>` : '<span style="color:#ef4444;font-size:12px;font-weight:600;">Dibatalkan</span>'}
      </div>
    </div>
  `).join('') : '<div class="empty-state"><div class="empty-state-icon">📊</div><p>Tidak ada transaksi.</p></div>';
}

function voidTransaksi(id) {
  if (!confirm('Batalkan transaksi ini? Stok akan dikembalikan.')) return;
  const transaksi = Storage.get('transaksi');
  const t = transaksi.find(x => x.id === id);
  if (!t || t.void) return;
  t.void = true;
  t.voided_at = new Date().toISOString();
  Storage.set('transaksi', transaksi);

  if (t.items && t.items.length) {
    const buku = Storage.get('buku');
    t.items.forEach(item => {
      const b = buku.find(x => x.id === item.id);
      if (b) b.stok = (Number(b.stok) || 0) + (item.qty || 1);
    });
    Storage.set('buku', buku);
  }
  renderTransaksi();
}

function clearAllTransactions() {
  if (!confirm('Hapus SEMUA riwayat transaksi? Ini tidak bisa dibatalkan.')) return;
  Storage.set('transaksi', []);
  renderTransaksi();
}

function renderLaporan() {
  const transaksi = Storage.get('transaksi').filter(t => !t.void);
  const mulai = document.getElementById('tanggal-mulai')?.value || todayISO();
  const sampai = document.getElementById('tanggal-sampai')?.value || todayISO();
  const list = transaksi.filter(t => t.tanggal >= mulai && t.tanggal <= sampai);

  const totalPendapatan = list.reduce((sum, t) => sum + (t.total || 0), 0);
  const totalKeuntungan = list.reduce((sum, t) => sum + (t.laba || 0), 0);

  const elPendapatan = document.getElementById('lsum-pendapatan');
  const elKeuntungan = document.getElementById('lsum-keuntungan');
  const elTransaksi = document.getElementById('lsum-transaksi');
  if (elPendapatan) elPendapatan.textContent = formatMoney(totalPendapatan);
  if (elKeuntungan) elKeuntungan.textContent = formatMoney(totalKeuntungan);
  if (elTransaksi) elTransaksi.textContent = list.length;

  const el = document.getElementById('laporan-list');
  if (!el) return;
  el.innerHTML = list.length ? list.slice(0, 50).map(t => `
    <div class="list-item">
      <div class="list-info">
        <h4>${escapeHtml(t.metode === 'tunai' ? 'Tunai' : t.metode === 'transfer_bca' ? 'Transfer BCA' : t.metode === 'transfer_bni' ? 'Transfer BNI' : t.metode === 'transfer_bri' ? 'Transfer BRI' : t.metode === 'transfer_mandiri' ? 'Transfer Mandiri' : t.metode === 'qris' ? 'QRIS' : t.metode === 'gopay' ? 'GoPay' : t.metode === 'shopeepay' ? 'ShopeePay' : t.metode === 'dana' ? 'DANA' : t.metode)}</h4>
        <p>${t.tanggal} • ${t.items?.length || 0} item</p>
      </div>
      <div class="list-price">${formatMoney(t.total)}</div>
    </div>
  `).join('') : '<div class="empty-state"><div class="empty-state-icon">📊</div><p>Tidak ada transaksi.<br>Pilih rentang tanggal lain.</p></div>';
}