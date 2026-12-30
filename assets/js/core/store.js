(function (global) {
  const STORAGE_KEY = 'jollibee_nhom2_db_v3';
  const AUTH_SECURITY_KEY = 'jollibee_auth_security_v3';
  const LEGACY_STORAGE_KEY = ['jolly', 'pos_nhom2_db_v3'].join('');
  const LEGACY_AUTH_SECURITY_KEY = ['jolly', 'pos_auth_security_v3'].join('');

  function formatDateISO(date) {
    const pad = n => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function formatDateTime(date) {
    const pad = n => String(n).padStart(2, '0');
    return `${formatDateISO(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function daysAgo(n, timeStr) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return `${formatDateISO(d)} ${timeStr}`;
  }

  function buildSeedData() {
    const art = global.JollyArt || {};

    const tables = [];
    for (let i = 1; i <= 46; i++) {
      const num = String(i).padStart(2, '0');
      const code = `B${num}`;
      let trangThaiBan = 'Trống';
      if ([2, 5, 8, 12, 19].includes(i)) trangThaiBan = 'Đang phục vụ';
      if ([45, 46].includes(i)) trangThaiBan = 'Ngừng sử dụng';

      tables.push({
        maBan: code,
        tenBan: `Bàn ${num}`,
        khuVuc: i <= 24 ? 'Tầng 1' : 'Tầng 2',
        sucChua: 4,
        trangThaiBan
      });
    }

    const bells = Array.from({ length: 20 }, (_, idx) => ({
      soChuong: '#' + String(idx + 1).padStart(2, '0'),
      dangDung: [0, 3].includes(idx)
    }));

    const categories = [
      { id: 'combo', name: 'Combo Bán Chạy', img: art.comboCay },
      { id: 'gagion', name: 'Gà Giòn Vui Vẻ', img: art.gaGion },
      { id: 'miy', name: 'Mì Ý Jolly', img: art.miY },
      { id: 'gacay', name: 'Gà Sốt Cay', img: art.gaSotCay },
      { id: 'burger', name: 'Burger & Cơm', img: art.burger },
      { id: 'nuoc', name: 'Khoai & Nước', img: art.khoaiNuoc }
    ];

    const menu = [
      {
        maMon: 'M01',
        tenMon: 'Combo Càng Cay Càng Mê',
        moTa: '2 Mì Ý sốt cay vừa, 1 Gà Sốt Cay, 1 Gà Giòn Vui Vẻ và 2 Pepsi tươi mát.',
        danhMuc: 'combo',
        donGia: 157000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: true,
        img: 'assets/images/01.png'
      },
      {
        maMon: 'M02',
        tenMon: 'Combo Một Mình Hít Hà',
        moTa: '1 Mì Ý Jolly sốt bò bằm, 1 miếng Gà Sốt Cay và 1 Pepsi vừa.',
        danhMuc: 'combo',
        donGia: 80000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: true,
        img: 'assets/images/02.png'
      },
      {
        maMon: 'M03',
        tenMon: '6 Miếng Gà Giòn Vui Vẻ',
        moTa: '6 miếng gà tẩm bột chiên giòn rụm kèm 6 sốt chấm chua ngọt đặc trưng.',
        danhMuc: 'gagion',
        donGia: 188000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: true,
        img: 'assets/images/03.png'
      },
      {
        maMon: 'M04',
        tenMon: '4 Miếng Gà Giòn Vui Vẻ',
        moTa: '4 miếng Gà Giòn Vui Vẻ nóng hổi, phù hợp nhóm 2–3 người.',
        danhMuc: 'gagion',
        donGia: 126000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/04.png'
      },
      {
        maMon: 'M05',
        tenMon: '2 Miếng Gà Giòn Vui Vẻ',
        moTa: '2 miếng Gà Giòn Vui Vẻ kèm tương chua ngọt chuẩn vị Jollibee.',
        danhMuc: 'gagion',
        donGia: 66000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/05.png'
      },
      {
        maMon: 'M06',
        tenMon: 'Mì Ý Jolly Lớn',
        moTa: 'Mì Ý sốt bò bằm đậm đà, xúc xích cắt lát và phô mai bào thơm béo.',
        danhMuc: 'miy',
        donGia: 45000,
        trangThaiMon: 'Còn món',
        tonKho: 'Sắp hết',
        noiBat: true,
        img: 'assets/images/06.png'
      },
      {
        maMon: 'M07',
        tenMon: '2 Gà Sốt Cay & Khoai Tây',
        moTa: '2 miếng Gà Sốt Cay đậm vị cay nồng kèm khoai tây chiên vừa và Pepsi.',
        danhMuc: 'gacay',
        donGia: 99000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/07.png'
      },
      {
        maMon: 'M08',
        tenMon: 'Burger Gà Giòn Phô Mai',
        moTa: 'Bánh mì mềm kẹp phi lê gà giòn, rau xà lách tươi và lát phô mai cheddar.',
        danhMuc: 'burger',
        donGia: 52000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/08.png'
      },
      {
        maMon: 'M09',
        tenMon: 'Khoai tây lắc vị BBQ lớn',
        moTa: 'Khoai tây chiên cỡ lớn lắc đều với bột gia vị BBQ thơm đậm đà.',
        danhMuc: 'nuoc',
        donGia: 35000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/09.png'
      },
      {
        maMon: 'M10',
        tenMon: 'Nước ép xoài đào',
        moTa: 'Nước ép xoài đào mát lạnh, vị ngọt dịu và thơm trái cây.',
        danhMuc: 'nuoc',
        donGia: 55000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: 'assets/images/10.png'
      }
    ];

    const users = [
      {
        maNguoiDung: 'ND01',
        maKhachHang: 'KH01',
        maNhanVien: null,
        tenDangNhap: 'khach',
        matKhau: '123456',
        hoTen: 'Phạm Đức Thái',
        soDienThoai: '0912345678',
        vaiTro: 'KhachHang',
        caLamViec: '-',
        luong: 0,
        trangThai: 'Hoạt động'
      },
      {
        maNguoiDung: 'ND02',
        maKhachHang: null,
        maNhanVien: 'NV01',
        tenDangNhap: 'phucvu',
        matKhau: '123456',
        hoTen: 'Nguyễn Hoài Nam',
        soDienThoai: '0923456789',
        vaiTro: 'NhanVienPhucVu',
        caLamViec: 'Ca Sáng (08:00 - 14:00)',
        luong: 7800000,
        trangThai: 'Hoạt động'
      },
      {
        maNguoiDung: 'ND03',
        maKhachHang: null,
        maNhanVien: 'NV02',
        tenDangNhap: 'thungan',
        matKhau: '123456',
        hoTen: 'Nguyễn Hoàng Hiệp',
        soDienThoai: '0934567890',
        vaiTro: 'NhanVienThuNgan',
        caLamViec: 'Ca Chiều (14:00 - 22:00)',
        luong: 8500000,
        trangThai: 'Hoạt động'
      },
      {
        maNguoiDung: 'ND04',
        maKhachHang: null,
        maNhanVien: 'NV03',
        tenDangNhap: 'quanly',
        matKhau: '123456',
        hoTen: 'Nông Duy Thịnh',
        soDienThoai: '0945678901',
        vaiTro: 'QuanLy',
        caLamViec: 'Toàn thời gian (08:00 - 17:30)',
        luong: 15000000,
        trangThai: 'Hoạt động'
      },
      {
        maNguoiDung: 'ND05',
        maKhachHang: null,
        maNhanVien: 'NV04',
        tenDangNhap: 'dungle',
        matKhau: '123456',
        hoTen: 'Lê Đức Anh Dũng',
        soDienThoai: '0956789012',
        vaiTro: 'NhanVienPhucVu',
        caLamViec: 'Ca Chiều (14:00 - 22:00)',
        luong: 7800000,
        trangThai: 'Hoạt động'
      }
    ];

    const orders = [
      {
        maDon: 'ORD-1025',
        thoiGianTao: daysAgo(0, '19:15'),
        maKhachHang: 'KH01',
        khachHang: 'Phạm Đức Thái',
        maNhanVienPhucVu: 'NV01',
        hinhThuc: 'Tại quán',
        maBan: 'B05',
        soChuong: '#01',
        trangThai: 'Đang chế biến',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-1', maMon: 'M02', tenMon: 'Combo Một Mình Hít Hà', soLuong: 1, donGia: 80000, ghiChuMon: 'Ít cay, không hành' },
          { maChiTiet: 'CT-2', maMon: 'M09', tenMon: 'Khoai Tây Chiên & Pepsi', soLuong: 1, donGia: 35000, ghiChuMon: 'Ít đá' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1025',
          ngayLap: daysAgo(0, '19:15'),
          tongTienCanThu: 115000,
          tongTienDaNhan: 0,
          daDoiChieu: false,
          trangThai: 'Chờ thanh toán',
          thanhToanLogs: []
        }
      },
      {
        maDon: 'ORD-1026',
        thoiGianTao: daysAgo(0, '19:40'),
        maKhachHang: null,
        khachHang: 'Khách vãng lai (Quầy)',
        maNhanVienPhucVu: 'NV04',
        hinhThuc: 'Mang về',
        maBan: '',
        soChuong: '#04',
        trangThai: 'Chờ xác nhận',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-3', maMon: 'M04', tenMon: '4 Miếng Gà Giòn Vui Vẻ', soLuong: 1, donGia: 126000, ghiChuMon: 'Thêm 2 gói tương chua ngọt' },
          { maChiTiet: 'CT-4', maMon: 'M10', tenMon: 'Gà Giòn Không Xương (Tạm hết)', soLuong: 1, donGia: 55000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1026',
          ngayLap: daysAgo(0, '19:40'),
          tongTienCanThu: 181000,
          tongTienDaNhan: 0,
          daDoiChieu: false,
          trangThai: 'Chờ thanh toán',
          thanhToanLogs: []
        }
      },
      {
        maDon: 'ORD-1024',
        thoiGianTao: daysAgo(0, '18:05'),
        maKhachHang: null,
        khachHang: 'Trần Minh Anh',
        maNhanVienPhucVu: 'NV01',
        hinhThuc: 'Tại quán',
        maBan: 'B12',
        soChuong: '',
        trangThai: 'Đã xong',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-5', maMon: 'M01', tenMon: 'Combo Càng Cay Càng Mê', soLuong: 1, donGia: 157000, ghiChuMon: '' },
          { maChiTiet: 'CT-6', maMon: 'M06', tenMon: 'Mì Ý Jolly Lớn', soLuong: 1, donGia: 45000, ghiChuMon: 'Thêm phô mai' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1024',
          ngayLap: daysAgo(0, '18:05'),
          tongTienCanThu: 202000,
          tongTienDaNhan: 157000,
          daDoiChieu: true,
          trangThai: 'Chờ thanh toán bổ sung',
          thanhToanLogs: [
            {
              maThanhToan: 'TT-101',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(0, '18:18'),
              daXacNhan: true,
              soTienXacNhan: 157000,
              phuongThuc: 'Chuyển khoản QR',
              loai: 'Thanh toán chính'
            }
          ]
        }
      },
      {
        maDon: 'ORD-1022',
        thoiGianTao: daysAgo(0, '12:20'),
        maKhachHang: 'KH01',
        khachHang: 'Phạm Đức Thái',
        maNhanVienPhucVu: 'NV01',
        hinhThuc: 'Tại quán',
        maBan: '',
        soChuong: '',
        trangThai: 'Hoàn tất',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-7', maMon: 'M03', tenMon: '6 Miếng Gà Giòn Vui Vẻ', soLuong: 1, donGia: 188000, ghiChuMon: '' },
          { maChiTiet: 'CT-8', maMon: 'M06', tenMon: 'Mì Ý Jolly Lớn', soLuong: 2, donGia: 45000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1022',
          ngayLap: daysAgo(0, '12:20'),
          tongTienCanThu: 278000,
          tongTienDaNhan: 278000,
          daDoiChieu: true,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            {
              maThanhToan: 'TT-099',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(0, '12:55'),
              daXacNhan: true,
              soTienXacNhan: 100000,
              phuongThuc: 'Tiền mặt',
              loai: 'Thanh toán chính'
            },
            {
              maThanhToan: 'TT-100',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(0, '12:55'),
              daXacNhan: true,
              soTienXacNhan: 178000,
              phuongThuc: 'Chuyển khoản QR',
              loai: 'Thanh toán chính'
            }
          ]
        }
      },
      {
        maDon: 'ORD-1019',
        thoiGianTao: daysAgo(1, '19:10'),
        maKhachHang: null,
        khachHang: 'Nguyễn Hoàng Long',
        maNhanVienPhucVu: 'NV04',
        hinhThuc: 'Tại quán',
        maBan: '',
        soChuong: '',
        trangThai: 'Hoàn tất',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-9', maMon: 'M01', tenMon: 'Combo Càng Cay Càng Mê', soLuong: 2, donGia: 157000, ghiChuMon: '' },
          { maChiTiet: 'CT-10', maMon: 'M08', tenMon: 'Burger Gà Giòn Phô Mai', soLuong: 1, donGia: 52000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1019',
          ngayLap: daysAgo(1, '19:10'),
          tongTienCanThu: 366000,
          tongTienDaNhan: 366000,
          daDoiChieu: true,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            {
              maThanhToan: 'TT-096',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(1, '19:48'),
              daXacNhan: true,
              soTienXacNhan: 366000,
              phuongThuc: 'Chuyển khoản QR',
              loai: 'Thanh toán chính'
            }
          ]
        }
      },
      {
        maDon: 'ORD-1017',
        thoiGianTao: daysAgo(2, '12:40'),
        maKhachHang: null,
        khachHang: 'Lê Thu Thảo',
        maNhanVienPhucVu: 'NV01',
        hinhThuc: 'Mang về',
        maBan: '',
        soChuong: '',
        trangThai: 'Hoàn tất',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-11', maMon: 'M07', tenMon: '2 Gà Sốt Cay & Khoai Tây', soLuong: 2, donGia: 99000, ghiChuMon: '' },
          { maChiTiet: 'CT-12', maMon: 'M09', tenMon: 'Khoai Tây Chiên & Pepsi', soLuong: 2, donGia: 35000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1017',
          ngayLap: daysAgo(2, '12:40'),
          tongTienCanThu: 268000,
          tongTienDaNhan: 268000,
          daDoiChieu: true,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            {
              maThanhToan: 'TT-091',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(2, '12:55'),
              daXacNhan: true,
              soTienXacNhan: 268000,
              phuongThuc: 'Tiền mặt',
              loai: 'Thanh toán chính'
            }
          ]
        }
      },
      {
        maDon: 'ORD-1014',
        thoiGianTao: daysAgo(3, '18:30'),
        maKhachHang: null,
        khachHang: 'Đỗ Quốc Khánh',
        maNhanVienPhucVu: 'NV04',
        hinhThuc: 'Tại quán',
        maBan: '',
        soChuong: '',
        trangThai: 'Hoàn tất',
        saiLechNote: '',
        items: [
          { maChiTiet: 'CT-13', maMon: 'M03', tenMon: '6 Miếng Gà Giòn Vui Vẻ', soLuong: 2, donGia: 188000, ghiChuMon: '' },
          { maChiTiet: 'CT-14', maMon: 'M02', tenMon: 'Combo Một Mình Hít Hà', soLuong: 1, donGia: 80000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1014',
          ngayLap: daysAgo(3, '18:30'),
          tongTienCanThu: 456000,
          tongTienDaNhan: 456000,
          daDoiChieu: true,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            {
              maThanhToan: 'TT-087',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(3, '19:15'),
              daXacNhan: true,
              soTienXacNhan: 200000,
              phuongThuc: 'Tiền mặt',
              loai: 'Thanh toán chính'
            },
            {
              maThanhToan: 'TT-088',
              maNhanVienThuNgan: 'NV02',
              thoiGianXacNhan: daysAgo(3, '19:16'),
              daXacNhan: true,
              soTienXacNhan: 256000,
              phuongThuc: 'Chuyển khoản QR',
              loai: 'Thanh toán chính'
            }
          ]
        }
      }
    ];

    return {
      restaurant: {
        tenNhaHang: 'Jollibee — Jollibee Flagship',
        isOpen: true,
        gioMoCua: '08:00 - 22:00'
      },
      currentUser: {
        maNguoiDung: 'ND01',
        maKhachHang: 'KH01',
        maNhanVien: null,
        tenDangNhap: 'khach',
        hoTen: 'Phạm Đức Thái',
        soDienThoai: '0912345678',
        vaiTro: 'KhachHang'
      },
      orderContext: {
        hinhThuc: 'Tại quán',
        maBan: 'B03'
      },
      cart: [
        {
          maMon: 'M01',
          tenMon: 'Combo Càng Cay Càng Mê',
          donGia: 157000,
          soLuong: 1,
          ghiChuMon: 'Ít cay',
          img: 'assets/images/01.png'
        }
      ],
      categories,
      menu,
      tables,
      bells,
      users,
      orders,
      nextOrderSeq: 1027,
      nextPaymentSeq: 102
    };
  }

  function getStore() {
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    const raw = currentRaw || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!currentRaw) localStorage.setItem(STORAGE_KEY, raw);
      if (!parsed || !Array.isArray(parsed.tables) || !Array.isArray(parsed.menu)) {
        throw new Error('Invalid store schema');
      }
      const art = global.JollyArt || {};
      const defaultPhotos = {
        M01: art.comboCay, M02: art.comboHitHa, M03: art.gaGion, M04: art.gaGion,
        M05: art.gaGion, M06: art.miY, M07: art.gaSotCay, M08: art.burger,
        M09: art.khoaiNuoc, M10: art.gaGion
      };
      let changed = false;
      parsed.menu.forEach(item => {
        if (defaultPhotos[item.maMon] && item.img === defaultPhotos[item.maMon]) {
          item.img = `assets/images/${item.maMon.slice(1).padStart(2, '0')}.png`;
          changed = true;
        }
      });
      const currentMenu = new Map(parsed.menu.map(item => [item.maMon, item]));
      (parsed.cart || []).forEach(item => {
        if (defaultPhotos[item.maMon] && item.img === defaultPhotos[item.maMon]) {
          item.img = currentMenu.get(item.maMon)?.img || item.img;
          changed = true;
        }
      });
      const fries = parsed.menu.find(item => item.maMon === 'M09');
      if (fries?.tenMon === 'Khoai Tây Chiên & Pepsi') {
        fries.tenMon = 'Khoai tây lắc vị BBQ lớn';
        fries.moTa = 'Khoai tây chiên cỡ lớn lắc đều với bột gia vị BBQ thơm đậm đà.';
        changed = true;
      }
      const juice = parsed.menu.find(item => item.maMon === 'M10');
      if (juice?.tenMon === 'Gà Giòn Không Xương (Tạm hết)') {
        juice.tenMon = 'Nước ép xoài đào';
        juice.moTa = 'Nước ép xoài đào mát lạnh, vị ngọt dịu và thơm trái cây.';
        juice.danhMuc = 'nuoc';
        juice.trangThaiMon = 'Còn món';
        juice.tonKho = 'Đủ';
        changed = true;
      }
      if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      return parsed;
    } catch {
      const seed = buildSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
  }

  function saveStore(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function resetStore() {
    const seed = buildSeedData();
    saveStore(seed);
    localStorage.removeItem(AUTH_SECURITY_KEY);
    localStorage.removeItem(LEGACY_AUTH_SECURITY_KEY);
    return seed;
  }

  function getAuthSecurity() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_SECURITY_KEY) || localStorage.getItem(LEGACY_AUTH_SECURITY_KEY)) || { fails: 0, lockUntil: 0 };
    } catch {
      return { fails: 0, lockUntil: 0 };
    }
  }

  function saveAuthSecurity(sec) {
    localStorage.setItem(AUTH_SECURITY_KEY, JSON.stringify(sec));
  }

  global.JollyStore = {
    STORAGE_KEY,
    getStore,
    saveStore,
    resetStore,
    getAuthSecurity,
    saveAuthSecurity,
    formatDateISO,
    formatDateTime
  };
})(window);
