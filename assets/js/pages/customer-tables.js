(function (global) {
  let activeFloor = 'all';
  let activeStatus = 'all';

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML } = JollyUtils;

    const closedBanner = document.getElementById('uc03ClosedBanner');
    const toggleBtn = document.getElementById('managerToggleStoreBtn');
    if (!db.restaurant.isOpen) {
      closedBanner.classList.remove('hidden');
      closedBanner.innerHTML = '<div><strong>NHÀ HÀNG HIỆN ĐANG CHƯA MỞ CỬA (Ngoại lệ Quản lý UC03):</strong> Sơ đồ bàn hiển thị để tham khảo, chưa tiếp nhận đặt bàn mới.</div>';
      toggleBtn.textContent = 'Quản lý: Mở cửa lại quán';
    } else {
      closedBanner.classList.add('hidden');
      toggleBtn.textContent = 'Quản lý: Bật "Chưa mở cửa"';
    }

    const free = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
    const busy = db.tables.filter(t => t.trangThaiBan === 'Đang phục vụ').length;
    const disabled = db.tables.filter(t => t.trangThaiBan === 'Ngừng sử dụng').length;

    document.getElementById('tablesKpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng số bàn</div>
        <div class="kpi-card__value num">${db.tables.length}</div>
        <div class="kpi-card__meta">Bàn vuông đôi một • 4 ghế/bàn</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Bàn đang trống</div>
        <div class="kpi-card__value num text-success">${free}</div>
        <div class="kpi-card__meta">Sẵn sàng phục vụ tại quán</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đang phục vụ</div>
        <div class="kpi-card__value num text-brand">${busy}</div>
        <div class="kpi-card__meta">Có khách đang dùng bữa</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Ngừng sử dụng</div>
        <div class="kpi-card__value num text-muted">${disabled}</div>
        <div class="kpi-card__meta">Bàn tạm khóa / bảo trì</div>
      </div>
    `;

    const selBar = document.getElementById('selectedTableActionBar');
    const selTable = db.tables.find(t => t.maBan === db.orderContext.maBan && t.trangThaiBan === 'Trống');
    if (selTable && db.restaurant.isOpen) {
      selBar.classList.remove('hidden');
      selBar.innerHTML = `
        <div>Bạn đang chọn dự kiến <strong>${escapeHTML(selTable.tenBan)} (${escapeHTML(selTable.khuVuc)} • ${selTable.sucChua} ghế)</strong> cho đơn Ăn tại quán.</div>
        <a href="menu.html" class="btn btn-primary btn-sm">Tiếp tục chọn món →</a>
      `;
    } else {
      selBar.classList.add('hidden');
    }

    const filtered = db.tables.filter(t =>
      (activeFloor === 'all' || t.khuVuc === activeFloor) &&
      (activeStatus === 'all' || t.trangThaiBan === activeStatus)
    );

    const grid = document.getElementById('customerFloorGrid');
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state__title">Không có bàn nào khớp bộ lọc</div></div>`;
      return;
    }

    grid.innerHTML = filtered.map(t => {
      const cls = t.trangThaiBan === 'Trống'
        ? 'table-card--free'
        : t.trangThaiBan === 'Đang phục vụ' ? 'table-card--busy' : 'table-card--disabled';
      const isSelected = db.orderContext.maBan === t.maBan && t.trangThaiBan === 'Trống';
      const seatDots = Array.from({ length: Math.min(t.sucChua, 8) }, () => '<span class="seat-dot"></span>').join('');

      return `
        <button type="button" class="table-card ${cls} ${isSelected ? 'table-card--selected' : ''}"
          onclick="CustomerTablesPage.selectTable('${t.maBan}')">
          <div class="flex items-center justify-between">
            <span class="table-card__code num">${escapeHTML(t.maBan)}</span>
            <span style="font-size:10.5px; font-weight:800;">${escapeHTML(t.khuVuc)}</span>
          </div>
          <div class="table-card__seats" aria-hidden="true">${seatDots} <span style="font-size:10.5px; opacity:0.8; margin-left:4px;">${t.sucChua} ghế</span></div>
          <div class="table-card__meta">${escapeHTML(t.trangThaiBan)}</div>
        </button>
      `;
    }).join('');
  }

  function selectTable(maBan) {
    const db = JollyStore.getStore();
    if (!db.restaurant.isOpen) {
      JollyUtils.showToast('Nhà hàng đang ở trạng thái chưa mở cửa.', 'warning');
      return;
    }
    const tbl = db.tables.find(t => t.maBan === maBan);
    if (!tbl) return;
    if (tbl.trangThaiBan !== 'Trống') {
      JollyUtils.showToast(`Bàn ${maBan} hiện đang "${tbl.trangThaiBan}". Vui lòng chọn bàn trống màu xanh hoặc đặt Mang về.`, 'warning');
      return;
    }
    OrderService.setOrderContext({ hinhThuc: 'Tại quán', maBan: tbl.maBan });
    JollyUtils.showToast(`Đã chọn bàn ${tbl.maBan} (${tbl.khuVuc})!`, 'success');
    render();
  }

  function chooseTakeaway() {
    OrderService.setOrderContext({ hinhThuc: 'Mang về', maBan: '' });
    window.location.href = 'menu.html';
  }

  function toggleStoreState() {
    const res = AdminService.toggleTrangThaiQuan();
    JollyUtils.showToast(res.message, res.isOpen ? 'success' : 'warning');
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderPublicHeader('tables');

    document.querySelectorAll('#floorTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFloor = btn.dataset.floor;
        document.querySelectorAll('#floorTabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });

    document.querySelectorAll('#statusFilterChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeStatus = btn.dataset.status;
        document.querySelectorAll('#statusFilterChips .chip').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });

    render();
  });

  global.CustomerTablesPage = { selectTable, chooseTakeaway, toggleStoreState };
})(window);
