(function (global) {
  let activeCategory = 'all';
  let modalQty = 1;
  const QUICK_NOTES = ['Ít cay', 'Không cay', 'Không hành', 'Thêm tương chua ngọt', 'Ít đá', 'Tách riêng sốt'];

  function resolveImage(src) {
    return src?.startsWith('assets/') ? global.JollyConfig.resolveUrl(src) : src;
  }

  function renderTopContext() {
    const db = JollyStore.getStore();
    const isDineIn = db.orderContext.hinhThuc !== 'Mang về';

    document.getElementById('modeDineInBtn').classList.toggle('active', isDineIn);
    document.getElementById('modeTakeawayBtn').classList.toggle('active', !isDineIn);

    const tableChip = document.getElementById('selectedTableChip');
    if (isDineIn) {
      const selectedTbl = db.tables.find(t => t.maBan === db.orderContext.maBan);
      const freeCount = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
      tableChip.textContent = selectedTbl && selectedTbl.trangThaiBan === 'Trống'
        ? `Bàn đã chọn: ${selectedTbl.maBan} (${selectedTbl.khuVuc})`
        : `Chọn bàn trống (${freeCount} trống)`;
      tableChip.classList.remove('hidden');
    } else {
      tableChip.classList.add('hidden');
    }

    const closedAlert = document.getElementById('storeClosedAlert');
    if (!db.restaurant.isOpen) {
      closedAlert.classList.remove('hidden');
      closedAlert.innerHTML = '<strong>Nhà hàng hiện đang CHƯA MỞ CỬA:</strong> Bạn vẫn có thể xem trước thực đơn, chức năng gửi đơn sẽ mở lại khi Quản lý bật trạng thái mở cửa.';
    } else {
      closedAlert.classList.add('hidden');
    }

    const availCount = db.menu.filter(m => m.trangThaiMon === 'Còn món').length;
    document.getElementById('availableDishesCount').textContent = `${availCount}/${db.menu.length} món đang phục vụ`;
  }

  function renderCategories() {
    const db = JollyStore.getStore();
    const { escapeHTML } = JollyUtils;
    const cats = [{ id: 'all', name: 'Tất cả món', img: JollyArt.brandMark }, ...db.categories];

    document.getElementById('categoryPills').innerHTML = cats.map(c => `
      <button type="button" class="cat-pill ${activeCategory === c.id ? 'active' : ''}" data-cat="${escapeHTML(c.id)}">
        <span class="cat-pill__img"><img src="${c.img}" alt="${escapeHTML(c.name)}"></span>
        <span>${escapeHTML(c.name)}</span>
      </button>
    `).join('');

    document.querySelectorAll('#categoryPills .cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderCategories();
        renderMenuGrid();
      });
    });
  }

  function renderMenuGrid() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;
    const kw = (document.getElementById('menuSearchInput').value || '').toLowerCase().trim();

    const dishes = db.menu.filter(m =>
      (activeCategory === 'all' || m.danhMuc === activeCategory) &&
      (!kw || m.tenMon.toLowerCase().includes(kw) || (m.moTa || '').toLowerCase().includes(kw))
    );

    const grid = document.getElementById('customerMenuGrid');
    if (!dishes.length) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column:1/-1;">
          <div class="empty-state__title">Không tìm thấy món phù hợp</div>
          <p class="text-secondary" style="font-size:13px;">Hãy thử tìm với từ khóa khác hoặc chọn danh mục Tất cả món.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = dishes.map(m => {
      const soldOut = m.trangThaiMon === 'Hết món' || m.tonKho === 'Hết';
      const lowStock = !soldOut && m.tonKho === 'Sắp hết';
      return `
        <article class="dish-card ${soldOut ? 'dish-card--soldout' : ''}">
          <div class="dish-card__media">
            <img src="${resolveImage(m.img)}" alt="${escapeHTML(m.tenMon)}">
            <div class="dish-card__badges">
              ${soldOut
                ? '<span class="badge badge-neutral">Hết món</span>'
                : lowStock
                  ? '<span class="badge badge-warning">Sắp hết</span>'
                  : m.noiBat
                    ? '<span class="badge badge-brand">Bán chạy</span>'
                    : '<span class="badge badge-success">Còn món</span>'}
            </div>
          </div>
          <div class="dish-card__body">
            <h3 class="dish-card__title">${escapeHTML(m.tenMon)}</h3>
            <p class="dish-card__desc">${escapeHTML(m.moTa)}</p>
            <div class="dish-card__footer">
              <span class="dish-card__price num">${formatVND(m.donGia)}</span>
              ${soldOut
                ? `<button type="button" class="btn btn-outline btn-sm" onclick="CustomerMenuPage.notifySoldOut('${escapeHTML(m.tenMon)}')">Đã hết</button>`
                : `
                  <div class="flex gap-1">
                    <button type="button" class="btn btn-outline btn-sm" onclick="CustomerMenuPage.openAddNoteModal('${m.maMon}')" title="Ghi chú chế biến">Ghi chú</button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="CustomerMenuPage.quickAdd('${m.maMon}')">+ Thêm</button>
                  </div>
                `}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderCart() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;
    const isDineIn = db.orderContext.hinhThuc !== 'Mang về';

    const ctxLabel = isDineIn
      ? `Ăn tại quán • ${db.orderContext.maBan ? 'Bàn dự kiến ' + db.orderContext.maBan : 'Chưa chọn bàn'}`
      : 'Mua mang về • Nhận tại quầy';
    document.getElementById('cartContextSummary').textContent = ctxLabel;

    const totalQty = db.cart.reduce((s, c) => s + c.soLuong, 0);
    const totalPrice = db.cart.reduce((s, c) => s + c.soLuong * c.donGia, 0);

    document.getElementById('cartItemCountBadge').textContent = `${totalQty} món`;
    document.getElementById('cartQtySummary').textContent = `${totalQty} phần`;
    document.getElementById('cartTotalPrice').textContent = formatVND(totalPrice);

    const submitBtn = document.getElementById('submitOrderBtn');
    const cancelBtn = document.getElementById('cancelOrderBtn');
    const container = document.getElementById('cartItemsContainer');

    if (!db.cart.length) {
      container.innerHTML = `
        <div class="empty-state" style="padding:26px 12px;">
          <div class="empty-state__title" style="font-size:14px;">Danh sách món đang trống</div>
          <p class="text-muted" style="font-size:12.5px;">Chọn ít nhất 1 món từ thực đơn bên trái để bắt đầu gọi món - Ngoại lệ A1).</p>
        </div>
      `;
      submitBtn.disabled = true;
      cancelBtn.disabled = true;
      return;
    }

    submitBtn.disabled = !db.restaurant.isOpen;
    cancelBtn.disabled = false;

    container.innerHTML = db.cart.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-item__thumb"><img src="${resolveImage(item.img)}" alt="${escapeHTML(item.tenMon)}"></div>
        <div style="flex:1; min-width:0;">
          <div class="flex items-start justify-between gap-2">
            <div class="fw-700" style="font-size:13.5px; line-height:1.3;">${escapeHTML(item.tenMon)}</div>
            <strong class="num text-brand" style="font-size:13px; white-space:nowrap;">${formatVND(item.donGia * item.soLuong)}</strong>
          </div>
          ${item.ghiChuMon
            ? `<div style="font-size:11.5px; color:var(--status-warning); margin-top:3px; font-weight:600;">Ghi chú: ${escapeHTML(item.ghiChuMon)}</div>`
            : `<div class="text-muted" style="font-size:11.5px; margin-top:2px;">Không có ghi chú riêng</div>`}
          <div class="flex items-center justify-between mt-2">
            <div class="stepper">
              <button type="button" onclick="CustomerMenuPage.changeQty(${idx}, -1)" aria-label="Giảm">−</button>
              <span class="num">${item.soLuong}</span>
              <button type="button" onclick="CustomerMenuPage.changeQty(${idx}, 1)" aria-label="Tăng">+</button>
            </div>
            <div class="flex gap-1">
              <button type="button" class="btn btn-ghost btn-sm" onclick="CustomerMenuPage.openEditCartModal(${idx})">Sửa ghi chú</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" onclick="CustomerMenuPage.removeItem(${idx})">Xóa</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderMyOrders() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;
    const activeOrders = db.orders.filter(o => o.trangThai !== 'Hoàn tất' && o.trangThai !== 'Đã hủy');
    document.getElementById('activeOrdersBadge').textContent = `${activeOrders.length} đơn đang xử lý`;

    const listEl = document.getElementById('customerOrdersList');
    if (!activeOrders.length) {
      listEl.innerHTML = `<div class="text-muted" style="font-size:13px;">Chưa có đơn hàng nào đang chờ xử lý.</div>`;
      return;
    }

    listEl.innerHTML = activeOrders.slice(0, 5).map(o => {
      const badgeCls = o.trangThai === 'Đã xong' ? 'badge-success' : o.trangThai === 'Đang chế biến' ? 'badge-info' : 'badge-warning';
      const timeoutInfo = OrderService.getOrderTimeoutInfo(o);
      const timeoutText = timeoutInfo.hasTimeout
        ? timeoutInfo.isOverdue
          ? `<span class="badge badge-danger" data-customer-countdown="${escapeHTML(o.maDon)}">⚠️ Đã quá 5p chờ xác nhận</span>`
          : `<span class="badge badge-info" data-customer-countdown="${escapeHTML(o.maDon)}">⏱ Chờ xác nhận: ${timeoutInfo.formatted}</span>`
        : '';
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:13px 15px; background:var(--bg-canvas);">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="fw-800" style="font-size:14px;">
              ${escapeHTML(o.maDon)} • ${escapeHTML(o.khachHang)}
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              ${timeoutText}
              <span class="badge ${badgeCls}">${escapeHTML(o.trangThai)}</span>
            </div>
          </div>
          <div class="text-secondary mt-1" style="font-size:12.5px;">
            ${escapeHTML(o.hinhThuc)} • Bàn: <strong>${o.maBan || 'Chưa gán'}</strong> • Chuông: <strong>${o.soChuong || 'Chưa cấp'}</strong>
            ${o.trangThai === 'Đã xong' && o.soChuong ? ' <span class="badge badge-accent">Chuông đang reo!</span>' : ''}
          </div>
          <div class="flex items-center justify-between mt-2" style="font-size:12.5px;">
            <span class="text-muted">${o.items.map(i => `${i.soLuong}x ${escapeHTML(i.tenMon)}`).join(', ')}</span>
            <strong class="num text-brand">${formatVND(o.hoaDon.tongTienCanThu)}</strong>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderQuickNoteChips(currentVal) {
    const tokens = (currentVal || '').split(',').map(s => s.trim().toLowerCase());
    document.getElementById('quickNoteChips').innerHTML = QUICK_NOTES.map(tag => {
      const active = tokens.includes(tag.toLowerCase());
      return `<button type="button" class="chip ${active ? 'active' : ''}" onclick="CustomerMenuPage.toggleQuickNote('${tag}')">${tag}</button>`;
    }).join('');
  }

  function toggleQuickNote(tag) {
    const input = document.getElementById('noteModalInput');
    const parts = input.value.split(',').map(s => s.trim()).filter(Boolean);
    const idx = parts.findIndex(p => p.toLowerCase() === tag.toLowerCase());
    if (idx >= 0) parts.splice(idx, 1);
    else parts.push(tag);
    input.value = parts.join(', ');
    renderQuickNoteChips(input.value);
  }

  function openAddNoteModal(maMon) {
    const db = JollyStore.getStore();
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!dish) return;
    modalQty = 1;
    document.getElementById('noteModalMode').value = 'add';
    document.getElementById('noteModalDishId').value = dish.maMon;
    document.getElementById('noteModalCartIdx').value = '-1';
    document.getElementById('noteModalTitle').textContent = dish.tenMon;
    document.getElementById('noteModalPrice').textContent = JollyUtils.formatVND(dish.donGia);
    document.getElementById('noteModalInput').value = '';
    document.getElementById('noteModalQty').textContent = '1';
    document.getElementById('noteModalDeleteBtn').classList.add('hidden');
    document.getElementById('noteModalSaveBtn').textContent = 'Thêm vào đơn gọi món';
    renderQuickNoteChips('');
    document.getElementById('dishNoteModal').classList.add('open');
  }

  function openEditCartModal(idx) {
    const db = JollyStore.getStore();
    const item = db.cart[idx];
    if (!item) return;
    modalQty = item.soLuong;
    document.getElementById('noteModalMode').value = 'edit';
    document.getElementById('noteModalDishId').value = item.maMon;
    document.getElementById('noteModalCartIdx').value = String(idx);
    document.getElementById('noteModalTitle').textContent = item.tenMon;
    document.getElementById('noteModalPrice').textContent = JollyUtils.formatVND(item.donGia);
    document.getElementById('noteModalInput').value = item.ghiChuMon || '';
    document.getElementById('noteModalQty').textContent = String(modalQty);
    document.getElementById('noteModalDeleteBtn').classList.remove('hidden');
    document.getElementById('noteModalSaveBtn').textContent = 'Cập nhật món';
    renderQuickNoteChips(item.ghiChuMon || '');
    document.getElementById('dishNoteModal').classList.add('open');
  }

  function closeNoteModal() {
    document.getElementById('dishNoteModal').classList.remove('open');
  }

  function stepModalQty(delta) {
    modalQty = Math.max(1, modalQty + delta);
    document.getElementById('noteModalQty').textContent = String(modalQty);
  }

  function deleteFromModal() {
    const idx = Number(document.getElementById('noteModalCartIdx').value);
    if (idx >= 0) {
      OrderService.removeCartItem(idx);
      closeNoteModal();
      refreshAll();
      JollyUtils.showToast('Đã xóa món khỏi đơn gọi món.', 'default');
    }
  }

  function quickAdd(maMon) {
    const res = OrderService.addToCart(maMon, 1, '');
    JollyUtils.showToast(res.message, res.ok ? 'success' : 'warning');
    refreshAll();
  }

  function notifySoldOut(tenMon) {
    JollyUtils.showToast(`"${tenMon}" đã hết món, vui lòng chọn món khác (Ngoại lệ.`, 'warning');
  }

  function setDiningMode(mode) {
    OrderService.setOrderContext({ hinhThuc: mode });
    refreshAll();
  }

  function changeQty(idx, delta) {
    const db = JollyStore.getStore();
    const item = db.cart[idx];
    if (!item) return;
    OrderService.updateCartItem(idx, { soLuong: item.soLuong + delta });
    refreshAll();
  }

  function removeItem(idx) {
    OrderService.removeCartItem(idx);
    refreshAll();
    JollyUtils.showToast('Đã xóa món khỏi danh sách gọi món.', 'default');
  }

  function cancelOrder() {
    OrderService.clearCart();
    refreshAll();
    JollyUtils.showToast('Đã hủy thao tác gọi món và làm trống giỏ.', 'warning');
  }

  function submitOrder() {
    const res = OrderService.submitCustomerOrder();
    if (!res.ok) {
      if (res.code === 'AUTH_REQUIRED') {
        document.getElementById('authPromptModal').classList.add('open');
        return;
      }
      JollyUtils.showToast(res.message, 'danger');
      return;
    }
    JollyUtils.showToast(res.message, 'success');
    refreshAll();
  }

  function closeAuthPrompt() {
    document.getElementById('authPromptModal').classList.remove('open');
  }

  function quickCustomerLogin() {
    window.location.href = JollyConfig.resolveUrl('pages/auth/login.html?role=KhachHang');
  }

  function refreshAll() {
    JollyShell.renderPublicHeader('menu');
    renderTopContext();
    renderCategories();
    renderMenuGrid();
    renderCart();
    renderMyOrders();
  }

  function updateCustomerCountdowns() {
    const db = JollyStore.getStore();
    db.orders.forEach(o => {
      if (o.trangThai !== 'Chờ xác nhận') return;
      const el = document.querySelector(`[data-customer-countdown="${o.maDon}"]`);
      if (!el) return;
      const info = OrderService.getOrderTimeoutInfo(o);
      if (info.isOverdue) {
        el.className = 'badge badge-danger';
        el.textContent = '⚠️ Đã quá 5p chờ xác nhận';
      } else {
        el.className = 'badge badge-info';
        el.textContent = `⏱ Chờ xác nhận: ${info.formatted}`;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    refreshAll();
    setInterval(updateCustomerCountdowns, 1000);
    window.addEventListener('storage', e => {
      if (e.key === JollyStore.STORAGE_KEY) refreshAll();
    });

    document.getElementById('menuSearchInput')?.addEventListener('input', renderMenuGrid);

    document.getElementById('noteModalForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const mode = document.getElementById('noteModalMode').value;
      const note = document.getElementById('noteModalInput').value;
      if (mode === 'add') {
        const maMon = document.getElementById('noteModalDishId').value;
        const res = OrderService.addToCart(maMon, modalQty, note);
        JollyUtils.showToast(res.message, res.ok ? 'success' : 'warning');
      } else {
        const idx = Number(document.getElementById('noteModalCartIdx').value);
        OrderService.updateCartItem(idx, { soLuong: modalQty, ghiChuMon: note });
        JollyUtils.showToast('Đã lưu ghi chú & số lượng món.', 'success');
      }
      closeNoteModal();
      refreshAll();
    });

    if (JollyUtils.getQueryParam('uc') === 'UC05.1') {
      const db = JollyStore.getStore();
      if (db.cart.length > 0) {
        openEditCartModal(0);
      } else {
        openAddNoteModal(db.menu[0].maMon);
      }
    }
  });

  global.CustomerMenuPage = {
    setDiningMode,
    quickAdd,
    notifySoldOut,
    openAddNoteModal,
    openEditCartModal,
    closeNoteModal,
    stepModalQty,
    toggleQuickNote,
    deleteFromModal,
    changeQty,
    removeItem,
    cancelOrder,
    submitOrder,
    closeAuthPrompt,
    quickCustomerLogin
  };
})(window);
