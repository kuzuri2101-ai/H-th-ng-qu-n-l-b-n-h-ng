(function (global) {
  function setOrderContext(patch) {
    const db = global.JollyStore.getStore();
    db.orderContext = { ...db.orderContext, ...patch };
    global.JollyStore.saveStore(db);
    return db.orderContext;
  }

  function addToCart(maMon, soLuong = 1, ghiChuMon = '') {
    const db = global.JollyStore.getStore();
    const dish = db.menu.find(m => m.maMon === maMon);
    if (!dish) return { ok: false, message: 'Không tìm thấy món ăn.' };
    if (dish.trangThaiMon === 'Hết món' || dish.tonKho === 'Hết') {
      return { ok: false, message: `Món "${dish.tenMon}" đã hết. Vui lòng chọn món khác.` };
    }

    const note = (ghiChuMon || '').trim();
    const qty = Math.max(1, Number(soLuong) || 1);
    const existing = db.cart.find(c => c.maMon === maMon && (c.ghiChuMon || '') === note);
    if (existing) {
      existing.soLuong += qty;
    } else {
      db.cart.push({
        maMon: dish.maMon,
        tenMon: dish.tenMon,
        donGia: dish.donGia,
        soLuong: qty,
        ghiChuMon: note,
        img: dish.img
      });
    }

    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã thêm ${qty}x ${dish.tenMon} vào đơn gọi món.` };
  }

  function updateCartItem(index, { soLuong, ghiChuMon }) {
    const db = global.JollyStore.getStore();
    const item = db.cart[index];
    if (!item) return { ok: false, message: 'Món không tồn tại trong giỏ.' };

    if (typeof soLuong === 'number') {
      if (soLuong <= 0) {
        db.cart.splice(index, 1);
      } else {
        item.soLuong = soLuong;
      }
    }
    if (typeof ghiChuMon === 'string' && db.cart[index]) {
      db.cart[index].ghiChuMon = ghiChuMon.trim();
    }

    global.JollyStore.saveStore(db);
    return { ok: true, isEmpty: db.cart.length === 0 };
  }

  function removeCartItem(index) {
    const db = global.JollyStore.getStore();
    db.cart.splice(index, 1);
    global.JollyStore.saveStore(db);
    return { ok: true, isEmpty: db.cart.length === 0 };
  }

  function clearCart() {
    const db = global.JollyStore.getStore();
    db.cart = [];
    global.JollyStore.saveStore(db);
    return { ok: true };
  }

  function submitCustomerOrder() {
    const db = global.JollyStore.getStore();
    if (!db.restaurant.isOpen) {
      return { ok: false, code: 'CLOSED', message: 'Nhà hàng hiện đang ở trạng thái chưa mở cửa.' };
    }
    if (!db.currentUser) {
      return { ok: false, code: 'AUTH_REQUIRED', message: 'Vui lòng đăng nhập để xác nhận gửi đơn gọi món (UC02).' };
    }
    if (!db.cart.length) {
      return { ok: false, code: 'EMPTY', message: 'Danh sách món đang trống. Vui lòng chọn ít nhất 1 món.' };
    }

    const seq = db.nextOrderSeq || (1027 + db.orders.length);
    db.nextOrderSeq = seq + 1;
    const maDon = `ORD-${seq}`;
    const maHoaDon = `HD-${seq}`;
    const now = global.JollyUtils.nowString();

    const items = db.cart.map((c, idx) => ({
      maChiTiet: `CT-${seq}-${idx + 1}`,
      maMon: c.maMon,
      tenMon: c.tenMon,
      soLuong: c.soLuong,
      donGia: c.donGia,
      ghiChuMon: c.ghiChuMon || ''
    }));
    const total = items.reduce((sum, i) => sum + i.soLuong * i.donGia, 0);

    let assignedTable = '';
    if (db.orderContext.hinhThuc === 'Tại quán' && db.orderContext.maBan) {
      const tbl = db.tables.find(t => t.maBan === db.orderContext.maBan);
      if (tbl && tbl.trangThaiBan === 'Trống') {
        tbl.trangThaiBan = 'Đang phục vụ';
        assignedTable = tbl.maBan;
      }
    }

    const order = {
      maDon,
      thoiGianTao: now,
      maKhachHang: db.currentUser.maKhachHang || null,
      khachHang: db.currentUser.hoTen,
      maNhanVienPhucVu: null,
      hinhThuc: db.orderContext.hinhThuc || 'Tại quán',
      maBan: assignedTable,
      soChuong: '',
      trangThai: 'Chờ xác nhận',
      saiLechNote: '',
      items,
      hoaDon: {
        maHoaDon,
        ngayLap: now,
        tongTienCanThu: total,
        tongTienDaNhan: 0,
        daDoiChieu: false,
        trangThai: 'Chờ thanh toán',
        thanhToanLogs: []
      }
    };

    db.orders.unshift(order);
    db.cart = [];
    global.JollyStore.saveStore(db);
    return { ok: true, order, message: `Đã gửi đơn ${maDon} thành công! Nhân viên phục vụ đang tiếp nhận.` };
  }

  function taoDonTaiQuay({ khachHang, hinhThuc, maBan, soChuong, items }) {
    const db = global.JollyStore.getStore();
    if (!items || !items.length) {
      return { ok: false, message: 'Vui lòng chọn ít nhất một món cho đơn hàng.' };
    }

    if (maBan) {
      const tbl = db.tables.find(t => t.maBan === maBan);
      if (!tbl || tbl.trangThaiBan !== 'Trống') {
        return {
          ok: false,
          code: 'A1',
          message: `Bàn ${maBan} đang ở trạng thái "${tbl ? tbl.trangThaiBan : 'Không hợp lệ'}". Vui lòng chọn bàn trống khác hoặc gán số chuông chờ.`
        };
      }
    }

    if (soChuong) {
      const bell = db.bells.find(b => b.soChuong === soChuong);
      if (!bell || bell.dangDung) {
        return { ok: false, code: 'A1', message: `Chuông ${soChuong} hiện đang được sử dụng. Vui lòng chọn số chuông khác.` };
      }
    }

    const seq = db.nextOrderSeq || (1027 + db.orders.length);
    db.nextOrderSeq = seq + 1;
    const maDon = `ORD-${seq}`;
    const maHoaDon = `HD-${seq}`;
    const now = global.JollyUtils.nowString();

    const detailItems = items.map((it, idx) => ({
      maChiTiet: `CT-${seq}-${idx + 1}`,
      maMon: it.maMon,
      tenMon: it.tenMon,
      soLuong: Number(it.soLuong) || 1,
      donGia: Number(it.donGia) || 0,
      ghiChuMon: (it.ghiChuMon || '').trim()
    }));

    const total = detailItems.reduce((s, i) => s + i.soLuong * i.donGia, 0);

    if (maBan) {
      const tbl = db.tables.find(t => t.maBan === maBan);
      if (tbl) tbl.trangThaiBan = 'Đang phục vụ';
    }
    if (soChuong) {
      const bell = db.bells.find(b => b.soChuong === soChuong);
      if (bell) bell.dangDung = true;
    }

    const order = {
      maDon,
      thoiGianTao: now,
      maKhachHang: null,
      khachHang: (khachHang || '').trim() || 'Khách tại quầy',
      maNhanVienPhucVu: db.currentUser?.maNhanVien || 'NV01',
      hinhThuc: hinhThuc || 'Tại quán',
      maBan: maBan || '',
      soChuong: soChuong || '',
      trangThai: 'Chờ xác nhận',
      saiLechNote: '',
      items: detailItems,
      hoaDon: {
        maHoaDon,
        ngayLap: now,
        tongTienCanThu: total,
        tongTienDaNhan: 0,
        daDoiChieu: false,
        trangThai: 'Chờ thanh toán',
        thanhToanLogs: []
      }
    };

    db.orders.unshift(order);
    global.JollyStore.saveStore(db);
    return { ok: true, order, message: `Đã ghi nhận đơn ${maDon} và đẩy vào danh sách điều phối.` };
  }

  function ganBanVaChuong(maDon, { maBan, soChuong }) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return { ok: false, message: 'Không tìm thấy đơn hàng.' };

    const targetTable = maBan || '';
    const targetBell = soChuong || '';

    if (targetTable && targetTable !== order.maBan) {
      const tbl = db.tables.find(t => t.maBan === targetTable);
      if (!tbl || tbl.trangThaiBan !== 'Trống') {
        return {
          ok: false,
          code: 'A1',
          message: `Bàn ${targetTable} đang ở trạng thái "${tbl ? tbl.trangThaiBan : 'không khả dụng'}". Vui lòng chọn bàn trống khác hoặc chuyển sang gán số chuông chờ.`
        };
      }
    }

    if (targetBell && targetBell !== order.soChuong) {
      const bell = db.bells.find(b => b.soChuong === targetBell);
      if (!bell || bell.dangDung) {
        return { ok: false, code: 'A1', message: `Chuông ${targetBell} đang được sử dụng bởi đơn khác.` };
      }
    }

    if (order.maBan && order.maBan !== targetTable) {
      const oldT = db.tables.find(t => t.maBan === order.maBan);
      if (oldT && oldT.trangThaiBan === 'Đang phục vụ') oldT.trangThaiBan = 'Trống';
    }
    if (targetTable) {
      const newT = db.tables.find(t => t.maBan === targetTable);
      if (newT) newT.trangThaiBan = 'Đang phục vụ';
    }
    order.maBan = targetTable;

    if (order.soChuong && order.soChuong !== targetBell) {
      const oldB = db.bells.find(b => b.soChuong === order.soChuong);
      if (oldB) oldB.dangDung = false;
    }
    if (targetBell) {
      const newB = db.bells.find(b => b.soChuong === targetBell);
      if (newB) newB.dangDung = true;
    }
    order.soChuong = targetBell;
    if (!order.maNhanVienPhucVu) {
      order.maNhanVienPhucVu = db.currentUser?.maNhanVien || 'NV01';
    }

    global.JollyStore.saveStore(db);
    return {
      ok: true,
      order,
      message: `Đã cập nhật đơn ${maDon}: Bàn ${targetTable || 'Chưa gán'} • Chuông ${targetBell || 'Không'}.`
    };
  }

  function loaiBoMonKhoiDon(maDon, itemIndex) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order || !order.items[itemIndex]) return { ok: false, message: 'Không tìm thấy món cần loại bỏ.' };

    const removed = order.items.splice(itemIndex, 1)[0];
    order.hoaDon.tongTienCanThu = order.items.reduce((s, i) => s + i.soLuong * i.donGia, 0);
    if (order.saiLechNote) order.saiLechNote = '';

    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã loại bỏ "${removed.tenMon}" khỏi đơn ${maDon} và cập nhật lại hóa đơn.` };
  }

  function capNhatTrangThaiDon(maDon, status) {
    const db = global.JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (!order) return { ok: false, message: 'Không tìm thấy đơn hàng.' };

    if (!order.items.length) {
      return { ok: false, message: 'Đơn không còn món nào. Vui lòng hủy đơn thay vì xác nhận.' };
    }

    if (status === 'Đang chế biến') {
      const unavailable = order.items.filter(it => {
        const ref = db.menu.find(m => m.maMon === it.maMon);
        return ref && (ref.trangThaiMon === 'Hết món' || ref.tonKho === 'Hết');
      });
      if (unavailable.length > 0) {
        return {
          ok: false,
          message: `Đơn còn ${unavailable.length} món đã hết (${unavailable.map(x => x.tenMon).join(', ')}). Hãy loại bỏ món hết trước khi xác nhận.`
        };
      }
    }

    order.trangThai = status;
    order.saiLechNote = '';
    if (!order.maNhanVienPhucVu) {
      order.maNhanVienPhucVu = db.currentUser?.maNhanVien || 'NV01';
    }
    global.JollyStore.saveStore(db);

    const extraMsg = status === 'Đã xong' && order.soChuong
      ? ` Đã kích hoạt báo chuông ${order.soChuong}!`
      : '';
    return { ok: true, order, message: `Đơn ${maDon} chuyển sang trạng thái "${status}".${extraMsg}` };
  }

  function huyDon(maDon) {
    const db = global.JollyStore.getStore();
    const idx = db.orders.findIndex(o => o.maDon === maDon);
    if (idx === -1) return { ok: false, message: 'Không tìm thấy đơn hàng.' };

    const order = db.orders[idx];
    if (order.hoaDon.tongTienDaNhan > 0) {
      return { ok: false, message: 'Không thể hủy đơn đã phát sinh giao dịch thu tiền.' };
    }

    if (order.maBan) {
      const tbl = db.tables.find(t => t.maBan === order.maBan);
      if (tbl && tbl.trangThaiBan === 'Đang phục vụ') tbl.trangThaiBan = 'Trống';
    }
    if (order.soChuong) {
      const bell = db.bells.find(b => b.soChuong === order.soChuong);
      if (bell) bell.dangDung = false;
    }

    db.orders.splice(idx, 1);
    global.JollyStore.saveStore(db);
    return { ok: true, message: `Đã hủy đơn ${maDon} và giải phóng bàn/chuông (UC07 - Ngoại lệ A1).` };
  }

  global.OrderService = {
    setOrderContext,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    submitCustomerOrder,
    taoDonTaiQuay,
    ganBanVaChuong,
    loaiBoMonKhoiDon,
    capNhatTrangThaiDon,
    huyDon
  };
})(window);
