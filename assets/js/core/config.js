(function (global) {
  function getRootPath() {
    return document.body?.dataset?.root || '.';
  }

  function resolveUrl(relPath) {
    const root = getRootPath().replace(/\/+$/, '');
    const clean = relPath.replace(/^\/+/, '');
    return root === '.' ? clean : `${root}/${clean}`;
  }

  const ROLES = {
    KhachHang: {
      code: 'KhachHang',
      label: 'Khách hàng',
      shortLabel: 'Khách hàng',
      home: 'pages/customer/menu.html',
      badgeClass: 'badge-info',
      description: 'Xem tình trạng 46 bàn ăn, duyệt thực đơn, gọi món và ghi chú chế biến.'
    },
    NhanVienPhucVu: {
      code: 'NhanVienPhucVu',
      label: 'Nhân viên phục vụ',
      shortLabel: 'Phục vụ',
      home: 'pages/staff/orders.html',
      badgeClass: 'badge-warning',
      description: 'Tiếp nhận đơn gọi món, gán bàn/số chuông rung và xác nhận món ăn.'
    },
    NhanVienThuNgan: {
      code: 'NhanVienThuNgan',
      label: 'Nhân viên thu ngân',
      shortLabel: 'Thu ngân',
      home: 'pages/cashier/billing.html',
      badgeClass: 'badge-success',
      description: 'Kiểm tra đối chiếu hóa đơn, thu tiền (kết hợp Tiền mặt + QR) và thanh toán bổ sung.'
    },
    QuanLy: {
      code: 'QuanLy',
      label: 'Quản lý nhà hàng',
      shortLabel: 'Quản lý',
      home: 'pages/manager/dashboard.html',
      badgeClass: 'badge-brand',
      description: 'Cập nhật thực đơn, sơ đồ bàn, quản lý hồ sơ nhân sự và xem báo cáo doanh thu.'
    }
  };

  const USE_CASES = [
    {
      code: 'UC01',
      title: 'Đăng ký tài khoản',
      actor: 'Khách hàng',
      roleGroup: 'auth',
      relation: 'Tác nhân: Khách hàng',
      path: 'pages/auth/register.html',
      summary: 'Tạo tài khoản khách hàng mới, kiểm tra trùng lặp và tính hợp lệ (A1).'
    },
    {
      code: 'UC02',
      title: 'Đăng nhập hệ thống',
      actor: 'Khách hàng, Nhân viên',
      roleGroup: 'auth',
      relation: '<<extend>> UC02.1 • <<include>> từ UC05',
      path: 'pages/auth/login.html',
      summary: 'Xác thực tài khoản và khởi tạo phiên làm việc phân quyền theo vai trò.'
    },
    {
      code: 'UC02.1',
      title: 'Xử lý đăng nhập lỗi',
      actor: 'Khách hàng, Nhân viên',
      roleGroup: 'auth',
      relation: '<<extend>> cho UC02',
      path: 'pages/auth/login.html?uc=UC02.1',
      summary: 'Thông báo lỗi, khóa tạm khi sai quá 5 lần (A1) và hỗ trợ đặt lại mật khẩu.'
    },
    {
      code: 'UC03',
      title: 'Xem tình trạng bàn',
      actor: 'Khách hàng, Nhân viên',
      roleGroup: 'customer',
      relation: 'Sơ đồ 46 bàn (Tầng 1 & 2)',
      path: 'pages/customer/tables.html',
      summary: 'Theo dõi bàn trống/đang phục vụ/ngừng dùng và trạng thái mở cửa của quán.'
    },
    {
      code: 'UC04',
      title: 'Xem menu món',
      actor: 'Khách hàng, Nhân viên',
      roleGroup: 'customer',
      relation: '<<include>> trong UC05 & UC07',
      path: 'pages/customer/menu.html',
      summary: 'Duyệt danh mục món ăn, tìm kiếm, xem giá bán và trạng thái Còn/Hết món.'
    },
    {
      code: 'UC05',
      title: 'Gọi món',
      actor: 'Khách hàng',
      roleGroup: 'customer',
      relation: '<<include>> UC04, UC02 • <<extend>> UC05.1',
      path: 'pages/customer/menu.html?uc=UC05',
      summary: 'Chọn món, hình thức Tại quán/Mang về, gửi đơn hoặc hủy thao tác (A2).'
    },
    {
      code: 'UC05.1',
      title: 'Ghi chú / chỉnh sửa món',
      actor: 'Khách hàng',
      roleGroup: 'customer',
      relation: '<<extend>> cho UC05',
      path: 'pages/customer/menu.html?uc=UC05.1',
      summary: 'Thêm ghi chú chế biến (ít cay, không hành...), chỉnh số lượng hoặc xóa món (A1).'
    },
    {
      code: 'UC06',
      title: 'Ghi nhận & điều phối món/bàn',
      actor: 'Nhân viên phục vụ',
      roleGroup: 'staff',
      relation: '<<include>> UC06.1',
      path: 'pages/staff/orders.html?uc=UC06',
      summary: 'Tiếp nhận đơn gọi món tại quầy hoặc từ khách và đẩy vào hàng đợi điều phối.'
    },
    {
      code: 'UC06.1',
      title: 'Gán bàn / số chuông',
      actor: 'Nhân viên phục vụ',
      roleGroup: 'staff',
      relation: '<<include>> trong UC06',
      path: 'pages/staff/orders.html?uc=UC06.1',
      summary: 'Gán mã bàn trống hoặc số chuông rung điện tử, cảnh báo nếu bàn vừa bận (A1).'
    },
    {
      code: 'UC07',
      title: 'Xác nhận gọi món',
      actor: 'Nhân viên phục vụ',
      roleGroup: 'staff',
      relation: '<<include>> UC04',
      path: 'pages/staff/orders.html?uc=UC07',
      summary: 'Kiểm tra khả năng chế biến, loại bỏ món hết, xác nhận xong/báo chuông hoặc hủy đơn (A1).'
    },
    {
      code: 'UC08',
      title: 'Cập nhật thanh toán',
      actor: 'Nhân viên thu ngân',
      roleGroup: 'cashier',
      relation: '<<include>> UC08.1 • <<extend>> UC08.2',
      path: 'pages/cashier/billing.html?uc=UC08',
      summary: 'Xác nhận thu tiền (hỗ trợ tách Tiền mặt + QR), kiểm tra đủ tiền (A2) và hoàn tất hóa đơn.'
    },
    {
      code: 'UC08.1',
      title: 'Kiểm tra hóa đơn',
      actor: 'Nhân viên thu ngân',
      roleGroup: 'cashier',
      relation: '<<include>> trong UC08',
      path: 'pages/cashier/billing.html?uc=UC08.1',
      summary: 'Tra cứu theo mã đơn/số bàn, đối chiếu món & báo sai lệch với phục vụ/quản lý (A1).'
    },
    {
      code: 'UC08.2',
      title: 'Cập nhật thanh toán bổ sung',
      actor: 'Nhân viên thu ngân',
      roleGroup: 'cashier',
      relation: '<<extend>> cho UC08',
      path: 'pages/cashier/billing.html?uc=UC08.2',
      summary: 'Ghi nhận món gọi thêm phát sinh, cộng dồn tiền đã thu và cảnh báo chênh lệch (A1).'
    },
    {
      code: 'UC09',
      title: 'Cập nhật menu món',
      actor: 'Quản lý',
      roleGroup: 'manager',
      relation: 'Liên kết tồn kho món',
      path: 'pages/manager/menu-manage.html',
      summary: 'Thêm, sửa giá/trạng thái, xóa món ăn kèm chỉ báo tồn kho Đủ/Sắp hết/Hết (A1).'
    },
    {
      code: 'UC10',
      title: 'Cập nhật sơ đồ bàn',
      actor: 'Quản lý',
      roleGroup: 'manager',
      relation: 'Quản trị 46 bàn & trạng thái quán',
      path: 'pages/manager/tables-manage.html',
      summary: 'Thêm/sửa/khóa bàn, chặn khóa bàn đang có khách (A1) và bật/tắt trạng thái mở cửa.'
    },
    {
      code: 'UC11',
      title: 'Quản lý thông tin nhân viên',
      actor: 'Quản lý',
      roleGroup: 'manager',
      relation: 'Lớp NhanVien (mã, ca, lương, vai trò)',
      path: 'pages/manager/staff-manage.html',
      summary: 'Tạo mới, sửa hồ sơ/vai trò/ca làm/lương và khóa hoặc mở khóa tài khoản nhân viên (A1).'
    },
    {
      code: 'UC12',
      title: 'Xem báo cáo doanh thu',
      actor: 'Quản lý',
      roleGroup: 'manager',
      relation: 'Lớp BaoCaoDoanhThu',
      path: 'pages/manager/dashboard.html',
      summary: 'Tổng hợp doanh thu & số hóa đơn đã thu theo ngày/tuần/tháng, kiểm tra khoảng ngày (A1).'
    }
  ];

  const DOMAIN_CLASSES = [
    { group: 'Người dùng & Vai trò', items: ['NguoiDung', 'KhachHang', 'NhanVien', 'NhanVienPhucVu', 'NhanVienThuNgan', 'QuanLy'] },
    { group: 'Bàn ăn & Thực đơn', items: ['BanAn', 'MonAn'] },
    { group: 'Gọi món & Điều phối', items: ['DonGoiMon', 'ChiTietDonMon'] },
    { group: 'Hóa đơn, Thanh toán & Báo cáo', items: ['HoaDon', 'ThanhToan', 'BaoCaoDoanhThu'] }
  ];

  global.JollyConfig = {
    ROLES,
    USE_CASES,
    DOMAIN_CLASSES,
    getRootPath,
    resolveUrl
  };
})(window);
