(function (global) {
  function getCategoryArtwork(danhMuc) {
    const art = global.JollyArt || {};
    const map = {
      combo: art.comboCay,
      gagion: art.gaGion,
      miy: art.miY,
      gacay: art.gaSotCay,
      burger: art.burger,
      nuoc: art.khoaiNuoc
    };
    return map[danhMuc] || art.gaGion;
  }

  function luuMonAn({ editMaMon, maMon, tenMon, moTa, danhMuc, donGia, tonKho, noiBat }) {
    const cleanCode = (maMon || '').trim().toUpperCase();
    const cleanName = (tenMon || '').trim();
    const price = Number(donGia);

    if (!cleanName || Number.isNaN(price) || price <= 0) {
      return { ok: false, code: 'A1', message: 'Dữ liệu không hợp lệ: tên món không được trống và đơn giá phải lớn hơn 0 - A1).' };
    }

    const db = global.JollyStore.getStore();
    const duplicateName = db.menu.some(
      m => m.tenMon.toLowerCase() === cleanName.toLowerCase() && m.maMon !== editMaMon
    );
    if (duplicateName) {
      return { ok: false, code: 'A1', message: `Trùng tên món "${cleanName}" trong thực đơn - A1).` };
    }

    const stock = tonKho || 'Đủ';
    const status = stock === 'Hết' ? 'Hết món' : 'Còn món';

    if (editMaMon) {
      const target = db.menu.find(m => m.maMon === editMaMon);
      if (!target) return { ok: false, message: 'Không tìm thấy món ăn để cập nhật.' };
      target.tenMon = cleanName;
      target.moTa = (moTa || '').trim() || target.moTa;
      target.danhMuc = danhMuc || target.danhMuc;
      target.donGia = price;
      target.tonKho = stock;
      target.trangThaiMon = status;
      target.noiBat = Boolean(noiBat);
      target.img = getCategoryArtwork(target.danhMuc);
    } else {
      const code = cleanCode || `M${String(db.menu.length + 1).padStart(2, '0')}`;
      if (db.menu.some(m => m.maMon === code)) {
        return { ok: false, code: 'A1', message: `Mã món "${code}" đã tồn tại - A1).` };
      }
      db.menu.push({
        maMon: code,
        tenMon: cleanName,
        moTa: (moTa || '').trim() || 'Món ăn phục vụ nóng hổi theo tiêu chuẩn nhà hàng.',
        danhMuc: danhMuc || 'gagion',
        donGia: price,
        tonKho: stock,
        trangThaiMon: status,
        noiBat: Boolean(noiBat),
        img: getCategoryArtwork(danhMuc)
      });
    }

    global.JollyStore.saveStore(db);
    return { ok: true, message: editMaMon ? `Đã cập nhật món "${cleanName}".` : `Đã thêm món "${cleanName}" vào thực đơn.` };
  }

  function doiTonKhoNhanh(maMon, tonKho) {
    const db = global.JollyStore.getStore();
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!dish) return { ok: false, message: 'Không tìm thấy món.' };
    dish.tonKho = tonKho;
    dish.trangThaiMon = tonKho === 'Hết' ? 'Hết món' : 'Còn món';
    global.JollyStore.saveStore(db);
    return { ok: true, message: `${dish.tenMon}: Tồn kho "${tonKho}" (${dish.trangThaiMon}).` };
  }

  function xoaMonAn(maMon) {
    const db = global.JollyStore.getStore();
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!dish) return { ok: false, message: 'Không tìm thấy món.' };
    db.menu = db.menu.filter(m => m.maMon !== maMon);
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã xóa "${dish.tenMon}" khỏi thực đơn.` };
  }

  function toggleTrangThaiQuan() {
    const db = global.JollyStore.getStore();
    db.restaurant.isOpen = !db.restaurant.isOpen;
    global.JollyStore.saveStore(db);
    return {
      ok: true,
      isOpen: db.restaurant.isOpen,
      message: db.restaurant.isOpen
        ? 'Nhà hàng đã chuyển sang trạng thái ĐANG MỞ CỬA.'
        : 'Nhà hàng đã chuyển sang trạng thái CHƯA MỞ CỬA (hiển thị trên.'
    };
  }

  function luuBanAn({ editMaBan, maBan, khuVuc, sucChua, trangThaiBan, viTri }) {
    const code = (maBan || '').trim().toUpperCase();
    const area = (khuVuc || '').trim() || 'Tầng 1';
    const cap = Number(sucChua);
    if (!code || Number.isNaN(cap) || cap < 1) {
      return { ok: false, code: 'A1', message: 'Mã bàn và sức chứa phải hợp lệ.' };
    }

    const db = global.JollyStore.getStore();
    const dup = db.tables.some(t => t.maBan === code && t.maBan !== editMaBan);
    if (dup) {
      return { ok: false, code: 'A1', message: `Trùng mã bàn "${code}" trong sơ đồ - A1).` };
    }

    if (editMaBan) {
      const tbl = db.tables.find(t => t.maBan === editMaBan);
      if (!tbl) return { ok: false, message: 'Không tìm thấy bàn ăn.' };
      if (tbl.trangThaiBan === 'Đang phục vụ' && trangThaiBan === 'Ngừng sử dụng') {
        return { ok: false, code: 'A1', message: `Bàn ${editMaBan} đang có khách ngồi! Không thể khóa cho đến khi bàn trống - A1).` };
      }
      tbl.maBan = code;
      tbl.tenBan = `Bàn ${code.replace(/^B/, '')}`;
      tbl.khuVuc = area;
      tbl.sucChua = cap;
      if (viTri) tbl.viTri = viTri;
      if (tbl.trangThaiBan !== 'Đang phục vụ') {
        tbl.trangThaiBan = trangThaiBan || 'Trống';
      }
    } else {
      db.tables.push({
        maBan: code,
        tenBan: `Bàn ${code.replace(/^B/, '')}`,
        khuVuc: area,
        sucChua: cap,
        trangThaiBan: trangThaiBan || 'Trống'
      });
    }

    global.JollyStore.saveStore(db);
    return { ok: true, message: editMaBan ? `Đã cập nhật bàn ${code}.` : `Đã thêm bàn ${code} vào sơ đồ.` };
  }

  function xoaBanAn(maBan) {
    const db = global.JollyStore.getStore();
    const tbl = db.tables.find(t => t.maBan === maBan);
    if (!tbl) return { ok: false, message: 'Không tìm thấy bàn.' };
    if (tbl.trangThaiBan === 'Đang phục vụ') {
      return { ok: false, code: 'A1', message: `Bàn ${maBan} đang có khách ngồi! Từ chối xóa cho đến khi bàn trống - A1).` };
    }
    db.tables = db.tables.filter(t => t.maBan !== maBan);
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã xóa bàn ${maBan} khỏi sơ đồ.` };
  }

  function capNhatViTriBan(maBan, viTri) {
    const db = global.JollyStore.getStore();
    const tbl = db.tables.find(t => t.maBan === maBan);
    const x = Math.round(Number(viTri?.x));
    const y = Math.round(Number(viTri?.y));
    if (!tbl || !Number.isFinite(x) || !Number.isFinite(y)) return { ok: false };
    tbl.viTri = { x, y };
    global.JollyStore.saveStore(db);
    return { ok: true };
  }

  function luuNhanVien({ editId, maNhanVien, hoTen, tenDangNhap, soDienThoai, vaiTro, caLamViec, luong }) {
    const cleanName = (hoTen || '').trim();
    const cleanUser = (tenDangNhap || '').trim().toLowerCase();
    const cleanPhone = (soDienThoai || '').trim();
    const cleanCode = (maNhanVien || '').trim().toUpperCase();
    const salary = Number(luong);

    if (!cleanName || !cleanUser || !cleanPhone) {
      return { ok: false, code: 'A1', message: 'Thiếu thông tin bắt buộc: họ tên, tên đăng nhập và số điện thoại - A1).' };
    }
    if (Number.isNaN(salary) || salary < 0) {
      return { ok: false, code: 'A1', message: 'Mức lương không hợp lệ.' };
    }

    const db = global.JollyStore.getStore();
    if (db.users.some(u => u.tenDangNhap.toLowerCase() === cleanUser && u.maNguoiDung !== editId)) {
      return { ok: false, code: 'A1', message: `Trùng tên đăng nhập "${cleanUser}" - A1).` };
    }
    if (cleanCode && db.users.some(u => u.maNhanVien === cleanCode && u.maNguoiDung !== editId)) {
      return { ok: false, code: 'A1', message: `Trùng mã nhân viên "${cleanCode}" - A1).` };
    }

    if (editId) {
      const target = db.users.find(u => u.maNguoiDung === editId);
      if (!target) return { ok: false, message: 'Không tìm thấy hồ sơ nhân viên.' };
      target.maNhanVien = cleanCode || target.maNhanVien;
      target.hoTen = cleanName;
      target.tenDangNhap = cleanUser;
      target.soDienThoai = cleanPhone;
      target.vaiTro = vaiTro || target.vaiTro;
      target.caLamViec = (caLamViec || '').trim() || 'Ca Sáng (08:00 - 14:00)';
      target.luong = salary;
    } else {
      const staffCount = db.users.filter(u => u.maNhanVien).length + 1;
      db.users.push({
        maNguoiDung: 'ND' + String(db.users.length + 1).padStart(2, '0'),
        maKhachHang: null,
        maNhanVien: cleanCode || ('NV' + String(staffCount).padStart(2, '0')),
        tenDangNhap: cleanUser,
        matKhau: '123456',
        hoTen: cleanName,
        soDienThoai: cleanPhone,
        vaiTro: vaiTro || 'NhanVienPhucVu',
        caLamViec: (caLamViec || '').trim() || 'Ca Sáng (08:00 - 14:00)',
        luong: salary || 7800000,
        trangThai: 'Hoạt động'
      });
    }

    global.JollyStore.saveStore(db);
    return { ok: true, message: editId ? `Đã cập nhật hồ sơ nhân viên ${cleanName}.` : `Đã thêm nhân viên ${cleanName} (mật khẩu mặc định: 123456).` };
  }

  function toggleKhoaNhanVien(maNguoiDung) {
    const db = global.JollyStore.getStore();
    const target = db.users.find(u => u.maNguoiDung === maNguoiDung);
    if (!target) return { ok: false, message: 'Không tìm thấy nhân viên.' };
    if (db.currentUser && db.currentUser.maNguoiDung === maNguoiDung && target.trangThai === 'Hoạt động') {
      return { ok: false, message: 'Không thể tự khóa tài khoản Quản lý đang đăng nhập.' };
    }
    target.trangThai = target.trangThai === 'Hoạt động' ? 'Đã khóa' : 'Hoạt động';
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Tài khoản "${target.tenDangNhap}" đã chuyển sang trạng thái: ${target.trangThai}.` };
  }

  function xoaNhanVien(maNguoiDung) {
    const db = global.JollyStore.getStore();
    const target = db.users.find(u => u.maNguoiDung === maNguoiDung);
    if (!target || !target.maNhanVien || target.vaiTro === 'KhachHang') {
      return { ok: false, message: 'Không tìm thấy nhân viên cần xóa.' };
    }
    if (db.currentUser && db.currentUser.maNguoiDung === maNguoiDung) {
      return { ok: false, message: 'Không thể xóa tài khoản đang đăng nhập.' };
    }
    db.users = db.users.filter(u => u.maNguoiDung !== maNguoiDung);
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã xóa nhân viên ${target.hoTen}.` };
  }

  function tongHopBaoCaoDoanhThu({ from, to }) {
    if (from && to && from > to) {
      return {
        ok: false,
        code: 'A1',
        message: 'Khoảng thời gian không hợp lệ: Ngày bắt đầu không được lớn hơn ngày kết thúc - A1).'
      };
    }

    const db = global.JollyStore.getStore();
    const paidOrders = db.orders.filter(o => {
      if (o.hoaDon.trangThai !== 'Đã thanh toán') return false;
      const d = (o.hoaDon.ngayLap || o.thoiGianTao).slice(0, 10);
      return (!from || d >= from) && (!to || d <= to);
    });

    const tongDoanhThu = paidOrders.reduce((s, o) => s + o.hoaDon.tongTienDaNhan, 0);
    const soHoaDon = paidOrders.length;
    const giaTriTrungBinh = soHoaDon ? Math.round(tongDoanhThu / soHoaDon) : 0;

    let tienMat = 0;
    let chuyenKhoanQR = 0;
    const byDay = {};
    const dishMap = {};

    paidOrders.forEach(o => {
      const day = (o.hoaDon.ngayLap || o.thoiGianTao).slice(0, 10);
      if (!byDay[day]) byDay[day] = { revenue: 0, orders: 0 };
      byDay[day].revenue += o.hoaDon.tongTienDaNhan;
      byDay[day].orders += 1;

      (o.hoaDon.thanhToanLogs || []).forEach(log => {
        if (log.phuongThuc === 'Tiền mặt') tienMat += log.soTienXacNhan;
        else chuyenKhoanQR += log.soTienXacNhan;
      });

      (o.items || []).forEach(it => {
        const key = it.tenMon.replace(/\s*\(Bổ sung\)$/i, '');
        if (!dishMap[key]) dishMap[key] = { tenMon: key, soLuong: 0, doanhThu: 0 };
        dishMap[key].soLuong += it.soLuong;
        dishMap[key].doanhThu += it.soLuong * it.donGia;
      });
    });

    const knownDays = Object.keys(byDay).sort();
    const seriesStart = from || knownDays[0] || '';
    const seriesEnd = to || knownDays[knownDays.length - 1] || '';
    const dailySeries = [];
    if (seriesStart && seriesEnd) {
      const cursor = new Date(`${seriesStart}T12:00:00`);
      const endDate = new Date(`${seriesEnd}T12:00:00`);
      while (cursor <= endDate) {
        const date = global.JollyStore.formatDateISO(cursor);
        const day = byDay[date] || { revenue: 0, orders: 0 };
        dailySeries.push({ date, revenue: day.revenue, orders: day.orders });
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    const topDishes = Object.values(dishMap)
      .sort((a, b) => b.doanhThu - a.doanhThu)
      .slice(0, 5);

    return {
      ok: true,
      report: {
        maBaoCao: `BC-${(from || 'ALL').replace(/-/g, '')}`,
        tuNgay: from || '',
        denNgay: to || '',
        tongDoanhThu,
        soHoaDon,
        giaTriTrungBinh,
        tienMat,
        chuyenKhoanQR,
        dailySeries,
        topDishes,
        paidOrders
      }
    };
  }

  global.AdminService = {
    luuMonAn,
    doiTonKhoNhanh,
    xoaMonAn,
    toggleTrangThaiQuan,
    luuBanAn,
    xoaBanAn,
    capNhatViTriBan,
    luuNhanVien,
    toggleKhoaNhanVien,
    xoaNhanVien,
    tongHopBaoCaoDoanhThu
  };
})(window);
