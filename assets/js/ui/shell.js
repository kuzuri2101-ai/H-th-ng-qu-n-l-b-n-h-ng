(function (global) {
  function getInitials(name) {
    const parts = (name || 'K').trim().split(/\s+/);
    return (parts[parts.length - 1][0] || 'K').toUpperCase();
  }

  function ensureGuideDrawer() {
    if (document.getElementById('ucGuideBackdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'ucGuideBackdrop';
    backdrop.className = 'drawer-backdrop no-print';
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeGuideDrawer();
    });

    const panel = document.createElement('aside');
    panel.className = 'drawer-panel';
    panel.id = 'ucGuidePanel';
    backdrop.appendChild(panel);
    document.body.appendChild(backdrop);
  }

  function renderGuideDrawerContent() {
    const panel = document.getElementById('ucGuidePanel');
    if (!panel) return;
    const { ROLES, USE_CASES, resolveUrl } = global.JollyConfig;
    const { escapeHTML } = global.JollyUtils;
    const db = global.JollyStore.getStore();

    const groups = [
      { key: 'auth', title: 'Xác thực –' },
      { key: 'customer', title: 'Khách hàng –' },
      { key: 'staff', title: 'Nhân viên phục vụ –' },
      { key: 'cashier', title: 'Nhân viên thu ngân –' },
      { key: 'manager', title: 'Quản lý nhà hàng –' }
    ];

    const groupForRole = {
      KhachHang: 'customer',
      NhanVienPhucVu: 'staff',
      NhanVienThuNgan: 'cashier',
      QuanLy: 'manager'
    };
    const visibleGroups = db.currentUser
      ? groups.filter(group => group.key === groupForRole[db.currentUser.vaiTro])
      : groups;

    panel.innerHTML = `
      <div class="drawer-header">
        <div>
          <div class="fw-800" style="font-size:16px;">Điều hướng Demo & Bản đồ UC</div>
          <div class="text-muted" style="font-size:12px;">Nhóm 2 • KHMT K24A • 12 nhóm Use Case</div>
        </div>
        <button class="modal-close" type="button" onclick="JollyShell.closeGuideDrawer()" aria-label="Đóng">&times;</button>
      </div>
      <div class="drawer-body">
        <div class="mb-5">
          <div class="form-label">Chuyển nhanh tài khoản vai trò</div>
          <div class="demo-accounts-grid">
            ${Object.values(ROLES).filter(r => !db.currentUser || r.code === db.currentUser.vaiTro).map(r => {
              const active = db.currentUser?.vaiTro === r.code;
              return `
                <button type="button" class="demo-acct-btn" style="${active ? 'border-color:var(--brand-primary); background:var(--brand-primary-soft);' : ''}"
                  onclick="JollyShell.switchRoleAndGo('${r.code}')">
                  <div class="fw-800" style="font-size:13px;">${escapeHTML(r.shortLabel)}</div>
                  <div class="text-muted" style="font-size:11px;">${active ? 'Đang hoạt động' : 'Chuyển & mở phân hệ'}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${visibleGroups.map(g => `
          <div class="mb-4">
            <div class="form-label">${escapeHTML(g.title)}</div>
            <div class="flex-col gap-2">
              ${USE_CASES.filter(u => u.roleGroup === g.key).map(u => `
                <a href="${resolveUrl(u.path)}" class="uc-map-item" style="padding:10px 12px;">
                  <div class="flex items-center justify-between gap-2">
                    <span class="badge badge-brand">${escapeHTML(u.code)}</span>
                    <span class="text-muted" style="font-size:11px;">${escapeHTML(u.actor)}</span>
                  </div>
                  <div class="fw-700" style="font-size:13px;">${escapeHTML(u.title)}</div>
                  <div class="text-secondary" style="font-size:11px;">${escapeHTML(u.relation)}</div>
                </a>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="drawer-footer flex items-center justify-between gap-2">
        <a href="${resolveUrl('index.html')}" class="btn btn-outline btn-sm">Về trang chủ</a>
        <button type="button" class="btn btn-soft-brand btn-sm" onclick="JollyShell.resetDemoData()">Khôi phục dữ liệu mẫu</button>
      </div>
    `;
  }

  function openGuideDrawer() {
    ensureGuideDrawer();
    renderGuideDrawerContent();
    document.getElementById('ucGuideBackdrop').classList.add('open');
  }

  function closeGuideDrawer() {
    document.getElementById('ucGuideBackdrop')?.classList.remove('open');
  }

  function switchRoleAndGo(roleCode) {
    const roleMeta = global.JollyConfig.ROLES[roleCode];
    if (!roleMeta) return;
    const db = global.JollyStore.getStore();
    if (db.currentUser?.vaiTro === roleCode) {
      window.location.href = global.JollyConfig.resolveUrl(roleMeta.home);
      return;
    }
    global.AuthService.dangXuat();
    window.location.href = `${global.JollyConfig.resolveUrl('pages/auth/login.html')}?role=${encodeURIComponent(roleCode)}`;
  }

  function requireRole(roleCode) {
    const allowedRoles = Array.isArray(roleCode) ? roleCode : [roleCode];
    const db = global.JollyStore.getStore();
    const user = db.currentUser;
    if (!user) {
      window.location.replace(global.JollyConfig.resolveUrl(`pages/auth/login.html?role=${encodeURIComponent(allowedRoles[0])}`));
      return false;
    }
    if (!allowedRoles.includes(user.vaiTro)) {
      const roleMeta = global.JollyConfig.ROLES[user.vaiTro];
      if (roleMeta) window.location.replace(global.JollyConfig.resolveUrl(roleMeta.home));
      return false;
    }
    return true;
  }

  function resetDemoData() {
    global.JollyStore.resetStore();
    global.JollyUtils.showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!', 'success');
    setTimeout(() => window.location.reload(), 450);
  }

  function handleLogout() {
    global.AuthService.dangXuat();
    global.JollyUtils.showToast('Đã đăng xuất khỏi phiên làm việc.', 'default');
    setTimeout(() => {
      window.location.href = global.JollyConfig.resolveUrl('index.html');
    }, 350);
  }

  function renderPublicHeader(activeNav = 'home') {
    const mount = document.getElementById('appHeader');
    if (!mount) return;
    const db = global.JollyStore.getStore();
    const { resolveUrl, ROLES } = global.JollyConfig;
    const { escapeHTML, ICONS } = global.JollyUtils;
    const user = db.currentUser;
    const cartCount = db.cart.reduce((s, c) => s + c.soLuong, 0);
    const roleMeta = user ? ROLES[user.vaiTro] : null;

    if (activeNav === 'menu' && !requireRole('KhachHang')) return;
    if (activeNav === 'tables' && !requireRole(['KhachHang', 'NhanVienPhucVu'])) {
      return;
    }

    const roleLinks = {
      KhachHang: [
        ['menu', 'pages/customer/menu.html', 'Thực đơn & Gọi món'],
        ['tables', 'pages/customer/tables.html', 'Sơ đồ 46 bàn']
      ],
      NhanVienPhucVu: [['staff', 'pages/staff/orders.html', 'Điều phối phục vụ']],
      NhanVienThuNgan: [['cashier', 'pages/cashier/billing.html', 'Thu ngân']],
      QuanLy: [
        ['manager', 'pages/manager/dashboard.html', 'Tổng quan quản lý'],
        ['manager-menu', 'pages/manager/menu-manage.html', 'Thực đơn'],
        ['manager-tables', 'pages/manager/tables-manage.html', 'Sơ đồ bàn'],
        ['manager-staff', 'pages/manager/staff-manage.html', 'Nhân sự']
      ]
    };
    const visibleRoleLinks = user ? (roleLinks[user.vaiTro] || []) : [];

    mount.innerHTML = `
      <header class="site-header no-print">
        <div class="container site-header__inner">
          <a href="${resolveUrl('index.html')}" class="brand-mark">
            <div class="brand-mark__badge">
              <img src="${global.JollyArt.brandMark}" width="36" height="36" alt="Jollibee">
            </div>
            <div>
              <span>Jollibee</span>
              <span class="brand-mark__sub">Hệ thống Quản lý Nhà hàng</span>
            </div>
          </a>

          <nav class="top-nav" aria-label="Điều hướng chính">
            <a href="${resolveUrl('index.html')}" class="top-nav__link ${activeNav === 'home' ? 'active' : ''}">Tổng quan</a>
            ${visibleRoleLinks.map(([key, path, label]) => `<a href="${resolveUrl(path)}" class="top-nav__link ${activeNav === key ? 'active' : ''}">${label}</a>`).join('')}
          </nav>

          <div class="header-actions">
            <button type="button" class="btn btn-outline btn-sm" onclick="JollyShell.openGuideDrawer()">
              ${ICONS.book}
              <span>Bản đồ UC</span>
            </button>

            ${user ? `
              <div class="user-pill">
                <span class="user-pill__avatar">${escapeHTML(getInitials(user.hoTen))}</span>
                <span>${escapeHTML(user.hoTen)} <span class="text-muted user-pill__role">(${escapeHTML(roleMeta ? roleMeta.shortLabel : user.vaiTro)})</span></span>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" onclick="JollyShell.handleLogout()" title="Đăng xuất">
                ${ICONS.logout}
              </button>
            ` : `
            <a href="${resolveUrl('pages/auth/login.html')}" class="btn btn-primary btn-sm">Đăng nhập để tiếp tục</a>
            `}
          </div>
        </div>
      </header>
    `;

    let bottomNav = document.getElementById('mobileBottomNav');
    if (document.body.classList.contains('has-bottom-nav') && user?.vaiTro === 'KhachHang') {
      if (!bottomNav) {
        bottomNav = document.createElement('nav');
        bottomNav.id = 'mobileBottomNav';
        bottomNav.className = 'mobile-bottom-nav no-print';
        document.body.appendChild(bottomNav);
      }
      bottomNav.innerHTML = `
        <a href="${resolveUrl('index.html')}" class="bottom-nav-item ${activeNav === 'home' ? 'active' : ''}">
          ${ICONS.home}<span>Trang chủ</span>
        </a>
        <a href="${resolveUrl('pages/customer/menu.html')}" class="bottom-nav-item ${activeNav === 'menu' ? 'active' : ''}">
          ${ICONS.utensils}<span>Gọi món${cartCount ? ` (${cartCount})` : ''}</span>
        </a>
        <a href="${resolveUrl('pages/customer/tables.html')}" class="bottom-nav-item ${activeNav === 'tables' ? 'active' : ''}">
          ${ICONS.grid}<span>46 Bàn</span>
        </a>
        <button type="button" class="bottom-nav-item" onclick="JollyShell.openGuideDrawer()">
          ${ICONS.book}<span>Phân hệ</span>
        </button>
      `;
    }
  }

  function renderWorkspaceShell({ activeKey, pageTitle, pageSubtitle = '', extraTopbarHtml = '' }) {
    const sidebarMount = document.getElementById('workspaceSidebar');
    const topbarMount = document.getElementById('workspaceTopbar');
    if (!sidebarMount || !topbarMount) return;

    const requiredRole = activeKey.startsWith('staff-') ? 'NhanVienPhucVu'
      : activeKey.startsWith('cashier-') ? 'NhanVienThuNgan'
      : activeKey.startsWith('manager-') ? 'QuanLy' : null;
    if (requiredRole && !requireRole(requiredRole)) return;

    const db = global.JollyStore.getStore();
    const { resolveUrl, ROLES } = global.JollyConfig;
    const { escapeHTML, ICONS } = global.JollyUtils;
    const user = db.currentUser;
    const roleMeta = user ? ROLES[user.vaiTro] : null;

    const pendingOrders = db.orders.filter(o => o.trangThai !== 'Hoàn tất' && o.trangThai !== 'Đã hủy').length;
    const unpaidBills = db.orders.filter(o => o.trangThai !== 'Đã hủy' && o.hoaDon.trangThai !== 'Đã thanh toán').length;

    let scrim = document.getElementById('sidebarScrim');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.id = 'sidebarScrim';
      scrim.className = 'sidebar-scrim no-print';
      scrim.addEventListener('click', toggleMobileSidebar);
      document.body.appendChild(scrim);
    }

    sidebarMount.innerHTML = `
      <a href="${resolveUrl('index.html')}" class="brand-mark">
        <div class="brand-mark__badge">
          <img src="${global.JollyArt.brandMark}" width="36" height="36" alt="Jollibee">
        </div>
        <div>
          <span>Jollibee</span>
          <span class="brand-mark__sub">POS &amp; Quản trị</span>
        </div>
      </a>

      ${user.vaiTro === 'NhanVienPhucVu' ? `
        <div class="sidebar-section">Phục vụ</div>
        <nav class="sidebar-nav">
          <a href="${resolveUrl('pages/staff/orders.html')}" class="sidebar-link ${activeKey === 'staff-orders' ? 'active' : ''}">
            ${ICONS.clipboard}<span>Điều phối &amp; Phục vụ</span>
            ${pendingOrders ? `<span class="sidebar-link__tag">${pendingOrders}</span>` : ''}
          </a>
          <a href="${resolveUrl('pages/customer/tables.html')}" class="sidebar-link ${activeKey === 'staff-tables' ? 'active' : ''}">
            ${ICONS.grid}<span>Xem bàn</span>
          </a>
        </nav>
      ` : ''}

      ${user.vaiTro === 'NhanVienThuNgan' ? `
        <div class="sidebar-section">Thu ngân</div>
        <nav class="sidebar-nav">
          <a href="${resolveUrl('pages/cashier/billing.html')}" class="sidebar-link ${activeKey === 'cashier-billing' ? 'active' : ''}">
            ${ICONS.receipt}<span>Thu ngân &amp; Hóa đơn</span>
            ${unpaidBills ? `<span class="sidebar-link__tag">${unpaidBills}</span>` : ''}
          </a>
          <a href="${resolveUrl('pages/customer/tables.html')}" class="sidebar-link ${activeKey === 'cashier-tables' ? 'active' : ''}">
            ${ICONS.grid}<span>Xem bàn</span>
          </a>
        </nav>
      ` : ''}

      ${user.vaiTro === 'QuanLy' ? `
        <div class="sidebar-section">Quản lý nhà hàng</div>
        <nav class="sidebar-nav">
          <a href="${resolveUrl('pages/manager/dashboard.html')}" class="sidebar-link ${activeKey === 'manager-dashboard' ? 'active' : ''}">${ICONS.chart}<span>Báo cáo doanh thu</span></a>
          <a href="${resolveUrl('pages/manager/menu-manage.html')}" class="sidebar-link ${activeKey === 'manager-menu' ? 'active' : ''}">${ICONS.utensils}<span>Quản lý thực đơn</span></a>
          <a href="${resolveUrl('pages/manager/tables-manage.html')}" class="sidebar-link ${activeKey === 'manager-tables' ? 'active' : ''}">${ICONS.grid}<span>Sơ đồ 46 bàn</span></a>
          <a href="${resolveUrl('pages/manager/staff-manage.html')}" class="sidebar-link ${activeKey === 'manager-staff' ? 'active' : ''}">${ICONS.users}<span>Hồ sơ nhân viên</span></a>
        </nav>
      ` : ''}

      <div class="sidebar-footer">
        <div class="sidebar-user">
          <span class="user-pill__avatar">${escapeHTML(getInitials(user ? user.hoTen : 'K'))}</span>
          <div style="min-width:0;">
            <div class="sidebar-user__name">${escapeHTML(user ? user.hoTen : 'Chưa đăng nhập')}</div>
            <div class="sidebar-user__role">${escapeHTML(roleMeta ? roleMeta.label : 'Khách vãng lai')}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-sm w-full" style="background:rgba(255,255,255,0.09); color:#fff;" onclick="JollyShell.openGuideDrawer()">
            Bản đồ UC
          </button>
          <button type="button" class="btn btn-sm" style="background:rgba(200,16,46,0.28); color:#FDA4AF;" onclick="JollyShell.handleLogout()" title="Đăng xuất">
            ${ICONS.logout}
          </button>
        </div>
      </div>
    `;

    topbarMount.innerHTML = `
      <div class="flex items-center gap-3">
        <button type="button" class="btn btn-outline btn-icon mobile-menu-btn" onclick="JollyShell.toggleMobileSidebar()" aria-label="Mở menu">
          ${ICONS.menu}
        </button>
        <div>
          <h1 class="workspace-topbar__title">${escapeHTML(pageTitle)}</h1>
          ${pageSubtitle ? `<div class="text-secondary" style="font-size:12px;">${escapeHTML(pageSubtitle)}</div>` : ''}
        </div>
      </div>
      <div class="flex items-center gap-2 flex-wrap">
        <span class="badge badge-dot ${db.restaurant.isOpen ? 'badge-success' : 'badge-warning'}">
          ${db.restaurant.isOpen ? 'Quán đang mở cửa' : 'Chưa mở cửa'}
        </span>
        ${extraTopbarHtml}
      </div>
    `;
  }

  function toggleMobileSidebar() {
    document.getElementById('workspaceSidebar')?.classList.toggle('open');
    document.getElementById('sidebarScrim')?.classList.toggle('open');
  }

  global.JollyShell = {
    renderPublicHeader,
    renderWorkspaceShell,
    openGuideDrawer,
    closeGuideDrawer,
    switchRoleAndGo,
    resetDemoData,
    handleLogout,
    toggleMobileSidebar
  };
})(window);
