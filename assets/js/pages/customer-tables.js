(function (global) {
  const FLOOR_ONE = 'T\u1ea7ng 1';
  const FREE = 'Tr\u1ed1ng';
  const BUSY = '\u0110ang ph\u1ee5c v\u1ee5';
  const INACTIVE = 'Ng\u1eebng s\u1eed d\u1ee5ng';
  let activeFloor = FLOOR_ONE;
  let activeStatus = 'all';
  let focusedTableId = '';

  function renderFloorTabs(tables) {
    const areas = [...new Set([FLOOR_ONE, 'T\u1ea7ng 2', ...tables.map(table => table.khuVuc).filter(Boolean)])];
    if (!areas.includes(activeFloor)) activeFloor = FLOOR_ONE;
    document.getElementById('floorTabs').innerHTML = areas.map(area =>
      `<button type="button" class="tab-btn ${area === activeFloor ? 'active' : ''}" data-floor="${JollyUtils.escapeHTML(area)}">${JollyUtils.escapeHTML(area)}</button>`
    ).join('');
  }

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML } = JollyUtils;
    const isCustomer = db.currentUser?.vaiTro === 'KhachHang';
    const closedBanner = document.getElementById('uc03ClosedBanner');
    const toggleBtn = document.getElementById('managerToggleStoreBtn');
    const takeawayBtn = document.querySelector('[onclick="CustomerTablesPage.chooseTakeaway()"]');
    toggleBtn.classList.add('hidden');
    takeawayBtn?.classList.toggle('hidden', !isCustomer);

    if (!db.restaurant.isOpen) {
      closedBanner.classList.remove('hidden');
      closedBanner.innerHTML = '<div><strong>Nh\u00e0 h\u00e0ng hi\u1ec7n ch\u01b0a m\u1edf c\u1eeda.</strong> S\u01a1 \u0111\u1ed3 b\u00e0n ch\u1ec9 \u0111\u1ec3 tham kh\u1ea3o, ch\u01b0a ti\u1ebfp nh\u1eadn ch\u1ecdn b\u00e0n m\u1edbi.</div>';
    } else {
      closedBanner.classList.add('hidden');
    }

    const free = db.tables.filter(t => t.trangThaiBan === FREE).length;
    const busy = db.tables.filter(t => t.trangThaiBan === BUSY).length;
    const disabled = db.tables.filter(t => t.trangThaiBan === INACTIVE).length;
    document.getElementById('tablesKpiGrid').innerHTML = `
      <div class="kpi-card"><div class="kpi-card__label">T\u1ed5ng s\u1ed1 b\u00e0n</div><div class="kpi-card__value num">${db.tables.length}</div><div class="kpi-card__meta">46 v\u1ecb tr\u00ed tr\u00ean 2 t\u1ea7ng</div></div>
      <div class="kpi-card"><div class="kpi-card__label">B\u00e0n tr\u1ed1ng</div><div class="kpi-card__value num text-success">${free}</div><div class="kpi-card__meta">S\u1eb5n s\u00e0ng ph\u1ee5c v\u1ee5</div></div>
      <div class="kpi-card"><div class="kpi-card__label">\u0110ang ph\u1ee5c v\u1ee5</div><div class="kpi-card__value num text-brand">${busy}</div><div class="kpi-card__meta">C\u00f3 kh\u00e1ch \u0111ang d\u00f9ng b\u1eefa</div></div>
      <div class="kpi-card"><div class="kpi-card__label">Ng\u1eebng s\u1eed d\u1ee5ng</div><div class="kpi-card__value num text-muted">${disabled}</div><div class="kpi-card__meta">T\u1ea1m kh\u00f3a ho\u1eb7c b\u1ea3o tr\u00ec</div></div>`;

    const selBar = document.getElementById('selectedTableActionBar');
    const selTable = db.tables.find(t => t.maBan === db.orderContext.maBan && t.trangThaiBan === FREE);
    if (isCustomer && selTable && db.restaurant.isOpen) {
      selBar.classList.remove('hidden');
      selBar.innerHTML = `<div>B\u1ea1n \u0111ang ch\u1ecdn <strong>${escapeHTML(selTable.tenBan)} (${escapeHTML(selTable.khuVuc)} \u00b7 ${selTable.sucChua} gh\u1ebf)</strong>.</div><a href="menu.html" class="btn btn-primary btn-sm">Ti\u1ebfp t\u1ee5c ch\u1ecdn m\u00f3n \u2192</a>`;
    } else {
      selBar.classList.add('hidden');
    }

    renderFloorTabs(db.tables);
    const floorTables = db.tables.filter(t => t.khuVuc === activeFloor);
    const selectedTable = floorTables.find(t => t.maBan === (focusedTableId || db.orderContext.maBan));
    FloorPlan.render(document.getElementById('customerFloorGrid'), floorTables, activeFloor, {
      selectedId: selectedTable?.maBan,
      filterStatus: activeStatus,
      onSelect: selectTable
    });

    const details = document.getElementById('customerTableDetails');
    if (!selectedTable) {
      details.innerHTML = '<h3>Th\u00f4ng tin ch\u1ed7 ng\u1ed3i</h3><p>Ch\u1ecdn m\u1ed9t b\u00e0n tr\u00ean m\u1eb7t b\u1eb1ng \u0111\u1ec3 xem tr\u1ea1ng th\u00e1i v\u00e0 s\u1ee9c ch\u1ee9a. M\u00e0u xanh l\u00e0 b\u00e0n tr\u1ed1ng, \u0111\u1ecf l\u00e0 \u0111ang ph\u1ee5c v\u1ee5, x\u00e1m l\u00e0 t\u1ea1m ng\u01b0ng.</p>';
      return;
    }
    const canChoose = isCustomer && db.restaurant.isOpen && selectedTable.trangThaiBan === FREE;
    details.innerHTML = `
      <h3>Th\u00f4ng tin b\u00e0n</h3><div class="table-map-details__code">${escapeHTML(selectedTable.maBan)}</div>
      <div class="table-map-details__row"><span>Khu v\u1ef1c</span><strong>${escapeHTML(selectedTable.khuVuc)}</strong></div>
      <div class="table-map-details__row"><span>S\u1ee9c ch\u1ee9a</span><strong>${selectedTable.sucChua} gh\u1ebf</strong></div>
      <div class="table-map-details__row"><span>Tr\u1ea1ng th\u00e1i</span><strong>${escapeHTML(selectedTable.trangThaiBan)}</strong></div>
      ${canChoose ? `<button type="button" class="btn btn-primary" onclick="CustomerTablesPage.selectTable('${selectedTable.maBan}')">${db.orderContext.maBan === selectedTable.maBan ? '\u0110\u00e3 ch\u1ecdn b\u00e0n n\u00e0y' : 'Ch\u1ecdn b\u00e0n n\u00e0y'}</button>` : `<p style="margin-top:14px;">${isCustomer ? 'B\u00e0n n\u00e0y hi\u1ec7n ch\u01b0a th\u1ec3 ch\u1ecdn.' : '\u0110\u0103ng nh\u1eadp b\u1eb1ng t\u00e0i kho\u1ea3n kh\u00e1ch h\u00e0ng \u0111\u1ec3 ch\u1ecdn b\u00e0n.'}</p>`}`;
  }

  function selectTable(maBan) {
    focusedTableId = maBan;
    const db = JollyStore.getStore();
    if (db.currentUser?.vaiTro !== 'KhachHang') { render(); return; }
    if (!db.restaurant.isOpen) {
      JollyUtils.showToast('Nh\u00e0 h\u00e0ng \u0111ang \u1edf tr\u1ea1ng th\u00e1i ch\u01b0a m\u1edf c\u1eeda.', 'warning');
      render(); return;
    }
    const table = db.tables.find(t => t.maBan === maBan);
    if (!table) return;
    if (table.trangThaiBan !== FREE) {
      JollyUtils.showToast(`B\u00e0n ${maBan} hi\u1ec7n kh\u00f4ng tr\u1ed1ng. Vui l\u00f2ng ch\u1ecdn b\u00e0n kh\u00e1c ho\u1eb7c \u0111\u1eb7t mang v\u1ec1.`, 'warning');
      render(); return;
    }
    OrderService.setOrderContext({ hinhThuc: 'T\u1ea1i qu\u00e1n', maBan: table.maBan });
    JollyUtils.showToast(`\u0110\u00e3 ch\u1ecdn b\u00e0n ${table.maBan} (${table.khuVuc})!`, 'success');
    render();
  }

  function chooseTakeaway() {
    OrderService.setOrderContext({ hinhThuc: 'Mang v\u1ec1', maBan: '' });
    window.location.href = 'menu.html';
  }

  function toggleStoreState() {
    const res = AdminService.toggleTrangThaiQuan();
    JollyUtils.showToast(res.message, res.isOpen ? 'success' : 'warning');
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JollyStore.getStore().currentUser;
    if (['NhanVienPhucVu', 'NhanVienThuNgan'].includes(currentUser?.vaiTro)) {
      const appHeader = document.getElementById('appHeader');
      const pageContent = document.querySelector('main');
      const workspace = document.createElement('div');
      workspace.className = 'workspace-shell';
      workspace.innerHTML = '<aside id="workspaceSidebar" class="workspace-sidebar"></aside><div class="workspace-main"><header id="workspaceTopbar" class="workspace-topbar"></header><div class="workspace-content" id="staffTablesContent"></div></div>';
      appHeader?.replaceWith(workspace);
      document.getElementById('staffTablesContent')?.appendChild(pageContent);
      JollyShell.renderWorkspaceShell({
        activeKey: currentUser.vaiTro === 'NhanVienThuNgan' ? 'cashier-tables' : 'staff-tables',
        pageTitle: 'Xem bàn',
        pageSubtitle: 'Sơ đồ 46 bàn ăn theo tầng và trạng thái'
      });
    } else {
      JollyShell.renderPublicHeader('tables');
    }
    window.addEventListener('storage', event => {
      if (event.key === JollyStore.STORAGE_KEY) render();
    });
    document.getElementById('floorTabs')?.addEventListener('click', event => {
      const btn = event.target.closest('.tab-btn');
      if (!btn) return;
      activeFloor = btn.dataset.floor; focusedTableId = '';
      render();
    });
    document.querySelectorAll('#statusFilterChips .chip').forEach(btn => btn.addEventListener('click', () => {
      activeStatus = btn.dataset.status;
      document.querySelectorAll('#statusFilterChips .chip').forEach(chip => chip.classList.toggle('active', chip === btn));
      render();
    }));
    render();
  });

  global.CustomerTablesPage = { selectTable, chooseTakeaway, toggleStoreState };
})(window);
