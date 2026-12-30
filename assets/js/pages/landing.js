(function () {

  function renderHero() {
    const db = JollyStore.getStore();
    const freeTables = db.tables.filter(t => t.trangThaiBan === 'Trống').length;
    const activeMenu = db.menu.filter(m => m.trangThaiMon === 'Còn món').length;
    const paidRevenue = 12450000;

    document.getElementById('heroArtwork').src = 'assets/images/trangchu.jpg';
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
    const pendingCount = db.orders.filter(o => o.trangThai !== 'Hoàn tất' && o.trangThai !== 'Đã hủy').length;
    const unpaidCount = db.orders.filter(o => o.trangThai !== 'Đã hủy' && o.hoaDon.trangThai !== 'Đã thanh toán').length;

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
        </div>
        <div>
          <h3 class="portal-card__title">${p.title}</h3>
          <div class="text-muted" style="font-size:12px; font-weight:600; margin-top:2px;">${p.meta}</div>
        </div>
        <p class="portal-card__desc">${p.desc}</p>
        <button type="button" class="btn btn-primary w-full" onclick="JollyShell.switchRoleAndGo('${p.role}')">
          Đăng nhập với vai trò này
        </button>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderPublicHeader('home');
    renderHero();
    renderActorPortals();
  });})();
