(function (global) {
  const MAX_FAILS = 5;
  const LOCK_DURATION_MS = 30 * 1000;

  function getLockRemainingSec() {
    const sec = global.JollyStore.getAuthSecurity();
    if (!sec.lockUntil || Date.now() >= sec.lockUntil) return 0;
    return Math.ceil((sec.lockUntil - Date.now()) / 1000);
  }

  function dangKy({ hoTen, soDienThoai, tenDangNhap, matKhau, xacNhanMatKhau }) {
    const cleanName = (hoTen || '').trim();
    const cleanPhone = (soDienThoai || '').trim();
    const cleanUser = (tenDangNhap || '').trim().toLowerCase();
    const pass = matKhau || '';

    if (!cleanName || !cleanPhone || !cleanUser || !pass) {
      return { ok: false, code: 'A1', message: 'Vui lòng nhập đầy đủ họ tên, SĐT/Email, tên đăng nhập và mật khẩu.' };
    }
    if (cleanUser.length < 3 || /\s/.test(cleanUser)) {
      return { ok: false, code: 'A1', message: 'Tên đăng nhập cần tối thiểu 3 ký tự và không chứa khoảng trắng.' };
    }
    if (pass.length < 6) {
      return { ok: false, code: 'A1', message: 'Mật khẩu không hợp lệ (cần tối thiểu 6 ký tự).' };
    }
    if (typeof xacNhanMatKhau !== 'undefined' && pass !== xacNhanMatKhau) {
      return { ok: false, code: 'A1', message: 'Mật khẩu nhập lại không khớp. Vui lòng kiểm tra lại.' };
    }

    const db = global.JollyStore.getStore();
    if (db.users.some(u => u.tenDangNhap.toLowerCase() === cleanUser)) {
      return { ok: false, code: 'A1', message: `Tên đăng nhập "${cleanUser}" đã tồn tại trong hệ thống.` };
    }
    if (db.users.some(u => u.soDienThoai.toLowerCase() === cleanPhone.toLowerCase())) {
      return { ok: false, code: 'A1', message: `Số điện thoại / Email "${cleanPhone}" đã được đăng ký trước đó.` };
    }

    const nextIdx = db.users.length + 1;
    const customerCount = db.users.filter(u => u.vaiTro === 'KhachHang').length + 1;
    const newUser = {
      maNguoiDung: 'ND' + String(nextIdx).padStart(2, '0'),
      maKhachHang: 'KH' + String(customerCount).padStart(2, '0'),
      maNhanVien: null,
      tenDangNhap: cleanUser,
      matKhau: pass,
      hoTen: cleanName,
      soDienThoai: cleanPhone,
      vaiTro: 'KhachHang',
      caLamViec: '-',
      luong: 0,
      trangThai: 'Hoạt động'
    };

    db.users.push(newUser);
    global.JollyStore.saveStore(db);
    return { ok: true, user: newUser, message: `Đăng ký thành công tài khoản "${cleanUser}". Bạn có thể đăng nhập ngay.` };
  }

  function dangNhap(tenDangNhap, matKhau) {
    const lockSec = getLockRemainingSec();
    if (lockSec > 0) {
      return {
        ok: false,
        code: 'LOCKED',
        lockSec,
        message: `Tài khoản đang bị tạm khóa do nhập sai quá ${MAX_FAILS} lần. Vui lòng thử lại sau ${lockSec} giây hoặc khôi phục mật khẩu.`
      };
    }

    const cleanUser = (tenDangNhap || '').trim().toLowerCase();
    const pass = matKhau || '';
    const db = global.JollyStore.getStore();
    const user = db.users.find(u => u.tenDangNhap.toLowerCase() === cleanUser);

    if (!user || user.matKhau !== pass) {
      const sec = global.JollyStore.getAuthSecurity();
      const fails = (sec.fails || 0) + 1;
      if (fails >= MAX_FAILS) {
        global.JollyStore.saveAuthSecurity({ fails: 0, lockUntil: Date.now() + LOCK_DURATION_MS });
        return {
          ok: false,
          code: 'LOCKED',
          lockSec: Math.ceil(LOCK_DURATION_MS / 1000),
          message: `Bạn đã nhập sai quá ${MAX_FAILS} lần quy định. Tạm khóa đăng nhập trong 30 giây - Ngoại lệ A1).`
        };
      }
      global.JollyStore.saveAuthSecurity({ fails, lockUntil: 0 });
      return {
        ok: false,
        code: 'INVALID',
        fails,
        remaining: MAX_FAILS - fails,
        message: `Sai tên đăng nhập hoặc mật khẩu (lần sai ${fails}/${MAX_FAILS}). Bạn có thể dùng chức năng khôi phục mật khẩu.`
      };
    }

    if (user.trangThai === 'Đã khóa') {
      return {
        ok: false,
        code: 'ACCOUNT_LOCKED',
        message: 'Tài khoản này đang bị Quản lý khóa quyền truy cập - Ngoại lệ A1).'
      };
    }

    global.JollyStore.saveAuthSecurity({ fails: 0, lockUntil: 0 });
    db.currentUser = {
      maNguoiDung: user.maNguoiDung,
      maKhachHang: user.maKhachHang,
      maNhanVien: user.maNhanVien,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      soDienThoai: user.soDienThoai,
      vaiTro: user.vaiTro
    };
    global.JollyStore.saveStore(db);

    const roleMeta = global.JollyConfig.ROLES[user.vaiTro] || global.JollyConfig.ROLES.KhachHang;
    return {
      ok: true,
      user: db.currentUser,
      redirectTo: global.JollyConfig.resolveUrl(roleMeta.home),
      message: `Chào mừng ${user.hoTen} (${roleMeta.label})!`
    };
  }

  function khoiPhucMatKhau(tenDangNhap, soDienThoai, matKhauMoi) {
    const username = (tenDangNhap || '').trim().toLowerCase();
    const phone = (soDienThoai || '').trim();
    const pass = matKhauMoi || '';
    if (!username || !phone || pass.length < 6) {
      return { ok: false, message: 'Vui lòng nhập tên tài khoản, số điện thoại và mật khẩu mới tối thiểu 6 ký tự.' };
    }

    const db = global.JollyStore.getStore();
    const user = db.users.find(u => u.tenDangNhap.toLowerCase() === username && u.soDienThoai === phone);
    if (!user) {
      return { ok: false, message: 'Tên tài khoản hoặc số điện thoại không khớp với thông tin đã đăng ký.' };
    }

    user.matKhau = pass;
    global.JollyStore.saveStore(db);
    global.JollyStore.saveAuthSecurity({ fails: 0, lockUntil: 0 });

    return {
      ok: true,
      username: user.tenDangNhap,
      message: `Đã xác nhận thông tin và cập nhật mật khẩu cho tài khoản "${user.tenDangNhap}". Khóa tạm đã được gỡ bỏ.`
    };
  }

  function dangXuat() {
    const db = global.JollyStore.getStore();
    db.currentUser = null;
    global.JollyStore.saveStore(db);
  }

  function quickSwitchRole(roleCode) {
    const db = global.JollyStore.getStore();
    const user = db.users.find(u => u.vaiTro === roleCode && u.trangThai === 'Hoạt động');
    if (!user) return null;
    db.currentUser = {
      maNguoiDung: user.maNguoiDung,
      maKhachHang: user.maKhachHang,
      maNhanVien: user.maNhanVien,
      tenDangNhap: user.tenDangNhap,
      hoTen: user.hoTen,
      soDienThoai: user.soDienThoai,
      vaiTro: user.vaiTro
    };
    global.JollyStore.saveStore(db);
    return db.currentUser;
  }

  global.AuthService = {
    MAX_FAILS,
    getLockRemainingSec,
    dangKy,
    dangNhap,
    khoiPhucMatKhau,
    dangXuat,
    quickSwitchRole
  };
})(window);
