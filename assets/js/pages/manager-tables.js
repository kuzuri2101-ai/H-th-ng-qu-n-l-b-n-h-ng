(function (global) {
  let activeFloor = 'all';

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML } = JollyUtils;

    JollyShell.renderWorkspaceShell({
      activeKey: 'manager-tables',
      pageTitle: 'Cập nhật sơ đồ 46 bàn',
      pageSubtitle: 'Phân hệ Quản lý nhà hàng • UC10 & trạng thái mở cửa UC03'
    });

    document.getElementById('storeStatusCard').innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="badge badge-dot ${db.restaurant.isOpen ? 'badge-success' : 'badge-warning'}">
              ${db.restaurant.isOpen ? 'ĐANG MỞ CỬA PHỤC VỤ' : 'CHƯA MỞ CỬA'}
            </span>
            <span class="text-muted" style="font-size:12px;">Giờ hoạt động: ${escapeHTML(db.restaurant.gioMoCua)}</span>
          </div>
          <div class="fw-700" style="font-size:14.5px;">Điều khiển hiển thị trạng thái mở cửa trên giao diện Xem tình trạng bàn (Ngoại lệ UC03)</div>
        </div>
        <button type="button" class="btn ${db.restaurant.isOpen ? 'btn-outline' : 'btn-primary'}" onclick="ManagerTablesPage.toggleStore()">
          ${db.restaurant.isOpen ? 'Chuyển sang Chưa mở cửa' : 'Mở cửa nhà hàng ngay'}
        </button>
      </div>
    `;

    const free = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
    const busy = db.tables.filter(t => t.trangThaiBan === 'Đang phục vụ').length;
    const disabled = db.tables.filter(t => t.trangThaiBan === 'Ngừng sử dụng').length;

    document.getElementById('mgrTablesKpi').innerHTML = `
      <div class="kpi-card"><div class="kpi-card__label">Tổng bàn hiện có</div><div class="kpi-card__value num">${db.tables.length}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">Bàn trống</div><div class="kpi-card__value num text-success">${free}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">Đang có khách</div><div class="kpi-card__value num text-brand">${busy}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">Tạm khóa / Ngừng dùng</div><div class="kpi-card__value num text-muted">${disabled}</div></div>
    `;

    const list = db.tables.filter(t => activeFloor === 'all' || t.khuVuc === activeFloor);
    document.getElementById('mgrTablesGrid').innerHTML = list.map(t => {
      const cls = t.trangThaiBan === 'Trống'
        ? 'table-card--free'
        : t.trangThaiBan === 'Đang phục vụ' ? 'table-card--busy' : 'table-card--disabled';
      const seatDots = Array.from({ length: Math.min(t.sucChua, 8) }, () => '<span class="seat-dot"></span>').join('');
      return `
        <button type="button" class="table-card ${cls}" onclick="ManagerTablesPage.openModal('${t.maBan}')">
          <div class="flex items-center justify-between">
            <span class="table-card__code num">${escapeHTML(t.maBan)}</span>
            <span style="font-size:10.5px; font-weight:800;">${escapeHTML(t.khuVuc)}</span>
          </div>
          <div class="table-card__seats">${seatDots} <span style="font-size:10.5px; opacity:0.8; margin-left:4px;">${t.sucChua} ghế</span></div>
          <div class="table-card__meta">${escapeHTML(t.trangThaiBan)}</div>
        </button>
      `;
    }).join('');
  }

  function toggleStore() {
    const res = AdminService.toggleTrangThaiQuan();
    JollyUtils.showToast(res.message, res.isOpen ? 'success' : 'warning');
    render();
  }

  function openModal(maBan = '') {
    const db = JollyStore.getStore();
    const alertEl = document.getElementById('tableFormAlert');
    alertEl.classList.add('hidden');

    if (maBan) {
      const t = db.tables.find(x => x.maBan === maBan);
      if (!t) return;
      document.getElementById('tableModalTitle').textContent = `Cập nhật ${t.tenBan} (${t.maBan})`;
      document.getElementById('editTableCode').value = t.maBan;
      document.getElementById('tableCodeInput').value = t.maBan;
      document.getElementById('tableAreaInput').value = t.khuVuc;
      document.getElementById('tableCapInput').value = t.sucChua;
      document.getElementById('tableStatusInput').value = t.trangThaiBan === 'Ngừng sử dụng' ? 'Ngừng sử dụng' : 'Trống';
      document.getElementById('deleteTableBtn').classList.remove('hidden');

      if (t.trangThaiBan === 'Đang phục vụ') {
        alertEl.classList.remove('hidden');
        alertEl.textContent = `Lưu ý (UC10 - A1): Bàn ${t.maBan} đang có khách ngồi. Hệ thống sẽ từ chối thao tác khóa hoặc xóa cho đến khi bàn trống.`;
      }
    } else {
      document.getElementById('tableModalTitle').textContent = 'Thêm bàn ăn mới';
      document.getElementById('editTableCode').value = '';
      document.getElementById('tableCodeInput').value = `B${String(db.tables.length + 1).padStart(2, '0')}`;
      document.getElementById('tableAreaInput').value = 'Tầng 2';
      document.getElementById('tableCapInput').value = 4;
      document.getElementById('tableStatusInput').value = 'Trống';
      document.getElementById('deleteTableBtn').classList.add('hidden');
    }

    document.getElementById('tableManageModal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('tableManageModal').classList.remove('open');
  }

  function deleteTable() {
    const code = document.getElementById('editTableCode').value;
    if (!code) return;
    const res = AdminService.xoaBanAn(code);
    if (!res.ok) {
      const alertEl = document.getElementById('tableFormAlert');
      alertEl.classList.remove('hidden');
      alertEl.textContent = res.message;
      JollyUtils.showToast(res.message, 'danger');
      return;
    }
    closeModal();
    JollyUtils.showToast(res.message, 'warning');
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#mgrFloorTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFloor = btn.dataset.floor;
        document.querySelectorAll('#mgrFloorTabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });

    document.getElementById('tableManageForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const res = AdminService.luuBanAn({
        editMaBan: document.getElementById('editTableCode').value,
        maBan: document.getElementById('tableCodeInput').value,
        khuVuc: document.getElementById('tableAreaInput').value,
        sucChua: document.getElementById('tableCapInput').value,
        trangThaiBan: document.getElementById('tableStatusInput').value
      });

      if (!res.ok) {
        const alertEl = document.getElementById('tableFormAlert');
        alertEl.classList.remove('hidden');
        alertEl.textContent = res.message;
        JollyUtils.showToast(res.message, 'danger');
        return;
      }

      closeModal();
      JollyUtils.showToast(res.message, 'success');
      render();
    });

    render();
  });

  global.ManagerTablesPage = { toggleStore, openModal, closeModal, deleteTable };
})(window);
