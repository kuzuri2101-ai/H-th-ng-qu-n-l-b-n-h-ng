(function (global) {
  let activeCat = 'all';

  function resolveImage(src) {
    return src?.startsWith('assets/') ? global.JollyConfig.resolveUrl(src) : src;
  }

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;

    const avail = db.menu.filter(m => m.tonKho === 'Đủ').length;
    const low = db.menu.filter(m => m.tonKho === 'Sắp hết').length;
    const out = db.menu.filter(m => m.tonKho === 'Hết' || m.trangThaiMon === 'Hết món').length;

    document.getElementById('menuKpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng số món</div>
        <div class="kpi-card__value num">${db.menu.length}</div>
        <div class="kpi-card__meta">Thuộc ${db.categories.length} danh mục thực đơn</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tồn kho Đủ</div>
        <div class="kpi-card__value num text-success">${avail}</div>
        <div class="kpi-card__meta">Đang mở bán bình thường</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tồn kho Sắp hết</div>
        <div class="kpi-card__value num text-warning">${low}</div>
        <div class="kpi-card__meta">Cảnh báo cần chuẩn bị thêm</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đang Hết món</div>
        <div class="kpi-card__value num text-danger">${out}</div>
        <div class="kpi-card__meta">Tự động khóa nút đặt bên Khách</div>
      </div>
    `;

    const cats = [{ id: 'all', name: 'Tất cả' }, ...db.categories];
    document.getElementById('mgrMenuCatChips').innerHTML = cats.map(c => `
      <button type="button" class="chip ${activeCat === c.id ? 'active' : ''}" onclick="ManagerMenuPage.setCat('${c.id}')">${escapeHTML(c.name)}</button>
    `).join('');

    const kw = (document.getElementById('mgrMenuSearch').value || '').toLowerCase().trim();
    const list = db.menu.filter(m =>
      (activeCat === 'all' || m.danhMuc === activeCat) &&
      (!kw || m.tenMon.toLowerCase().includes(kw) || m.maMon.toLowerCase().includes(kw))
    );

    const catNameMap = Object.fromEntries(db.categories.map(c => [c.id, c.name]));

    document.getElementById('mgrMenuTableBody').innerHTML = list.map(m => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <img src="${resolveImage(m.img)}" alt="${escapeHTML(m.tenMon)}" style="width:44px; height:44px; border-radius:10px; object-fit:cover; flex-shrink:0;">
            <div style="min-width:0;">
              <div class="fw-700"><span class="text-muted num" style="font-size:12px;">${escapeHTML(m.maMon)}</span> • ${escapeHTML(m.tenMon)}</div>
              <div class="text-muted line-clamp-2" style="font-size:12px; max-width:260px;">${escapeHTML(m.moTa)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge badge-neutral">${escapeHTML(catNameMap[m.danhMuc] || m.danhMuc)}</span></td>
        <td class="text-right num fw-800 text-brand">${formatVND(m.donGia)}</td>
        <td>
          <select class="form-control" style="padding:5px 8px; width:auto; font-size:12px; font-weight:700;" onchange="ManagerMenuPage.quickStock('${m.maMon}', this.value)">
            <option value="Đủ" ${m.tonKho === 'Đủ' ? 'selected' : ''}>Đủ</option>
            <option value="Sắp hết" ${m.tonKho === 'Sắp hết' ? 'selected' : ''}>Sắp hết</option>
            <option value="Hết" ${m.tonKho === 'Hết' ? 'selected' : ''}>Hết</option>
          </select>
        </td>
        <td>
          <span class="badge ${m.trangThaiMon === 'Còn món' ? 'badge-success' : 'badge-danger'}">${escapeHTML(m.trangThaiMon)}</span>
        </td>
        <td class="text-right">
          <div class="flex gap-1" style="justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" onclick="ManagerMenuPage.openModal('${m.maMon}')">Sửa</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" onclick="ManagerMenuPage.deleteDish('${m.maMon}')">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function setCat(catId) {
    activeCat = catId;
    render();
  }

  function quickStock(maMon, tonKho) {
    const res = AdminService.doiTonKhoNhanh(maMon, tonKho);
    JollyUtils.showToast(res.message, res.ok ? 'success' : 'danger');
    render();
  }

  function openModal(maMon = '') {
    const db = JollyStore.getStore();
    document.getElementById('dishFormAlert').classList.add('hidden');
    document.getElementById('dishCatInput').innerHTML = db.categories
      .map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    if (maMon) {
      const m = db.menu.find(x => x.maMon === maMon);
      if (!m) return;
      document.getElementById('dishModalTitle').textContent = `Chỉnh sửa món ${m.maMon}`;
      document.getElementById('editDishCode').value = m.maMon;
      document.getElementById('dishCodeInput').value = m.maMon;
      document.getElementById('dishCodeInput').disabled = true;
      document.getElementById('dishNameInput').value = m.tenMon;
      document.getElementById('dishDescInput').value = m.moTa || '';
      document.getElementById('dishCatInput').value = m.danhMuc;
      document.getElementById('dishPriceInput').value = m.donGia;
      document.getElementById('dishStockInput').value = m.tonKho;
      document.getElementById('dishFeaturedInput').checked = Boolean(m.noiBat);
    } else {
      document.getElementById('dishModalTitle').textContent = 'Thêm món ăn mới';
      document.getElementById('editDishCode').value = '';
      document.getElementById('dishCodeInput').disabled = false;
      document.getElementById('dishCodeInput').value = `M${String(db.menu.length + 1).padStart(2, '0')}`;
      document.getElementById('dishNameInput').value = '';
      document.getElementById('dishDescInput').value = '';
      document.getElementById('dishPriceInput').value = 55000;
      document.getElementById('dishStockInput').value = 'Đủ';
      document.getElementById('dishFeaturedInput').checked = false;
    }

    document.getElementById('dishManageModal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('dishManageModal').classList.remove('open');
  }

  function deleteDish(maMon) {
    const res = AdminService.xoaMonAn(maMon);
    JollyUtils.showToast(res.message, res.ok ? 'warning' : 'danger');
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderWorkspaceShell({
      activeKey: 'manager-menu',
      pageTitle: 'Quản lý thực đơn món',
      pageSubtitle: 'Phân hệ Quản lý nhà hàng • (Cập nhật menu món)'
    });

    document.getElementById('mgrMenuSearch')?.addEventListener('input', render);

    document.getElementById('dishManageForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const res = AdminService.luuMonAn({
        editMaMon: document.getElementById('editDishCode').value,
        maMon: document.getElementById('dishCodeInput').value,
        tenMon: document.getElementById('dishNameInput').value,
        moTa: document.getElementById('dishDescInput').value,
        danhMuc: document.getElementById('dishCatInput').value,
        donGia: document.getElementById('dishPriceInput').value,
        tonKho: document.getElementById('dishStockInput').value,
        noiBat: document.getElementById('dishFeaturedInput').checked
      });

      if (!res.ok) {
        const alertEl = document.getElementById('dishFormAlert');
        alertEl.classList.remove('hidden');
        alertEl.textContent = res.message;
        return;
      }

      closeModal();
      JollyUtils.showToast(res.message, 'success');
      render();
    });

    render();
  });

  global.ManagerMenuPage = { setCat, quickStock, openModal, closeModal, deleteDish };
})(window);
