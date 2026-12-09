(function () {
  let activeUcGroup = 'all';

  function renderHero() {
    const db = JollyStore.getStore();
    const freeTables = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
    const activeMenu = db.menu.filter(m => m.trangThaiMon === 'Còn món').length;
    const paidRevenue = db.orders
      .filter(o => o.hoaDon.trangThai === 'Đã thanh toán')
      .reduce((sum, o) => sum + o.hoaDon.tongTienDaNhan, 0);

    document.getElementById('heroArtwork').src = JollyArt.heroPlatter;
    const statusEl = document.getElementById('heroStoreStatus');
    statusEl.textContent = db.restaurant.isOpen ? 'Quán đang mở cửa' : 'Quán chưa mở cửa';

    document.getElementById('heroLiveStats').innerHTML = `
      <div>
        <div class="hero-stat__val num">${freeTables}/${db.tables.length}</div>
        <div class="hero-stat__lbl">Bàn đang trống (2 tầng)</div>
      </div>
      <div>
        <div class="hero-stat__val num">${activeMenu} món</div>
        <div class="hero-stat__lbl">Thực đơn sẵn sàng phục vụ</div>
      </div>
      <div>
        <div class="hero-stat__val num">${JollyUtils.formatVND(paidRevenue)}</div>
        <div class="hero-stat__lbl">Doanh thu đã xác nhận</div>
      </div>
    `;
  }

  function renderActorPortals() {
    const db = JollyStore.getStore();
    const { ICONS } = JollyUtils;
    const pendingCount = db.orders.filter(o => o.trangThai !== 'Hoàn tất').length;
    const unpaidCount = db.orders.filter(o => o.hoaDon.trangThai !== 'Đã thanh toán').length;

    const portals = [
      {
        role: 'KhachHang',
        title: 'Khách hàng',
        ucs: 'UC01 – UC05.1',
        desc: 'Kiểm tra tình trạng 46 bàn trống theo tầng, duyệt thực đơn sống động, tùy chỉnh ghi chú món và gửi đơn gọi món.',
        icon: ICONS.utensils,
        bg: '#FEF2F3',
        color: '#C8102E',
        meta: `${db.menu.filter(m => m.trangThaiMon === 'Còn món').length} món đang phục vụ`
      },
      {
        role: 'NhanVienPhucVu',
        title: 'Nhân viên phục vụ',
        ucs: 'UC06 – UC07',
        desc: 'Tiếp nhận đơn từ khách hoặc tạo đơn tại quầy, gán bàn/số chuông rung điện tử, loại bỏ món hết và báo chuông trả món.',
        icon: ICONS.bell,
        bg: '#FFF8E6',
        color: '#B45309',
        meta: `${pendingCount} đơn đang xử lý`
      },
      {
        role: 'NhanVienThuNgan',
        title: 'Nhân viên thu ngân',
        ucs: 'UC08 – UC08.2',
        desc: 'Tra cứu & đối chiếu hóa đơn, hỗ trợ thanh toán kết hợp Tiền mặt + Chuyển khoản QR, và thu tiền bổ sung khi gọi thêm.',
        icon: ICONS.receipt,
        bg: '#DCFCE7',
        color: '#15803D',
        meta: `${unpaidCount} hóa đơn chờ thu`
      },
      {
        role: 'QuanLy',
        title: 'Quản lý nhà hàng',
        ucs: 'UC09 – UC12',
        desc: 'Quản trị thực đơn theo tồn kho, cấu hình sơ đồ 46 bàn & đóng/mở cửa, phân ca/lương nhân viên và xem báo cáo doanh thu.',
        icon: ICONS.chart,
        bg: '#DBEAFE',
        color: '#1D4ED8',
        meta: `${db.users.filter(u => u.maNhanVien).length} nhân sự hoạt động`
      }
    ];

    document.getElementById('actorPortalsGrid').innerHTML = portals.map(p => `
      <div class="portal-card">
        <div class="flex items-center justify-between gap-2">
          <div class="portal-card__icon" style="background:${p.bg}; color:${p.color};">${p.icon}</div>
          <span class="badge badge-neutral">${p.ucs}</span>
        </div>
        <div>
          <h3 class="portal-card__title">${p.title}</h3>
          <div class="text-muted" style="font-size:12px; font-weight:600; margin-top:2px;">${p.meta}</div>
        </div>
        <p class="portal-card__desc">${p.desc}</p>
        <button type="button" class="btn btn-primary w-full" onclick="JollyShell.switchRoleAndGo('${p.role}')">
          Mở phân hệ ${p.title} →
        </button>
      </div>
    `).join('');
  }

  function renderUcTabs() {
    const groups = [
      { key: 'all', label: 'Tất cả', count: JollyConfig.USE_CASES.length },
      { key: 'auth', label: 'Xác thực', count: JollyConfig.USE_CASES.filter(u => u.roleGroup === 'auth').length },
      { key: 'customer', label: 'Khách hàng', count: JollyConfig.USE_CASES.filter(u => u.roleGroup === 'customer').length },
      { key: 'staff', label: 'Phục vụ', count: JollyConfig.USE_CASES.filter(u => u.roleGroup === 'staff').length },
      { key: 'cashier', label: 'Thu ngân', count: JollyConfig.USE_CASES.filter(u => u.roleGroup === 'cashier').length },
      { key: 'manager', label: 'Quản lý', count: JollyConfig.USE_CASES.filter(u => u.roleGroup === 'manager').length }
    ];

    document.getElementById('ucFilterTabs').innerHTML = groups.map(g => `
      <button type="button" class="tab-btn ${activeUcGroup === g.key ? 'active' : ''}" data-group="${g.key}">
        <span>${g.label}</span>
        <span class="tab-count">${g.count}</span>
      </button>
    `).join('');

    document.querySelectorAll('#ucFilterTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeUcGroup = btn.dataset.group;
        renderUcTabs();
        renderUcGrid();
      });
    });
  }

  function renderUcGrid() {
    const { escapeHTML } = JollyUtils;
    const list = activeUcGroup === 'all'
      ? JollyConfig.USE_CASES
      : JollyConfig.USE_CASES.filter(u => u.roleGroup === activeUcGroup);

    document.getElementById('ucMapGrid').innerHTML = list.map(u => `
      <a href="${JollyConfig.resolveUrl(u.path)}" class="uc-map-item">
        <div class="flex items-center justify-between gap-2">
          <span class="badge badge-brand">${escapeHTML(u.code)}</span>
          <span class="text-muted" style="font-size:11px; font-weight:700;">${escapeHTML(u.actor)}</span>
        </div>
        <div class="fw-800" style="font-size:15px;">${escapeHTML(u.title)}</div>
        <p class="text-secondary" style="font-size:12.5px; flex:1;">${escapeHTML(u.summary)}</p>
        <div class="flex items-center justify-between pt-2" style="font-size:11.5px; border-top:1px dashed var(--border-subtle); padding-top:8px; gap:8px;">
          <span class="text-muted">${escapeHTML(u.relation)}</span>
          <span class="text-brand fw-800" style="white-space:nowrap;">Mở →</span>
        </div>
      </a>
    `).join('');
  }

  function renderDomainClasses() {
    document.getElementById('domainClassesGrid').innerHTML = JollyConfig.DOMAIN_CLASSES.map(grp => `
      <div class="kpi-card">
        <div class="kpi-card__label">${grp.group}</div>
        <div class="flex flex-wrap gap-2 mt-2">
          ${grp.items.map(cls => `<span class="badge badge-accent">${cls}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderPublicHeader('home');
    renderHero();
    renderActorPortals();
    renderUcTabs();
    renderUcGrid();
    renderDomainClasses();
  });})();
