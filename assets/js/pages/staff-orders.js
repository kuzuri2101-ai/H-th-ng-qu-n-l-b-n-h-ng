(function (global) {
  let queueFilter = 'active';
  let counterCart = [];
  const shownOverdueToasts = new Set();

  function resolveImage(src) {
    return src?.startsWith('assets/') ? global.JollyConfig.resolveUrl(src) : src;
  }

  function renderKPIs() {
    const db = JollyStore.getStore();
    const waiting = db.orders.filter(o => o.trangThai === 'Chờ xác nhận').length;
    const cooking = db.orders.filter(o => o.trangThai === 'Đang chế biến').length;
    const ready = db.orders.filter(o => o.trangThai === 'Đã xong').length;
    const freeTables = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
    const freeBells = db.bells.filter(b => !b.dangDung).length;

    document.getElementById('staffKpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Chờ xác nhận</div>
        <div class="kpi-card__value num text-warning">${waiting}</div>
        <div class="kpi-card__meta">Đơn mới cần kiểm tra món &amp; bàn</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đang chế biến</div>
        <div class="kpi-card__value num" style="color:var(--status-info);">${cooking}</div>
        <div class="kpi-card__meta">Đã xác nhận gửi xuống bếp</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đã xong / Báo chuông</div>
        <div class="kpi-card__value num text-success">${ready}</div>
        <div class="kpi-card__meta">Sẵn sàng phục vụ ra bàn / quầy</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tài nguyên sẵn sàng</div>
        <div class="kpi-card__value num">${freeTables} bàn • ${freeBells} chuông</div>
        <div class="kpi-card__meta">Tổng 46 bàn &amp; 20 chuông rung</div>
      </div>
    `;
  }

  function playTimeoutBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Ignore audio autoplay blocks
    }
  }

  function checkOverdueOrders() {
    const db = JollyStore.getStore();
    const pending = db.orders.filter(o => o.trangThai === 'Chờ xác nhận');
    const overdueList = [];
    let newlyOverdue = false;

    pending.forEach(o => {
      const info = OrderService.getOrderTimeoutInfo(o);
      if (info.isOverdue) {
        overdueList.push({ order: o, info });
        if (!shownOverdueToasts.has(o.maDon)) {
          shownOverdueToasts.add(o.maDon);
          JollyUtils.showToast(
            `Đơn ${o.maDon} (${o.khachHang}) đã quá 5 phút chờ xác nhận! Vui lòng xác nhận hoặc hủy đơn.`,
            'danger',
            {
              title: 'Quá hạn 5 phút!',
              duration: 0,
              toastId: `overdue-${o.maDon}`
            }
          );
        }
        if (!o.timeoutNotified) {
          OrderService.markTimeoutNotified(o.maDon);
          newlyOverdue = true;
        }
      }
    });

    if (newlyOverdue) {
      playTimeoutBeep();
    }

    const banner = document.getElementById('overdueOrdersBanner');
    if (banner) {
      if (overdueList.length > 0) {
        const codes = overdueList.map(x => `${JollyUtils.escapeHTML(x.order.maDon)} (${JollyUtils.escapeHTML(x.order.khachHang)})`).join(', ');
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <strong>⚠️ Cảnh báo quá hạn 5 phút (${overdueList.length} đơn):</strong>
              ${codes} chưa được xác nhận. Hãy kiểm tra xác nhận hoặc bấm <strong>Hủy đơn</strong>.
            </div>
          </div>
        `;
      } else {
        banner.classList.add('hidden');
        banner.innerHTML = '';
      }
    }

    return { pendingCount: pending.length, overdueCount: overdueList.length, newlyOverdue };
  }

  function updateCountdownsOnly() {
    const db = JollyStore.getStore();
    let needsFullRender = false;

    db.orders.forEach(o => {
      if (o.trangThai !== 'Chờ xác nhận') return;
      const info = OrderService.getOrderTimeoutInfo(o);
      const badgeEl = document.querySelector(`[data-countdown-for="${o.maDon}"]`);
      if (!badgeEl) return;

      const wasOverdue = badgeEl.dataset.overdue === 'true';
      if (info.isOverdue !== wasOverdue) {
        needsFullRender = true;
        return;
      }

      if (info.isOverdue) {
        badgeEl.textContent = `⚠️ Quá hạn +${info.formatted}`;
      } else {
        badgeEl.textContent = `⏱ Còn ${info.formatted}`;
        badgeEl.className = `badge ${info.remainingMs <= 60000 ? 'badge-warning' : 'badge-info'}`;
      }
    });

    const check = checkOverdueOrders();
    if (needsFullRender || check.newlyOverdue) {
      renderQueue();
    }
  }

  function renderQueue() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;

    const list = db.orders.filter(o => {
      if (queueFilter === 'Đã hủy') return o.trangThai === 'Đã hủy';
      if (o.trangThai === 'Hoàn tất' || o.trangThai === 'Đã hủy') return false;
      return queueFilter === 'active' || o.trangThai === queueFilter;
    });

    const container = document.getElementById('ordersQueueGrid');
    if (!list.length) {
      container.innerHTML = `
        <div class="card empty-state" style="grid-column:1/-1;">
          <div class="empty-state__title">Không có đơn hàng nào ở trạng thái này</div>
          <p class="text-secondary" style="font-size:13px;">Bạn có thể tạo đơn mới tại quầy hoặc đợi khách gửi đơn từ giao diện Khách hàng.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(o => {
      const isCancelled = o.trangThai === 'Đã hủy';
      const badgeCls = isCancelled
        ? 'badge-danger'
        : o.trangThai === 'Đã xong'
          ? 'badge-success'
          : o.trangThai === 'Đang chế biến' ? 'badge-info' : 'badge-warning';
      const timeoutInfo = OrderService.getOrderTimeoutInfo(o);
      const isOverdue = timeoutInfo.hasTimeout && timeoutInfo.isOverdue;
      const countdownBadge = timeoutInfo.hasTimeout
        ? `<span class="badge ${isOverdue ? 'badge-danger' : timeoutInfo.remainingMs <= 60000 ? 'badge-warning' : 'badge-info'}" data-countdown-for="${escapeHTML(o.maDon)}" data-overdue="${isOverdue}">
            ${isOverdue ? `⚠️ Quá hạn +${timeoutInfo.formatted}` : `⏱ Còn ${timeoutInfo.formatted}`}
          </span>`
        : '';

      return `
        <article class="order-ticket" style="${isOverdue ? 'border-color:var(--status-danger); box-shadow:0 0 0 2px rgba(220,38,38,0.12);' : ''}">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <strong style="font-size:16px;">${escapeHTML(o.maDon)}</strong>
                <span class="badge ${badgeCls}">${escapeHTML(o.trangThai)}</span>
                ${countdownBadge}
                ${o.trangThai === 'Đã xong' && o.soChuong
                  ? `<span class="badge badge-accent"><span class="bell-ringing">🔔</span> Chuông ${escapeHTML(o.soChuong)}</span>`
                  : ''}
              </div>
              <div class="text-secondary mt-1" style="font-size:12.5px;">
                Khách: <strong>${escapeHTML(o.khachHang)}</strong> • ${escapeHTML(o.thoiGianTao)}
              </div>
            </div>
            <strong class="num text-brand">${formatVND(o.hoaDon.tongTienCanThu)}</strong>
          </div>

          <div class="flex items-center gap-2 flex-wrap" style="font-size:12px;">
          ${isOverdue ? `
            <div class="alert alert-danger" style="padding:10px 12px; font-size:12.5px; width:100%;">
              <strong>Quá hạn xác nhận 5 phút!</strong> Đơn chưa được xác nhận — vui lòng gọi xác nhận với khách hoặc bấm hủy đơn.
            </div>
          ` : ''}
            <span class="badge badge-neutral">${escapeHTML(o.hinhThuc)}</span>
            <span class="badge ${o.maBan ? 'badge-info' : 'badge-neutral'}">Bàn: ${escapeHTML(o.maBan || 'Chưa gán')}</span>
            <span class="badge ${o.soChuong ? 'badge-accent' : 'badge-neutral'}">Chuông: ${escapeHTML(o.soChuong || 'Không')}</span>
            <button type="button" class="btn btn-outline btn-sm" style="margin-left:auto;" ${isCancelled ? 'disabled' : ''} onclick="StaffOrdersPage.openAssignModal('${o.maDon}')">
              Gán bàn / chuông
            </button>
          </div>

          ${isCancelled ? `
            <div class="alert alert-danger" style="padding:10px 12px; font-size:12.5px;">
              <strong>Đơn đã hủy${o.thoiGianHuy ? ` (${escapeHTML(o.thoiGianHuy)})` : ''}:</strong> ${escapeHTML(o.lyDoHuy || 'Nhân viên hủy đơn')}
            </div>
          ` : ''}

          ${o.saiLechNote ? `
            <div class="alert alert-danger" style="padding:10px 12px; font-size:12.5px;">
              <strong>Thu ngân báo sai lệch:</strong> ${escapeHTML(o.saiLechNote)}
            </div>
          ` : ''}

          <div style="border-top:1px solid var(--border-subtle); border-bottom:1px solid var(--border-subtle); padding:8px 0;">
            ${o.items.map((item, idx) => {
              const menuRef = db.menu.find(m => m.maMon === item.maMon);
              const avail = !menuRef || (menuRef.trangThaiMon === 'Còn món' && menuRef.tonKho !== 'Hết');
              return `
                <div class="flex items-center justify-between gap-2" style="padding:6px 0; font-size:13px;">
                  <div>
                    <div class="fw-700">${item.soLuong}× ${escapeHTML(item.tenMon)}</div>
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="${avail ? 'text-success' : 'text-danger'} fw-700" style="font-size:11.5px;">
                        ${avail ? '● Có thể làm' : '● Đã hết món'}
                      </span>
                      ${item.ghiChuMon ? `<span class="text-warning" style="font-size:11.5px;">Ghi chú: ${escapeHTML(item.ghiChuMon)}</span>` : ''}
                    </div>
                  </div>
                  ${isCancelled ? '' : `<button type="button" class="btn btn-danger-ghost btn-sm" onclick="StaffOrdersPage.removeDish('${o.maDon}', ${idx})">Loại bỏ</button>`}
                </div>
              `;
            }).join('')}
          </div>

          ${isCancelled ? '' : `
          <div class="flex gap-2 flex-wrap">
            ${o.trangThai === 'Chờ xác nhận' ? `
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="StaffOrdersPage.setStatus('${o.maDon}', 'Đang chế biến')">
                Xác nhận món hợp lệ
              </button>
            ` : ''}
            ${o.trangThai !== 'Đã xong' ? `
              <button type="button" class="btn btn-accent btn-sm" style="flex:1;" onclick="StaffOrdersPage.setStatus('${o.maDon}', 'Đã xong')">
                Hoàn tất &amp; Báo chuông
              </button>
            ` : `
              <a href="../cashier/billing.html?order=${o.maDon}" class="btn btn-success btn-sm" style="flex:1;">
                Chuyển Thu ngân thanh toán →
              </a>
            `}
            ${isOverdue ? `
              <button type="button" class="btn btn-sm" style="background:var(--status-danger); color:#fff; border-color:var(--status-danger);" onclick="StaffOrdersPage.cancelOrder('${o.maDon}')">
                Hủy đơn (Quá hạn 5p)
              </button>
            ` : `
              ${o.trangThai === 'Chờ xác nhận' ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="StaffOrdersPage.fastForward('${o.maDon}')" title="Tua nhanh +5 phút để test cảnh báo">⏩ +5p</button>
              ` : ''}
              <button type="button" class="btn btn-danger-ghost btn-sm" onclick="StaffOrdersPage.cancelOrder('${o.maDon}')">Hủy đơn (A1)</button>
            `}
          </div>
          `}
        </article>
      `;
    }).join('');
  }

  function renderCounterForm() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;

    document.getElementById('coTable').innerHTML =
      '<option value="">-- Chưa gán bàn --</option>' +
      db.tables.map(t => `<option value="${t.maBan}">${t.maBan} (${t.khuVuc} • ${t.trangThaiBan})</option>`).join('');

    document.getElementById('coBell').innerHTML =
      '<option value="">-- Không cấp chuông --</option>' +
      db.bells.map(b => `<option value="${b.soChuong}" ${b.dangDung ? 'disabled' : ''}>Chuông ${b.soChuong} (${b.dangDung ? 'Đang dùng' : 'Sẵn sàng'})</option>`).join('');

    document.getElementById('counterMenuGrid').innerHTML = db.menu.map(m => {
      const out = m.trangThaiMon === 'Hết món' || m.tonKho === 'Hết';
      return `
        <div class="dish-card ${out ? 'dish-card--soldout' : ''}">
          <div class="dish-card__media" style="aspect-ratio:16/10;">
            <img src="${resolveImage(m.img)}" alt="${escapeHTML(m.tenMon)}">
            <div class="dish-card__badges">
              <span class="badge ${out ? 'badge-neutral' : 'badge-success'}">${escapeHTML(m.trangThaiMon)}</span>
            </div>
          </div>
          <div class="dish-card__body" style="padding:12px;">
            <div class="dish-card__title" style="font-size:13.5px;">${escapeHTML(m.tenMon)}</div>
            <div class="dish-card__footer" style="padding-top:8px; margin-top:6px;">
              <span class="num fw-800 text-brand" style="font-size:13.5px;">${formatVND(m.donGia)}</span>
              <button type="button" class="btn btn-primary btn-sm" ${out ? 'disabled' : ''} onclick="StaffOrdersPage.addCounterDish('${m.maMon}')">+ Chọn</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    renderCounterCart();
  }

  function renderCounterCart() {
    const { escapeHTML, formatVND } = JollyUtils;
    const box = document.getElementById('coSelectedItems');
    if (!counterCart.length) {
      box.innerHTML = `<div class="text-muted text-center" style="font-size:12.5px; padding:14px;">Chọn món từ danh sách bên phải để tạo phiếu gọi món.</div>`;
      document.getElementById('coTotalPrice').textContent = '0 đ';
      return;
    }

    const total = counterCart.reduce((s, i) => s + i.soLuong * i.donGia, 0);
    document.getElementById('coTotalPrice').textContent = formatVND(total);

    box.innerHTML = counterCart.map((c, idx) => `
      <div class="flex items-center justify-between gap-2" style="padding:6px 0; border-bottom:1px solid var(--border-subtle); font-size:13px;">
        <div>
          <strong>${escapeHTML(c.tenMon)}</strong>
          <div class="text-muted num" style="font-size:11.5px;">${formatVND(c.donGia)} × ${c.soLuong}</div>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" class="btn btn-outline btn-sm" onclick="StaffOrdersPage.stepCounterDish(${idx}, -1)">−</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="StaffOrdersPage.stepCounterDish(${idx}, 1)">+</button>
        </div>
      </div>
    `).join('');
  }

  function addCounterDish(maMon) {
    const db = JollyStore.getStore();
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!dish) return;
    const ex = counterCart.find(c => c.maMon === maMon);
    if (ex) ex.soLuong += 1;
    else counterCart.push({ maMon: dish.maMon, tenMon: dish.tenMon, donGia: dish.donGia, soLuong: 1, ghiChuMon: '' });
    renderCounterCart();
  }

  function stepCounterDish(idx, delta) {
    if (!counterCart[idx]) return;
    counterCart[idx].soLuong += delta;
    if (counterCart[idx].soLuong <= 0) counterCart.splice(idx, 1);
    renderCounterCart();
  }

  function switchTab(tab) {
    const isQueue = tab === 'queue';
    document.getElementById('staffQueueView').classList.toggle('hidden', !isQueue);
    document.getElementById('staffCounterView').classList.toggle('hidden', isQueue);
    document.getElementById('tabQueueBtn').classList.toggle('active', isQueue);
    document.getElementById('tabCounterBtn').classList.toggle('active', !isQueue);
    if (!isQueue) renderCounterForm();
  }

  function openAssignModal(maDon = '') {
    const db = JollyStore.getStore();
    const activeOrders = db.orders.filter(o => o.trangThai !== 'Hoàn tất' && o.trangThai !== 'Đã hủy');
    if (!activeOrders.length) {
      JollyUtils.showToast('Hiện không có đơn nào đang xử lý để gán bàn/chuông.', 'warning');
      return;
    }

    document.getElementById('assignAlert').classList.add('hidden');
    document.getElementById('assignOrderSelect').innerHTML = activeOrders.map(o =>
      `<option value="${o.maDon}" ${o.maDon === maDon ? 'selected' : ''}>${o.maDon} — ${o.khachHang} (${o.hinhThuc})</option>`
    ).join('');

    document.getElementById('assignTableSelect').innerHTML =
      '<option value="">-- Không gán bàn --</option>' +
      db.tables.map(t => `<option value="${t.maBan}">${t.maBan} (${t.khuVuc} • ${t.trangThaiBan})</option>`).join('');

    document.getElementById('assignBellSelect').innerHTML =
      '<option value="">-- Không gán chuông --</option>' +
      db.bells.map(b => `<option value="${b.soChuong}">Chuông ${b.soChuong} (${b.dangDung ? 'Đang dùng' : 'Sẵn sàng'})</option>`).join('');

    syncAssignSelection();
    document.getElementById('assignModal').classList.add('open');
  }

  function syncAssignSelection() {
    const db = JollyStore.getStore();
    const maDon = document.getElementById('assignOrderSelect').value;
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return;

    document.getElementById('assignTableSelect').value = order.maBan || '';
    document.getElementById('assignBellSelect').value = order.soChuong || '';
    renderAssignBellsGrid(order.soChuong || '');
  }

  function renderAssignBellsGrid(selectedBell) {
    const db = JollyStore.getStore();
    document.getElementById('assignBellsGrid').innerHTML = db.bells.map(b => {
      const isSel = b.soChuong === selectedBell;
      const cls = isSel ? 'bell-tile--selected' : b.dangDung ? 'bell-tile--busy' : '';
      return `
        <button type="button" class="bell-tile ${cls}" onclick="StaffOrdersPage.pickBell('${b.soChuong}')">
          ${b.soChuong}
          <div style="font-size:10px; font-weight:600; opacity:0.8;">${isSel ? 'Đang chọn' : b.dangDung ? 'Bận' : 'Trống'}</div>
        </button>
      `;
    }).join('');
  }

  function pickBell(code) {
    const sel = document.getElementById('assignBellSelect');
    sel.value = sel.value === code ? '' : code;
    renderAssignBellsGrid(sel.value);
  }

  function closeAssignModal() {
    document.getElementById('assignModal').classList.remove('open');
  }

  function removeDish(maDon, idx) {
    const res = OrderService.loaiBoMonKhoiDon(maDon, idx);
    JollyUtils.showToast(res.message, res.ok ? 'success' : 'danger');
    refreshAll();
  }

  function setStatus(maDon, status) {
    document.querySelector(`[data-toast-id="overdue-${maDon}"]`)?.remove();
    const res = OrderService.capNhatTrangThaiDon(maDon, status);
    JollyUtils.showToast(res.message, res.ok ? 'success' : 'warning');
    refreshAll();
  }

  function cancelOrder(maDon) {
    document.querySelector(`[data-toast-id="overdue-${maDon}"]`)?.remove();
    const res = OrderService.huyDon(maDon);
    JollyUtils.showToast(res.message, res.ok ? 'warning' : 'danger');
    refreshAll();
  }

  function fastForward(maDon = null) {
    const res = OrderService.fastForwardOrderTimeout(maDon);
    if (!res.ok) {
      JollyUtils.showToast(res.message, 'warning');
      return;
    }
    JollyUtils.showToast(res.message, 'info');
    refreshAll();
  }

  function refreshAll() {
    JollyShell.renderWorkspaceShell({
      activeKey: 'staff-orders',
      pageTitle: 'Điều phối & Phục vụ món/bàn',
      pageSubtitle: 'Phân hệ Nhân viên phục vụ'
    });
    renderKPIs();
    renderQueue();
    checkOverdueOrders();
  }

  document.addEventListener('DOMContentLoaded', () => {
    setInterval(updateCountdownsOnly, 1000);
    window.addEventListener('storage', e => {
      if (e.key === JollyStore.STORAGE_KEY) refreshAll();
    });
    refreshAll();

    document.querySelectorAll('#queueStatusChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        queueFilter = btn.dataset.status;
        document.querySelectorAll('#queueStatusChips .chip').forEach(b => b.classList.toggle('active', b === btn));
        renderQueue();
    checkOverdueOrders();
      });
    });

    document.getElementById('counterOrderForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const res = OrderService.taoDonTaiQuay({
        khachHang: document.getElementById('coCustomer').value,
        hinhThuc: document.getElementById('coMode').value,
        maBan: document.getElementById('coTable').value,
        soChuong: document.getElementById('coBell').value,
        items: counterCart
      });
      if (!res.ok) {
        JollyUtils.showToast(res.message, 'danger');
        return;
      }
      counterCart = [];
      JollyUtils.showToast(res.message, 'success');
      switchTab('queue');
      refreshAll();
    });

    document.getElementById('assignForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const maDon = document.getElementById('assignOrderSelect').value;
      const res = OrderService.ganBanVaChuong(maDon, {
        maBan: document.getElementById('assignTableSelect').value,
        soChuong: document.getElementById('assignBellSelect').value
      });
      if (!res.ok) {
        const alertEl = document.getElementById('assignAlert');
        alertEl.classList.remove('hidden');
        alertEl.textContent = res.message;
        return;
      }
      closeAssignModal();
      JollyUtils.showToast(res.message, 'success');
      refreshAll();
    });

    document.getElementById('assignBellSelect')?.addEventListener('change', e => {
      renderAssignBellsGrid(e.target.value);
    });

    const uc = JollyUtils.getQueryParam('uc');
    if (uc === 'UC06.1') openAssignModal();
  });

  global.StaffOrdersPage = {
    switchTab,
    openAssignModal,
    closeAssignModal,
    syncAssignSelection,
    pickBell,
    addCounterDish,
    stepCounterDish,
    removeDish,
    setStatus,
    cancelOrder,
    fastForward
  };
})(window);
