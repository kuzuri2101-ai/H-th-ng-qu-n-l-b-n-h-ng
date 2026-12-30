(function (global) {
  const FLOOR_ONE = 'T\u1ea7ng 1';
  const FREE = 'Tr\u1ed1ng';
  const BUSY = '\u0110ang ph\u1ee5c v\u1ee5';
  const INACTIVE = 'Ng\u1eebng s\u1eed d\u1ee5ng';
  let activeFloor = FLOOR_ONE;
  let focusedTableId = '';

  function renderFloorTabs(tables) {
    const areas = [...new Set([FLOOR_ONE, 'T\u1ea7ng 2', ...tables.map(table => table.khuVuc).filter(Boolean)])];
    const tabs = document.getElementById('mgrFloorTabs');
    if (!areas.includes(activeFloor)) activeFloor = FLOOR_ONE;
    tabs.innerHTML = areas.map(area => `<button type="button" class="tab-btn ${area === activeFloor ? 'active' : ''}" data-floor="${JollyUtils.escapeHTML(area)}">${JollyUtils.escapeHTML(area)}</button>`).join('');
  }

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML } = JollyUtils;
    JollyShell.renderWorkspaceShell({ activeKey: 'manager-tables', pageTitle: 'C\u1eadp nh\u1eadt s\u01a1 \u0111\u1ed3 46 b\u00e0n', pageSubtitle: 'Ph\u00e2n h\u1ec7 Qu\u1ea3n l\u00fd nh\u00e0 h\u00e0ng \u00b7 Tr\u1ea1ng th\u00e1i m\u1edf c\u1eeda' });
    document.getElementById('storeStatusCard').innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-3"><div>
        <div class="flex items-center gap-2 mb-1"><span class="badge badge-dot ${db.restaurant.isOpen ? 'badge-success' : 'badge-warning'}">${db.restaurant.isOpen ? '\u0110ANG M\u1ede C\u1eecA PH\u1ee4C V\u1ee4' : 'CH\u01afA M\u1ede C\u1eecA'}</span>
        <span class="text-muted" style="font-size:12px;">Gi\u1edd ho\u1ea1t \u0111\u1ed9ng: ${escapeHTML(db.restaurant.gioMoCua)}</span></div>
        <div class="fw-700" style="font-size:14.5px;">C\u1eadp nh\u1eadt tr\u1ea1ng th\u00e1i nh\u00e0 h\u00e0ng v\u00e0 b\u1ed1 tr\u00ed b\u00e0n theo t\u1eebng t\u1ea7ng.</div>
      </div><button type="button" class="btn ${db.restaurant.isOpen ? 'btn-outline' : 'btn-primary'}" onclick="ManagerTablesPage.toggleStore()">${db.restaurant.isOpen ? 'Chuy\u1ec3n sang ch\u01b0a m\u1edf c\u1eeda' : 'M\u1edf c\u1eeda nh\u00e0 h\u00e0ng'}</button></div>`;

    const free = db.tables.filter(t => t.trangThaiBan === FREE).length;
    const busy = db.tables.filter(t => t.trangThaiBan === BUSY).length;
    const disabled = db.tables.filter(t => t.trangThaiBan === INACTIVE).length;
    document.getElementById('mgrTablesKpi').innerHTML = `
      <div class="kpi-card"><div class="kpi-card__label">T\u1ed5ng b\u00e0n</div><div class="kpi-card__value num">${db.tables.length}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">B\u00e0n tr\u1ed1ng</div><div class="kpi-card__value num text-success">${free}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">\u0110ang c\u00f3 kh\u00e1ch</div><div class="kpi-card__value num text-brand">${busy}</div></div>
      <div class="kpi-card"><div class="kpi-card__label">T\u1ea1m kh\u00f3a / Ng\u1eebng d\u00f9ng</div><div class="kpi-card__value num text-muted">${disabled}</div></div>`;

    renderFloorTabs(db.tables);
    const floorTables = db.tables.filter(t => t.khuVuc === activeFloor);
    const selected = floorTables.find(t => t.maBan === focusedTableId);
    FloorPlan.render(document.getElementById('mgrTablesGrid'), floorTables, activeFloor, {
      selectedId: selected?.maBan,
      editable: true,
      onMove: (maBan, viTri) => {
        AdminService.capNhatViTriBan(maBan, viTri);
        render();
      },
      onSelect: maBan => { focusedTableId = maBan; render(); }
    });
    const details = document.getElementById('managerTableDetails');
    if (!selected) {
      details.innerHTML = '<h3>Chi ti\u1ebft s\u01a1 \u0111\u1ed3</h3><p>Ch\u1ecdn m\u1ed9t b\u00e0n tr\u00ean m\u1eb7t b\u1eb1ng \u0111\u1ec3 xem s\u1ee9c ch\u1ee9a, tr\u1ea1ng th\u00e1i v\u00e0 m\u1edf ph\u1ea7n ch\u1ec9nh s\u1eeda.</p>';
    } else {
      details.innerHTML = `<h3>Th\u00f4ng tin b\u00e0n</h3><div class="table-map-details__code">${escapeHTML(selected.maBan)}</div>
        <div class="table-map-details__row"><span>Khu v\u1ef1c</span><strong>${escapeHTML(selected.khuVuc)}</strong></div>
        <div class="table-map-details__row"><span>S\u1ee9c ch\u1ee9a</span><strong>${selected.sucChua} gh\u1ebf</strong></div>
        <div class="table-map-details__row"><span>Tr\u1ea1ng th\u00e1i</span><strong>${escapeHTML(selected.trangThaiBan)}</strong></div>
        <button type="button" class="btn btn-outline" onclick="ManagerTablesPage.openModal('${selected.maBan}')">Ch\u1ec9nh s\u1eeda b\u00e0n</button>`;
    }
  }

  function toggleStore() {
    const result = AdminService.toggleTrangThaiQuan();
    JollyUtils.showToast(result.message, result.isOpen ? 'success' : 'warning'); render();
  }

  function openModal(maBan = '') {
    const db = JollyStore.getStore();
    const alertEl = document.getElementById('tableFormAlert');
    alertEl.classList.add('hidden');
    if (maBan) {
      const table = db.tables.find(item => item.maBan === maBan);
      if (!table) return;
      document.getElementById('tableModalTitle').textContent = `C\u1eadp nh\u1eadt ${table.tenBan} (${table.maBan})`;
      document.getElementById('editTableCode').value = table.maBan;
      document.getElementById('tableCodeInput').value = table.maBan;
      document.getElementById('tableAreaInput').value = table.khuVuc;
      document.getElementById('tableCapInput').value = table.sucChua;
      document.getElementById('tableStatusInput').value = table.trangThaiBan === INACTIVE ? INACTIVE : FREE;
      document.getElementById('deleteTableBtn').classList.remove('hidden');
      if (table.trangThaiBan === BUSY) {
        alertEl.classList.remove('hidden');
        alertEl.textContent = `B\u00e0n ${table.maBan} \u0111ang c\u00f3 kh\u00e1ch. Kh\u00f4ng th\u1ec3 kh\u00f3a ho\u1eb7c x\u00f3a \u0111\u1ebfn khi b\u00e0n tr\u1ed1ng.`;
      }
    } else {
      document.getElementById('tableModalTitle').textContent = 'Th\u00eam b\u00e0n \u0103n m\u1edbi';
      document.getElementById('editTableCode').value = '';
      let nextCode = 1;
      while (db.tables.some(table => table.maBan === `B${String(nextCode).padStart(2, '0')}`)) nextCode++;
      document.getElementById('tableCodeInput').value = `B${String(nextCode).padStart(2, '0')}`;
      document.getElementById('tableAreaInput').value = activeFloor;
      document.getElementById('tableCapInput').value = 4;
      document.getElementById('tableStatusInput').value = FREE;
      document.getElementById('deleteTableBtn').classList.add('hidden');
    }
    document.getElementById('tableManageModal').classList.add('open');
  }

  function closeModal() { document.getElementById('tableManageModal').classList.remove('open'); }

  function deleteTable() {
    const code = document.getElementById('editTableCode').value;
    if (!code) return;
    const result = AdminService.xoaBanAn(code);
    if (!result.ok) {
      const alertEl = document.getElementById('tableFormAlert');
      alertEl.classList.remove('hidden'); alertEl.textContent = result.message;
      JollyUtils.showToast(result.message, 'danger'); return;
    }
    focusedTableId = ''; closeModal(); JollyUtils.showToast(result.message, 'warning'); render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('storage', event => {
      if (event.key === JollyStore.STORAGE_KEY) render();
    });
    document.getElementById('mgrFloorTabs')?.addEventListener('click', event => {
      const btn = event.target.closest('.tab-btn');
      if (!btn) return;
      activeFloor = btn.dataset.floor; focusedTableId = '';
      render();
    });
    document.getElementById('tableManageForm')?.addEventListener('submit', event => {
      event.preventDefault();
      const editCode = document.getElementById('editTableCode').value;
      const existingTable = JollyStore.getStore().tables.find(table => table.maBan === editCode);
      const result = AdminService.luuBanAn({
        editMaBan: editCode,
        maBan: document.getElementById('tableCodeInput').value,
        khuVuc: document.getElementById('tableAreaInput').value,
        sucChua: document.getElementById('tableCapInput').value,
        trangThaiBan: document.getElementById('tableStatusInput').value,
        viTri: existingTable ? FloorPlan.getPosition(editCode, existingTable.khuVuc, existingTable) : undefined
      });
      if (!result.ok) {
        const alertEl = document.getElementById('tableFormAlert');
        alertEl.classList.remove('hidden'); alertEl.textContent = result.message;
        JollyUtils.showToast(result.message, 'danger'); return;
      }
      focusedTableId = document.getElementById('tableCodeInput').value;
      closeModal(); JollyUtils.showToast(result.message, 'success'); render();
    });
    render();
  });

  global.ManagerTablesPage = { toggleStore, openModal, closeModal, deleteTable };
})(window);
