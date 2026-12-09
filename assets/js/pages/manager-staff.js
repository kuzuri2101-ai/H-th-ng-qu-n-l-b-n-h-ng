(function (global) {
  let roleFilter = 'all';

  function render() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND } = JollyUtils;
    const { ROLES } = JollyConfig;

    const allStaff = db.users.filter(u => u.vaiTro !== 'KhachHang');
    const activeCount = allStaff.filter(u => u.trangThai === 'Hoạt động').length;
    const lockedCount = allStaff.filter(u => u.trangThai === 'Đã khóa').length;
    const totalPayroll = allStaff.reduce((s, u) => s + (Number(u.luong) || 0), 0);

    document.getElementById('staffHrKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng nhân sự</div>
        <div class="kpi-card__value num">${allStaff.length}</div>
        <div class="kpi-card__meta">Phục vụ, Thu ngân &amp; Quản lý</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đang hoạt động</div>
        <div class="kpi-card__value num text-success">${activeCount}</div>
        <div class="kpi-card__meta">Có quyền đăng nhập vào POS</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tài khoản bị khóa</div>
        <div class="kpi-card__value num text-danger">${lockedCount}</div>
        <div class="kpi-card__meta">Bị chặn đăng nhập ở UC02</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng quỹ lương tháng</div>
        <div class="kpi-card__value num text-brand">${formatVND(totalPayroll)}</div>
        <div class="kpi-card__meta">Theo thuộc tính <code>luong</code> lớp NhanVien</div>
      </div>
    `;

    const list = allStaff.filter(u => roleFilter === 'all' || u.vaiTro === roleFilter);
    document.getElementById('hrTableBody').innerHTML = list.map(u => {
      const roleMeta = ROLES[u.vaiTro] || { label: u.vaiTro, badgeClass: 'badge-neutral' };
      return `
        <tr>
          <td>
            <div class="fw-800">${escapeHTML(u.hoTen)}</div>
            <div class="text-muted num" style="font-size:11.5px; font-weight:700;">${escapeHTML(u.maNhanVien || u.maNguoiDung)}</div>
          </td>
          <td>
            <div class="fw-600">${escapeHTML(u.tenDangNhap)}</div>
            <div class="text-muted num" style="font-size:12px;">${escapeHTML(u.soDienThoai)}</div>
          </td>
          <td><span class="badge ${roleMeta.badgeClass}">${escapeHTML(roleMeta.shortLabel)}</span></td>
          <td style="font-size:12.5px;">${escapeHTML(u.caLamViec)}</td>
          <td class="text-right num fw-700">${formatVND(u.luong)}</td>
          <td>
            <span class="badge ${u.trangThai === 'Hoạt động' ? 'badge-success' : 'badge-danger'}">${escapeHTML(u.trangThai)}</span>
          </td>
          <td class="text-right">
            <div class="flex gap-1" style="justify-content:flex-end;">
              <button type="button" class="btn btn-outline btn-sm" onclick="ManagerStaffPage.openModal('${u.maNguoiDung}')">Sửa</button>
              <button type="button" class="btn ${u.trangThai === 'Hoạt động' ? 'btn-danger-ghost' : 'btn-soft-brand'} btn-sm" onclick="ManagerStaffPage.toggleLock('${u.maNguoiDung}')">
                ${u.trangThai === 'Hoạt động' ? 'Khóa' : 'Mở'}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openModal(maNguoiDung = '') {
    const db = JollyStore.getStore();
    document.getElementById('staffFormAlert').classList.add('hidden');

    if (maNguoiDung) {
      const u = db.users.find(x => x.maNguoiDung === maNguoiDung);
      if (!u) return;
      document.getElementById('staffModalTitle').textContent = `Cập nhật hồ sơ ${u.maNhanVien}`;
      document.getElementById('editStaffUserId').value = u.maNguoiDung;
      document.getElementById('staffCodeInput').value = u.maNhanVien || '';
      document.getElementById('staffNameInput').value = u.hoTen;
      document.getElementById('staffUserInput').value = u.tenDangNhap;
      document.getElementById('staffPhoneInput').value = u.soDienThoai;
      document.getElementById('staffRoleInput').value = u.vaiTro;
      document.getElementById('staffShiftInput').value = u.caLamViec;
      document.getElementById('staffSalaryInput').value = u.luong || 7800000;
    } else {
      const nextNum = db.users.filter(u => u.maNhanVien).length + 1;
      document.getElementById('staffModalTitle').textContent = 'Thêm nhân viên mới';
      document.getElementById('editStaffUserId').value = '';
      document.getElementById('staffCodeInput').value = `NV${String(nextNum).padStart(2, '0')}`;
      document.getElementById('staffNameInput').value = '';
      document.getElementById('staffUserInput').value = '';
      document.getElementById('staffPhoneInput').value = '';
      document.getElementById('staffRoleInput').value = 'NhanVienPhucVu';
      document.getElementById('staffShiftInput').value = 'Ca Sáng (08:00 - 14:00)';
      document.getElementById('staffSalaryInput').value = 7800000;
    }

    document.getElementById('staffModal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('staffModal').classList.remove('open');
  }

  function toggleLock(maNguoiDung) {
    const res = AdminService.toggleKhoaNhanVien(maNguoiDung);
    JollyUtils.showToast(res.message, res.ok ? 'warning' : 'danger');
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderWorkspaceShell({
      activeKey: 'manager-staff',
      pageTitle: 'Quản lý thông tin nhân viên',
      pageSubtitle: 'Phân hệ Quản lý nhà hàng • UC11 (Lớp NhanVien)'
    });

    document.querySelectorAll('#hrRoleChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        roleFilter = btn.dataset.role;
        document.querySelectorAll('#hrRoleChips .chip').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });

    document.getElementById('staffManageForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const res = AdminService.luuNhanVien({
        editId: document.getElementById('editStaffUserId').value,
        maNhanVien: document.getElementById('staffCodeInput').value,
        hoTen: document.getElementById('staffNameInput').value,
        tenDangNhap: document.getElementById('staffUserInput').value,
        soDienThoai: document.getElementById('staffPhoneInput').value,
        vaiTro: document.getElementById('staffRoleInput').value,
        caLamViec: document.getElementById('staffShiftInput').value,
        luong: document.getElementById('staffSalaryInput').value
      });

      if (!res.ok) {
        const alertEl = document.getElementById('staffFormAlert');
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

  global.ManagerStaffPage = { openModal, closeModal, toggleLock };
})(window);
