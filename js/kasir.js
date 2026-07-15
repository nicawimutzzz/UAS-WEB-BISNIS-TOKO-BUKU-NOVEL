let cart = [];
let currentDiskon = 0;
let currentPelanggan = null;

function renderKasir() {
  loadProdukOptions();
  loadPelangganOptions();
  renderCart();
  updateCartBadge();
  renderKasirBookGrid();
}

function renderKasirBookGrid() {
  const buku = Storage.get('buku');
  const grid = document.getElementById('kasir-book-grid');
  if (!grid) return;

  console.log('renderKasirBookGrid: total buku =', buku.length);

  if (!buku.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">📚</div><p>Belum ada buku.<br>Silakan tambahkan buku di menu Buku.</p></div>';
    return;
  }

  try {
    grid.innerHTML = buku.map(b => {
      const stok = Number(b.stok) || 0;
      const stokClass = stok > 10 ? 'stock-ok' : stok > 0 ? 'stock-low' : 'stock-empty';
      const coverHtml = b.cover
        ? `<img src="${b.cover.replace(/"/g, '&quot;')}" class="book-cover-img" alt="cover" style="width:100%;height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px;">`
        : `<div class="book-cover-placeholder" style="width:100%;height:140px;border-radius:8px;display:flex;align-items:center;justify-content:center;margin-bottom:8px;font-size:32px;background:linear-gradient(135deg,#fce7f3,#ede9fe);color:#be185d;font-weight:700;">${escapeHtml((b.judul || 'B').charAt(0).toUpperCase())}</div>`;
      return `
        <div class="book-card" onclick="addToCartById('${b.id}')" style="cursor:pointer;${stok <= 0 ? 'opacity:0.6;pointer-events:none;' : ''}">
          ${coverHtml}
          <div class="book-card-title" style="font-size:12px;margin-bottom:4px;">${escapeHtml(b.judul)}</div>
          <div class="book-card-price" style="font-size:11px;">${formatMoney(b.harga_jual)}</div>
          <span class="stock-dot ${stokClass}" style="margin-left:4px;"></span>
          <span style="font-size:10px;color:var(--muted);">Stok: ${stok}</span>
        </div>
      `;
    }).join('');
  } catch (e) {
    console.error('Gagal render kasir book grid:', e);
    grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">⚠️</div><p>Gagal memuat buku: ' + escapeHtml(e.message) + '</p></div>';
  }
}

function addToCartById(id) {
  const buku = Storage.get('buku');
  const b = buku.find(x => x.id === id);
  if (!b) return;
  if ((Number(b.stok) || 0) <= 0) return alert('Stok habis');

  const existing = cart.find(c => c.id === id);
  if (existing) {
    if (existing.qty >= (Number(b.stok) || 0)) return alert('Stok tidak cukup');
    existing.qty += 1;
  } else {
    cart.push({ id: b.id, judul: b.judul, penulis: b.penulis, harga_beli: Number(b.harga_beli) || 0, harga_jual: Number(b.harga_jual) || 0, qty: 1 });
  }

  renderCart();
  updateCartBadge();
}

function loadProdukOptions() {
  const buku = Storage.get('buku');
  const select = document.getElementById('select-produk');
  if (!select) return;

  select.innerHTML = '<option value="">-- Pilih Buku --</option>' +
    buku.map(b => `<option value="${b.id}">${escapeHtml(b.judul)} - ${formatMoney(b.harga_jual)}</option>`).join('');

  select.onchange = () => {
    const id = select.value;
    const detail = document.getElementById('product-detail');
    if (!id) { detail.innerHTML = ''; return; }
    const b = buku.find(x => x.id === id);
    if (!b) return;
    detail.innerHTML = `
      <strong>${escapeHtml(b.judul)}</strong><br>
      Penulis: ${escapeHtml(b.penulis || '-')}<br>
      Harga: ${formatMoney(b.harga_jual)}<br>
      Stok: ${b.stok}
    `;
  };
}

function loadPelangganOptions() {
  const pelanggan = Storage.get('pelanggan');
  const select = document.getElementById('select-pelanggan');
  if (!select) return;

  select.innerHTML = '<option value="">-- Tanpa Pelanggan --</option>' +
    pelanggan.map(p => `<option value="${p.id}">${escapeHtml(p.nama)} - ${escapeHtml(p.telepon || '')}</option>`).join('');
}

