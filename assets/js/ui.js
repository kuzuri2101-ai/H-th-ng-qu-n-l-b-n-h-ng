// Shared Jollibee-styled Header & Navigation for individual UC pages (Mobile + Desktop)
const UC_PAGES = [
  { code: 'UC01', title: 'Đăng ký', file: 'uc01.html', actor: 'Khách hàng' },
  { code: 'UC02', title: 'Đăng nhập', file: 'uc02.html', actor: 'Khách hàng, Nhân viên' },
  { code: 'UC02.1', title: 'Xử lý đăng nhập lỗi', file: 'uc02-1.html', actor: 'Khách hàng, Nhân viên' },
  { code: 'UC03', title: 'Xem tình trạng bàn', file: 'uc03.html', actor: 'Khách hàng, Nhân viên' },
  { code: 'UC04', title: 'Xem menu món', file: 'uc04.html', actor: 'Khách hàng, Nhân viên' },
  { code: 'UC05', title: 'Gọi món', file: 'uc05.html', actor: 'Khách hàng' },
  { code: 'UC05.1', title: 'Ghi chú / chỉnh sửa món', file: 'uc05-1.html', actor: 'Khách hàng' },
  { code: 'UC06', title: 'Ghi nhận & điều phối món/bàn', file: 'uc06.html', actor: 'Nhân viên phục vụ' },
  { code: 'UC06.1', title: 'Gán bàn / số chuông', file: 'uc06-1.html', actor: 'Nhân viên phục vụ' },
  { code: 'UC07', title: 'Xác nhận gọi món', file: 'uc07.html', actor: 'Nhân viên phục vụ' },
  { code: 'UC08', title: 'Cập nhật thanh toán', file: 'uc08.html', actor: 'Nhân viên thu ngân' },
  { code: 'UC08.1', title: 'Kiểm tra hóa đơn', file: 'uc08-1.html', actor: 'Nhân viên thu ngân' },
  { code: 'UC08.2', title: 'Cập nhật thanh toán bổ sung', file: 'uc08-2.html', actor: 'Nhân viên thu ngân' },
  { code: 'UC09', title: 'Cập nhật menu món', file: 'uc09.html', actor: 'Quản lý' },
  { code: 'UC10', title: 'Cập nhật sơ đồ bàn', file: 'uc10.html', actor: 'Quản lý' },
  { code: 'UC11', title: 'Quản lý thông tin nhân viên', file: 'uc11.html', actor: 'Quản lý' },
  { code: 'UC12', title: 'Xem báo cáo doanh thu', file: 'uc12.html', actor: 'Quản lý' }
];

function initUcShell(ucCode) {
  const uc = UC_PAGES.find(x => x.code === ucCode) || { code: ucCode, title: '', actor: '' };
  const db = getStore();
  const userName = db.currentUser ? db.currentUser.hoTen : 'Khách vãng lai';

  const topBar = document.getElementById('ucShell');
  if (!topBar) return;

  topBar.innerHTML = `
    <div class="role-bar">
      <div class="role-bar__left">
        <span class="role-bar__badge">${uc.code}</span>
        <span>Tác nhân: <strong>${uc.actor}</strong> • Tài khoản: <strong>${userName}</strong></span>
      </div>
      <div class="role-bar__links">
        <a href="index.html" class="role-link">← Danh sách tất cả UC</a>
        <select class="form-control" style="width:auto; padding:3px 8px; font-size:12px; background:#2A2A2A; color:#fff; border-color:#444;" onchange="if(this.value) location.href=this.value">
          ${UC_PAGES.map(p => `<option value="${p.file}" ${p.code === ucCode ? 'selected' : ''}>${p.code}: ${p.title}</option>`).join('')}
        </select>
      </div>
    </div>

    <header class="desktop-header">
      <div class="container desktop-header__inner">
        <a href="index.html" class="brand">
          <div class="brand__logo"><img src="${FOOD_ART.mascot}" width="30" height="30" alt="Logo"></div>
          <span>JollyPOS • ${uc.code}: ${uc.title}</span>
        </a>
        <div class="desktop-header__actions">
          <a href="index.html" class="btn btn-yellow btn-sm">Trang chủ UC</a>
        </div>
      </div>
    </header>

    <header class="mobile-header" style="padding-bottom: 18px;">
      <div class="mobile-header__top">
        <div class="mobile-user">
          <div class="mobile-user__avatar"><img src="${FOOD_ART.mascot}" width="28" height="28" alt="Mascot"></div>
          <div>
            <div class="mobile-user__name">${uc.code}: ${uc.title}</div>
            <div class="mobile-user__sub">Tác nhân: ${uc.actor}</div>
          </div>
        </div>
        <a href="index.html" class="btn btn-yellow btn-sm">Tất cả UC</a>
      </div>
    </header>
  `;
}

function ucHeadTags(title) {
  return title;
}
