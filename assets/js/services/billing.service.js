(function (global) {
  function releaseOrderResources(db, order) {
    if (order.maBan) {
      const tbl = db.tables.find(t => t.maBan === order.maBan);
      if (tbl && tbl.trangThaiBan === 'Đang phục vụ') tbl.trangThaiBan = 'Trống';
    }
    if (order.soChuong) {
      const bell = db.bells.find(b => b.soChuong === order.soChuong);
      if (bell) bell.dangDung = false;
    }
  }

  function kiemTraHoaDon(maDon, { khop, saiLechNote = '' }) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return { ok: false, message: 'Không tìm thấy hóa đơn.' };

    if (khop) {
      order.hoaDon.daDoiChieu = true;
      order.saiLechNote = '';
      global.JollyStore.saveStore(db);
      return { ok: true, message: `Đã xác nhận hóa đơn ${order.hoaDon.maHoaDon} khớp thực tế phục vụ.` };
    }

    order.hoaDon.daDoiChieu = false;
    order.saiLechNote = (saiLechNote || '').trim() || 'Sai lệch số lượng món trên hóa đơn — cần phục vụ/quản lý điều chỉnh.';
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã gửi cảnh báo sai lệch cho Phục vụ/Quản lý đối với ${order.hoaDon.maHoaDon} - Ngoại lệ A1).` };
  }

  function xoaMonKhoiHoaDon(maDon, itemIndex) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order || !order.items[itemIndex]) return { ok: false, message: 'Không tìm thấy món cần xóa trong hóa đơn.' };
    if (order.hoaDon.trangThai === 'Đã thanh toán') {
      return { ok: false, message: 'Không thể xóa món khỏi hóa đơn đã thanh toán.' };
    }
    if (order.items.length <= 1) {
      return { ok: false, message: 'Hóa đơn cần còn ít nhất một món. Hãy hủy đơn nếu muốn xóa toàn bộ.' };
    }

    const nextItems = order.items.filter((_, index) => index !== itemIndex);
    const nextTotal = nextItems.reduce((sum, item) => sum + (Number(item.soLuong) || 0) * (Number(item.donGia) || 0), 0);
    const paid = Number(order.hoaDon.tongTienDaNhan) || 0;
    if (nextTotal < paid) {
      return { ok: false, message: `Không thể xóa món vì tổng hóa đơn mới thấp hơn số đã thu (${global.JollyUtils.formatVND(paid)}).` };
    }

    const removed = order.items[itemIndex];
    order.items = nextItems;
    order.hoaDon.tongTienCanThu = nextTotal;
    order.saiLechNote = '';
    if (nextTotal === paid) {
      order.hoaDon.daDoiChieu = true;
      order.hoaDon.trangThai = 'Đã thanh toán';
      order.trangThai = 'Hoàn tất';
      releaseOrderResources(db, order);
    } else {
      order.hoaDon.daDoiChieu = false;
      order.hoaDon.trangThai = paid > 0 ? 'Chờ thanh toán bổ sung' : 'Chờ thanh toán';
    }
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã xóa món "${removed.tenMon}" khỏi hóa đơn ${order.hoaDon.maHoaDon}; tổng tiền đã được cập nhật.` };
  }

  function xacNhanThanhToan(maDon, payments) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return { ok: false, message: 'Không tìm thấy hóa đơn.' };

    const remaining = Math.max(0, order.hoaDon.tongTienCanThu - order.hoaDon.tongTienDaNhan);
    if (remaining === 0) {
      return { ok: false, message: 'Hóa đơn này đã được thanh toán đủ.' };
    }

    const validEntries = (payments || [])
      .map(p => ({ phuongThuc: p.phuongThuc, soTien: Math.max(0, Number(p.soTien) || 0) }))
      .filter(p => p.soTien > 0);

    const totalTendered = validEntries.reduce((s, p) => s + p.soTien, 0);
    if (totalTendered < remaining) {
      return {
        ok: false,
        code: 'A2',
        message: `Số tiền nhận (${global.JollyUtils.formatVND(totalTendered)}) chưa đủ so với số tiền cần thu (${global.JollyUtils.formatVND(remaining)}). Vui lòng kiểm tra lại.`
      };
    }

    const tienThoiLai = Math.max(0, totalTendered - remaining);
    let leftToApply = remaining;
    const now = global.JollyUtils.nowString();
    const cashierId = db.currentUser?.maNhanVien || 'NV02';

    validEntries.forEach(entry => {
      if (leftToApply <= 0) return;
      const applied = Math.min(entry.soTien, leftToApply);
      leftToApply -= applied;
      const seq = db.nextPaymentSeq || 102;
      db.nextPaymentSeq = seq + 1;

      order.hoaDon.thanhToanLogs.push({
        maThanhToan: `TT-${seq}`,
        maNhanVienThuNgan: cashierId,
        thoiGianXacNhan: now,
        daXacNhan: true,
        soTienXacNhan: applied,
        phuongThuc: entry.phuongThuc,
        loai: 'Thanh toán chính'
      });
    });

    order.hoaDon.tongTienDaNhan += remaining;
    order.hoaDon.daDoiChieu = true;
    order.hoaDon.trangThai = 'Đã thanh toán';
    order.trangThai = 'Hoàn tất';
    order.saiLechNote = '';
    releaseOrderResources(db, order);

    global.JollyStore.saveStore(db);
    return {
      ok: true,
      order,
      tienThoiLai,
      message: `Hoàn tất thanh toán hóa đơn ${order.hoaDon.maHoaDon}!${tienThoiLai > 0 ? ' Tiền thối lại: ' + global.JollyUtils.formatVND(tienThoiLai) : ''}`
    };
  }

  function themMonBoSung(maDon, maMon, soLuong = 1, ghiChuMon = 'Gọi thêm bổ sung') {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!order || !dish) return { ok: false, message: 'Không tìm thấy đơn hoặc món ăn.' };
    if (dish.trangThaiMon === 'Hết món') {
      return { ok: false, message: `Món "${dish.tenMon}" hiện đã hết.` };
    }

    const qty = Math.max(1, Number(soLuong) || 1);
    const amount = dish.donGia * qty;
    order.items.push({
      maChiTiet: `CT-EX-${Date.now()}`,
      maMon: dish.maMon,
      tenMon: `${dish.tenMon} (Bổ sung)`,
      soLuong: qty,
      donGia: dish.donGia,
      ghiChuMon: (ghiChuMon || '').trim()
    });
    order.hoaDon.tongTienCanThu += amount;
    order.hoaDon.trangThai = order.hoaDon.tongTienDaNhan > 0 ? 'Chờ thanh toán bổ sung' : 'Chờ thanh toán';
    if (order.trangThai === 'Hoàn tất') {
      order.trangThai = 'Đang chế biến';
    }

    global.JollyStore.saveStore(db);
    return { ok: true, order, amount, message: `Đã ghi nhận phát sinh ${qty}x ${dish.tenMon} (+${global.JollyUtils.formatVND(amount)}).` };
  }

  function xacNhanThanhToanBoSung(maDon, { soTien, phuongThuc }) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return { ok: false, message: 'Không tìm thấy hóa đơn.' };

    const extraDue = Math.max(0, order.hoaDon.tongTienCanThu - order.hoaDon.tongTienDaNhan);
    const paidAmount = Number(soTien) || 0;
    const method = phuongThuc || 'Tiền mặt';

    if (extraDue === 0) {
      return { ok: false, code: 'A1', message: 'Hóa đơn hiện không có khoản phát sinh nào cần thu thêm.' };
    }
    if (method === 'Tiền mặt' ? paidAmount < extraDue : paidAmount !== extraDue) {
      return {
        ok: false,
        code: 'A1',
        message: method === 'Tiền mặt'
          ? `Tiền mặt nhận được (${global.JollyUtils.formatVND(paidAmount)}) chưa đủ khoản phát sinh cần thu (${global.JollyUtils.formatVND(extraDue)}).`
          : `Số tiền chuyển khoản (${global.JollyUtils.formatVND(paidAmount)}) phải khớp khoản phát sinh cần thu (${global.JollyUtils.formatVND(extraDue)}).`
      };
    }
    const change = method === 'Tiền mặt' ? paidAmount - extraDue : 0;

    const seq = db.nextPaymentSeq || 102;
    db.nextPaymentSeq = seq + 1;
    order.hoaDon.thanhToanLogs.push({
      maThanhToan: `TT-${seq}`,
      maNhanVienThuNgan: db.currentUser?.maNhanVien || 'NV02',
      thoiGianXacNhan: global.JollyUtils.nowString(),
      daXacNhan: true,
      soTienXacNhan: extraDue,
      phuongThuc: method,
      loai: 'Thanh toán bổ sung'
    });

    order.hoaDon.tongTienDaNhan += extraDue;
    order.hoaDon.trangThai = 'Đã thanh toán';
    order.trangThai = 'Hoàn tất';
    releaseOrderResources(db, order);

    global.JollyStore.saveStore(db);
    return {
      ok: true,
      order,
      message: `Đã cộng dồn ${global.JollyUtils.formatVND(extraDue)} và hoàn tất thanh toán hóa đơn ${order.hoaDon.maHoaDon}!${change > 0 ? ' Tiền thối lại: ' + global.JollyUtils.formatVND(change) : ''}`
    };
  }

  global.BillingService = {
    kiemTraHoaDon,
    xoaMonKhoiHoaDon,
    xacNhanThanhToan,
    themMonBoSung,
    xacNhanThanhToanBoSung
  };
})(window);