function addToCart() {
  const id = document.getElementById('select-produk').value;
  if (!id) return alert('Pilih buku terlebih dahulu');

  const buku = Storage.get('buku');
  const b = buku.find(x => x.id === id);
  if (!b) return;
  if ((Number(b.stok) || 0) <= 0) return alert('Stok habis');

  const existing = cart.find(c => c.id === id);
  if (existing) {
    if (existing.qty >= (Number(b.stok) || 0)) return alert('Stok tidak cukup');
    existing.qty += 1;
  } else {
    cart.push({ id: b.id, judul: b.judul, penulis: b.penulis, harga_beli: Number(b.harga_beli) || 0, harga_jual: Number(b.harga_jual) || 0, qty: 1 });
  }

  renderCart();
  updateCartBadge();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🛒</div><p>Keranjang kosong.<br>Pilih buku untuk mulai belanja.</p></div>';
    totalEl.textContent = formatMoney(0);
    return;
  }

  container.innerHTML = cart.map((c, i) => `
    <div class="cart-item">
      <div>
        <div class="cart-item-title">${escapeHtml(c.judul)}</div>
        <div class="cart-item-meta">${formatMoney(c.harga_jual)} x ${c.qty} = ${formatMoney(c.harga_jual * c.qty)}</div>
      </div>
      <div style="display:flex;align-items:center;gap:4px;">
        <button class="btn btn-sm btn-secondary" onclick="changeQty(${i}, -1)" style="padding:6px 10px;font-size:14px;">-</button>
        <span style="font-weight:700;min-width:20px;text-align:center;">${c.qty}</span>
        <button class="btn btn-sm btn-secondary" onclick="changeQty(${i}, 1)" style="padding:6px 10px;font-size:14px;">+</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, c) => sum + (c.harga_jual * c.qty), 0);
  const diskon = currentDiskon || 0;
  const ppn = (document.getElementById('inp-ppn')?.checked) ? (subtotal - diskon) * 0.11 : 0;
  const total = Math.max(0, subtotal - diskon + ppn);

  const totalElStrong = document.getElementById('cart-total');
  if (totalElStrong) totalElStrong.textContent = formatMoney(total);
}

function changeQty(index, delta) {
  const buku = Storage.get('buku');
  const item = cart[index];
  const b = buku.find(x => x.id === item.id);
  const maxStok = b ? (Number(b.stok) || 0) : 99;

  item.qty += delta;
  if (item.qty <= 0) {
    cart.splice(index, 1);
  } else if (item.qty > maxStok) {
    item.qty = maxStok;
    alert('Stok tidak cukup');
  }
  renderCart();
  updateCartBadge();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  renderCart();
  updateCartBadge();
}

function updateDiskon() {
  const el = document.getElementById('inp-diskon');
  currentDiskon = Number(el?.value) || 0;
  renderCart();
}

function clearCart() {
  cart = [];
  currentDiskon = 0;
  const diskonInput = document.getElementById('inp-diskon');
  if (diskonInput) diskonInput.value = '0';
  renderCart();
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  badge.textContent = totalItems;
  badge.style.display = totalItems > 0 ? 'inline' : 'none';
}

function prosesTransaksi() {
  if (cart.length === 0) return alert('Keranjang masih kosong');

  const subtotal = cart.reduce((sum, c) => sum + (c.harga_jual * c.qty), 0);
  const laba = cart.reduce((sum, c) => sum + ((c.harga_jual - c.harga_beli) * c.qty), 0);
  const diskon = currentDiskon || 0;
  const ppn = (document.getElementById('inp-ppn')?.checked) ? (subtotal - diskon) * 0.11 : 0;
  const total = Math.max(0, subtotal - diskon + ppn);

  showModal(`
    <div class="modal-header">
      <h3 class="modal-title">Konfirmasi Pembayaran</h3>
      <button class="close-btn" onclick="closeModal()">×</button>
    </div>
    <div class="summary-box" style="margin-bottom:14px;">
      <div class="summary-item">
        <span class="summary-label">Subtotal</span>
        <span class="summary-value text-green" style="font-size:14px;">${formatMoney(subtotal)}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">Diskon</span>
        <span class="summary-value text-orange" style="font-size:14px;">-${formatMoney(diskon)}</span>
      </div>
      <div class="summary-item" id="ppn-row" style="${ppn > 0 ? '' : 'display:none'}">
        <span class="summary-label">PPN (11%)</span>
        <span class="summary-value" style="font-size:14px;">${formatMoney(ppn)}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">Total Bayar</span>
        <span class="summary-value text-green" style="font-size:18px;font-weight:700;">${formatMoney(total)}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">Keuntungan</span>
        <span class="summary-value text-orange" style="font-size:14px;">${formatMoney(laba)}</span>
      </div>
    </div>

    <label class="label">Pelanggan (Opsional)</label>
    <select id="inp-pelanggan" class="select-input">
      <option value="">-- Tanpa Pelanggan --</option>
      ${Storage.get('pelanggan').map(p => `<option value="${p.id}" ${currentPelanggan === p.id ? 'selected' : ''}>${escapeHtml(p.nama)}</option>`).join('')}
    </select>

    <label class="label">Metode Pembayaran</label>
    <div class="payment-methods">
      <label class="pm-option">
        <input type="radio" name="metode" value="tunai" checked>
        <span class="pm-card pm-tunai">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          <span>Tunai</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="transfer_bca">
        <span class="pm-card pm-bank">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v9"/><path d="M20 10v9"/><path d="M8 14v2"/><path d="M12 14v2"/><path d="M16 14v2"/></svg>
          <span>BCA</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="transfer_bni">
        <span class="pm-card pm-bni">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v9"/><path d="M20 10v9"/><path d="M8 14v2"/><path d="M12 14v2"/><path d="M16 14v2"/></svg>
          <span>BNI</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="transfer_bri">
        <span class="pm-card pm-bri">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v9"/><path d="M20 10v9"/><path d="M8 14v2"/><path d="M12 14v2"/><path d="M16 14v2"/></svg>
          <span>BRI</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="transfer_mandiri">
        <span class="pm-card pm-mandiri">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v9"/><path d="M20 10v9"/><path d="M8 14v2"/><path d="M12 14v2"/><path d="M16 14v2"/></svg>
          <span>Mandiri</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="qris">
        <span class="pm-card pm-qris">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          <span>QRIS</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="gopay">
        <span class="pm-card pm-gopay">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
          <span>GoPay</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="shopeepay">
        <span class="pm-card pm-shopeepay">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          <span>ShopeePay</span>
        </span>
      </label>
      <label class="pm-option">
        <input type="radio" name="metode" value="dana">
        <span class="pm-card pm-dana">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          <span>DANA</span>
        </span>
      </label>
    </div>

    <div id="cash-field">
      <label class="label">Uang Diterima (Rp)</label>
      <input type="number" id="inp-bayar" class="input" placeholder="Masukkan jumlah uang" min="0">
    </div>

    <div id="payment-info" style="display:none;margin-bottom:12px;padding:12px;background:rgba(236,72,153,0.08);border:1px dashed var(--border);border-radius:12px;font-size:13px;color:var(--muted);"></div>

    <button class="btn btn-primary btn-block" onclick="bayar(${subtotal}, ${laba}, ${diskon}, ${ppn}, ${total})" style="margin-top:14px;">Bayar & Cetak Struk</button>
  `);

  document.querySelectorAll('input[name="metode"]').forEach(r => {
    r.addEventListener('change', () => {
      const cashField = document.getElementById('cash-field');
      const infoField = document.getElementById('payment-info');
      if (cashField) cashField.style.display = r.value === 'tunai' ? 'block' : 'none';
      if (infoField) {
        const info = {
          transfer_bca: 'Transfer ke BCA 1234567890 a.n. Toko Buku Novel',
          transfer_bni: 'Transfer ke BNI 9876543210 a.n. Toko Buku Novel',
          transfer_bri: 'Transfer ke BRI 011122223333 a.n. Toko Buku Novel',
          transfer_mandiri: 'Transfer ke Mandiri 1500012345678 a.n. Toko Buku Novel',
          qris: 'Tunjukkan QRIS pada kasir untuk dipindai',
          gopay: 'Tunjukkan QR GoPay pada kasir untuk dipindai',
          shopeepay: 'Tunjukkan QR ShopeePay pada kasir untuk dipindai',
          dana: 'Tunjukkan QR DANA pada kasir untuk dipindai'
        };
        infoField.innerHTML = info[r.value] || '';
        infoField.style.display = r.value === 'tunai' ? 'none' : 'block';
      }
    });
  });
}

function bayar(subtotal, laba, diskon, ppn, total) {
  const metode = document.querySelector('input[name="metode"]:checked')?.value || 'tunai';
  const pelangganId = document.getElementById('inp-pelanggan')?.value || null;
  const bayarInput = document.getElementById('inp-bayar');
  const bayar = metode === 'tunai' ? (Number(bayarInput?.value) || 0) : total;
  const kembali = metode === 'tunai' ? (bayar - total) : 0;

  if (metode === 'tunai' && bayar < total) return alert('Uang tidak cukup');

  const pengaturan = Storage.getOne('pengaturan') || {};

  // Update stok
  const buku = Storage.get('buku');
  cart.forEach(c => {
    const b = buku.find(x => x.id === c.id);
    if (b) b.stok = (Number(b.stok) || 0) - c.qty;
  });
  Storage.set('buku', buku);

  // Simpan transaksi
  const transaksi = Storage.get('transaksi');
  transaksi.unshift({
    id: generateId(),
    tanggal: todayISO(),
    items: cart.map(c => ({ id: c.id, judul: c.judul, harga_jual: c.harga_jual, qty: c.qty })),
    subtotal,
    diskon,
    ppn,
    total,
    laba,
    bayar,
    kembali,
    metode,
    pelanggan_id: pelangganId,
    keterangan: 'Penjualan kasir',
    operator: pengaturan.operator || 'Kasir'
  });
  Storage.set('transaksi', transaksi);

  const itemsStr = cart.map(c => `${c.judul} x${c.qty} = ${formatMoney(c.harga_jual * c.qty)}`).join('\n');
  cetakStruk(subtotal, diskon, ppn, total, bayar, kembali, itemsStr, metode, pengaturan);

  cart = [];
  currentDiskon = 0;
  currentPelanggan = null;
  closeModal();
  renderCart();
  updateCartBadge();
  alert('Transaksi berhasil!\nStruk siap dicetak.');
}

function cetakStruk(subtotal, diskon, ppn, total, bayar, kembali, itemsStr, metode, pengaturan) {
  const now = new Date();
  const waktu = now.toLocaleString('id-ID');
  const metodeLabel = {
    tunai: 'Tunai',
    transfer_bca: 'Transfer BCA',
    transfer_bni: 'Transfer BNI',
    transfer_bri: 'Transfer BRI',
    transfer_mandiri: 'Transfer Mandiri',
    qris: 'QRIS',
    gopay: 'GoPay',
    shopeepay: 'ShopeePay',
    dana: 'DANA'
  }[metode] || metode;
  const namaToko = pengaturan.nama_toko || 'Mini Kasir';
  const alamatToko = pengaturan.alamat || '';
  const teleponToko = pengaturan.telepon || '';
  const headerStruk = pengaturan.struk_header || 'Terima kasih telah berbelanja';

  const str = `
${namaToko}
${alamatToko}
${teleponToko}
${waktu}
${headerStruk}

${itemsStr}
------------------------------
Subtotal:   ${formatMoney(subtotal)}
Diskon:     -${formatMoney(diskon)}
${ppn > 0 ? 'PPN:       ' + formatMoney(ppn) + '\n------------------------------' : ''}
Total:      ${formatMoney(total)}
Bayar:      ${formatMoney(bayar)}
Kembali:    ${metode === 'tunai' ? formatMoney(kembali) : '-'}
Metode:     ${metodeLabel}

${headerStruk}
`.trim();

  const win = window.open('', '_blank', 'width=320,height=500');
  if (win) {
    win.document.write(`<pre style="font-family:monospace;font-size:12px;padding:12px;">${escapeHtml(str)}</pre>`);
    win.document.close();
    win.print();
  }
}