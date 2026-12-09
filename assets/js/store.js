// Shared State & Seed Data (localStorage) for all Use Cases (UC01 - UC12)
const STORAGE_KEY = 'jolly_restaurant_db_v1';

function svgDataUri(svg) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
}

const FOOD_ART = {
  mascot: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <circle cx="32" cy="34" r="24" fill="#D6192C"/>
      <ellipse cx="32" cy="38" rx="17" ry="14" fill="#FFFDF7"/>
      <path d="M18 16c0-7 28-7 28 0v6H18z" fill="#FFFFFF" stroke="#D6192C" stroke-width="2"/>
      <circle cx="26" cy="36" r="2.6" fill="#1A1A1A"/>
      <circle cx="38" cy="36" r="2.6" fill="#1A1A1A"/>
      <path d="M25 43c4 4 10 4 14 0" stroke="#D6192C" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="21" cy="40" r="2.5" fill="#FF9AA2"/>
      <circle cx="43" cy="40" r="2.5" fill="#FF9AA2"/>
    </svg>
  `),
  comboCay: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FFF0E5"/>
      <rect x="0" y="0" width="200" height="36" fill="#D6192C"/>
      <circle cx="58" cy="96" r="36" fill="#D6192C"/>
      <circle cx="58" cy="96" r="28" fill="#FDE68A"/>
      <path d="M40 94c10-12 26-10 36 0-8 10-28 10-36 0z" fill="#DC2626"/>
      <circle cx="136" cy="94" r="38" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
      <ellipse cx="128" cy="92" rx="18" ry="11" fill="#E07A22"/>
      <ellipse cx="146" cy="100" rx="16" ry="10" fill="#D9531E"/>
      <rect x="92" y="28" width="24" height="38" rx="4" fill="#FFFFFF" stroke="#D6192C" stroke-width="2"/>
      <rect x="148" y="24" width="24" height="40" rx="4" fill="#FFFFFF" stroke="#D6192C" stroke-width="2"/>
    </svg>
  `),
  comboHitHa: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FFF4E6"/>
      <rect x="0" y="0" width="200" height="34" fill="#D6192C"/>
      <circle cx="72" cy="96" r="36" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
      <ellipse cx="72" cy="96" rx="22" ry="13" fill="#EA580C"/>
      <circle cx="138" cy="98" r="36" fill="#D6192C"/>
      <circle cx="138" cy="98" r="28" fill="#FDE68A"/>
      <path d="M120 96c10-10 26-10 36 0-8 10-28 10-36 0z" fill="#DC2626"/>
      <rect x="132" y="24" width="24" height="38" rx="4" fill="#FFFFFF" stroke="#D6192C" stroke-width="2"/>
    </svg>
  `),
  gaGion: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FFF9EB"/>
      <ellipse cx="100" cy="112" rx="70" ry="22" fill="#E5E7EB"/>
      <ellipse cx="100" cy="108" rx="68" ry="20" fill="#FFFFFF"/>
      <ellipse cx="78" cy="92" rx="26" ry="16" transform="rotate(-12 78 92)" fill="#E08E26"/>
      <ellipse cx="122" cy="92" rx="26" ry="16" transform="rotate(10 122 92)" fill="#D97706"/>
      <ellipse cx="100" cy="74" rx="28" ry="17" fill="#F59E0B"/>
      <circle cx="52" cy="98" r="7" fill="#FEF3C7"/>
      <circle cx="148" cy="98" r="7" fill="#FEF3C7"/>
    </svg>
  `),
  miY: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FFF5F5"/>
      <circle cx="100" cy="84" r="52" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="3"/>
      <circle cx="100" cy="84" r="40" fill="#FDE68A"/>
      <path d="M74 78c14-14 38-14 52 0-12 18-40 18-52 0z" fill="#DC2626"/>
      <circle cx="88" cy="78" r="5" fill="#FCA5A5"/>
      <circle cx="112" cy="80" r="5" fill="#FCA5A5"/>
      <circle cx="100" cy="68" r="5" fill="#FCA5A5"/>
    </svg>
  `),
  gaSotCay: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FFF1F2"/>
      <ellipse cx="100" cy="106" rx="64" ry="22" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
      <ellipse cx="86" cy="88" rx="26" ry="16" fill="#C2410C"/>
      <ellipse cx="118" cy="92" rx="24" ry="15" fill="#DC2626"/>
      <circle cx="96" cy="74" r="4" fill="#FDE68A"/>
      <circle cx="112" cy="78" r="3" fill="#FDE68A"/>
    </svg>
  `),
  khoaiNuoc: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
      <rect width="200" height="150" rx="16" fill="#FEFCE8"/>
      <rect x="44" y="42" width="10" height="50" rx="3" fill="#FACC15"/>
      <rect x="58" y="34" width="10" height="58" rx="3" fill="#EAB308"/>
      <rect x="72" y="40" width="10" height="52" rx="3" fill="#FACC15"/>
      <path d="M38 72h50l-6 46H44z" fill="#D6192C"/>
      <rect x="114" y="42" width="40" height="76" rx="6" fill="#FFFFFF" stroke="#D6192C" stroke-width="3"/>
      <rect x="128" y="18" width="6" height="24" fill="#1A1A1A"/>
      <circle cx="134" cy="80" r="10" fill="#D6192C"/>
    </svg>
  `)
};

function createInitialData() {
  const tables = [];
  for (let i = 1; i <= 46; i++) {
    const code = 'B' + String(i).padStart(2, '0');
    let status = 'Trống';
    if ([2, 5, 8, 12, 19].includes(i)) status = 'Đang phục vụ';
    if ([45, 46].includes(i)) status = 'Ngừng sử dụng';
    tables.push({
      maBan: code,
      tenBan: 'Bàn ' + String(i).padStart(2, '0'),
      khuVuc: i <= 24 ? 'Tầng 1' : 'Tầng 2',
      sucChua: 4,
      trangThaiBan: status
    });
  }

  return {
    currentUser: {
      tenDangNhap: 'khach',
      hoTen: 'Thái Phạm Đức',
      role: 'KhachHang',
      soDienThoai: '0912345678'
    },
    orderContext: {
      hinhThuc: 'Tại quán', // 'Tại quán' | 'Mang về'
      maBan: 'B03',
      soChuong: ''
    },
    categories: [
      { id: 'combo', name: 'Combo Bán Chạy', img: FOOD_ART.comboCay },
      { id: 'gagion', name: 'Gà Giòn Vui Vẻ', img: FOOD_ART.gaGion },
      { id: 'miy', name: 'Mì Ý Jolly', img: FOOD_ART.miY },
      { id: 'gacay', name: 'Gà Sốt Cay', img: FOOD_ART.gaSotCay },
      { id: 'nuoc', name: 'Thức uống & Phụ', img: FOOD_ART.khoaiNuoc }
    ],
    menu: [
      {
        maMon: 'M01',
        tenMon: 'CÀNG CAY CÀNG MÊ',
        moTa: '2 Mì ý sốt cay vừa + 1 Gà Sốt cay + 1 Gà Giòn Vui Vẻ + 2 Nước ngọt',
        danhMuc: 'combo',
        donGia: 157000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: true,
        img: FOOD_ART.comboCay
      },
      {
        maMon: 'M02',
        tenMon: 'MỘT MÌNH HÍT HÀ',
        moTa: '1 Mì ý sốt cay vừa + 1 Gà Sốt cay + 1 Nước ngọt vừa',
        danhMuc: 'combo',
        donGia: 80000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: true,
        img: FOOD_ART.comboHitHa
      },
      {
        maMon: 'M03',
        tenMon: '6 MIẾNG GÀ GIÒN VUI VẺ',
        moTa: '6 miếng Gà Giòn Vui Vẻ + 6 Tương Chua Ngọt chuẩn vị',
        danhMuc: 'gagion',
        donGia: 188000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: FOOD_ART.gaGion
      },
      {
        maMon: 'M04',
        tenMon: '4 MIẾNG GÀ GIÒN VUI VẺ',
        moTa: '4 miếng Gà Giòn Vui Vẻ + 4 Tương Chua Ngọt',
        danhMuc: 'gagion',
        donGia: 126000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: FOOD_ART.gaGion
      },
      {
        maMon: 'M05',
        tenMon: '2 MIẾNG GÀ GIÒN VUI VẺ',
        moTa: '2 miếng Gà Giòn Vui Vẻ + 2 Tương Chua Ngọt',
        danhMuc: 'gagion',
        donGia: 66000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: FOOD_ART.gaGion
      },
      {
        maMon: 'M06',
        tenMon: 'MÌ Ý JOLLY LỚN',
        moTa: 'Mì Ý sốt bò bằm xúc xích đậm đà phô mai',
        danhMuc: 'miy',
        donGia: 45000,
        trangThaiMon: 'Còn món',
        tonKho: 'Sắp hết',
        noiBat: false,
        img: FOOD_ART.miY
      },
      {
        maMon: 'M07',
        tenMon: '2 GÀ SỐT CAY + KHOAI TÂY',
        moTa: '2 miếng Gà Sốt Cay đậm vị + 1 Khoai tây chiên vừa + Pepsi',
        danhMuc: 'gacay',
        donGia: 99000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: FOOD_ART.gaSotCay
      },
      {
        maMon: 'M08',
        tenMon: 'KHOAI TÂY CHIÊN & PEPSI',
        moTa: '1 Khoai tây chiên giòn vừa + 1 Pepsi tươi mát',
        danhMuc: 'nuoc',
        donGia: 35000,
        trangThaiMon: 'Còn món',
        tonKho: 'Đủ',
        noiBat: false,
        img: FOOD_ART.khoaiNuoc
      },
      {
        maMon: 'M09',
        tenMon: 'GÀ GIÒN KHÔNG XƯƠNG (HẾT)',
        moTa: 'Tạm hết nguyên liệu trong ca tối',
        danhMuc: 'gagion',
        donGia: 55000,
        trangThaiMon: 'Hết món',
        tonKho: 'Hết',
        noiBat: false,
        img: FOOD_ART.gaGion
      }
    ],
    tables,
    bells: Array.from({ length: 20 }, (_, idx) => ({
      soChuong: '#' + String(idx + 1).padStart(2, '0'),
      dangDung: idx === 0
    })),
    users: [
      { id: 'KH01', tenDangNhap: 'khach', matKhau: '123456', hoTen: 'Thái Phạm Đức', soDienThoai: '0912345678', vaiTro: 'KhachHang', caLamViec: '-', luong: 0, trangThai: 'Hoạt động' },
      { id: 'NV01', tenDangNhap: 'phucvu', matKhau: '123456', hoTen: 'Nguyễn Hoài Nam', soDienThoai: '0923456789', vaiTro: 'NhanVienPhucVu', caLamViec: 'Ca Sáng (08:00-14:00)', luong: 7500000, trangThai: 'Hoạt động' },
      { id: 'NV02', tenDangNhap: 'thungan', matKhau: '123456', hoTen: 'Nguyễn Hoàng Hiệp', soDienThoai: '0934567890', vaiTro: 'NhanVienThuNgan', caLamViec: 'Ca Chiều (14:00-22:00)', luong: 8200000, trangThai: 'Hoạt động' },
      { id: 'NV03', tenDangNhap: 'quanly', matKhau: '123456', hoTen: 'Nông Duy Thịnh', soDienThoai: '0945678901', vaiTro: 'QuanLy', caLamViec: 'Hành chính', luong: 14500000, trangThai: 'Hoạt động' },
      { id: 'NV04', tenDangNhap: 'dungle', matKhau: '123456', hoTen: 'Lê Đức Anh Dũng', soDienThoai: '0956789012', vaiTro: 'NhanVienPhucVu', caLamViec: 'Ca Chiều (14:00-22:00)', luong: 7500000, trangThai: 'Hoạt động' }
    ],
    cart: [
      { maMon: 'M01', tenMon: 'CÀNG CAY CÀNG MÊ', donGia: 157000, soLuong: 1, ghiChuMon: 'Ít cay', img: FOOD_ART.comboCay }
    ],
    orders: [
      {
        maDon: 'ORD-1024',
        thoiGianTao: '2026-12-09 19:45',
        khachHang: 'Thái Phạm Đức',
        hinhThuc: 'Tại quán',
        maBan: 'B05',
        soChuong: '#01',
        trangThai: 'Đang chế biến', // 'Chờ xác nhận' | 'Đang chế biến' | 'Đã xong' | 'Hoàn tất'
        items: [
          { maMon: 'M02', tenMon: 'MỘT MÌNH HÍT HÀ', soLuong: 1, donGia: 80000, ghiChuMon: 'Không hành' },
          { maMon: 'M08', tenMon: 'KHOAI TÂY CHIÊN & PEPSI', soLuong: 1, donGia: 35000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1024',
          tongTienCanThu: 115000,
          tongTienDaNhan: 0,
          trangThai: 'Chờ thanh toán',
          thanhToanLogs: []
        }
      },
      {
        maDon: 'ORD-1025',
        thoiGianTao: '2026-12-09 20:10',
        khachHang: 'Khách vãng lai',
        hinhThuc: 'Mang về',
        maBan: '',
        soChuong: '',
        trangThai: 'Chờ xác nhận',
        items: [
          { maMon: 'M04', tenMon: '4 MIẾNG GÀ GIÒN VUI VẺ', soLuong: 1, donGia: 126000, ghiChuMon: 'Thêm tương chua ngọt' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1025',
          tongTienCanThu: 126000,
          tongTienDaNhan: 0,
          trangThai: 'Chờ thanh toán',
          thanhToanLogs: []
        }
      },
      {
        maDon: 'ORD-1020',
        thoiGianTao: '2026-12-09 18:15',
        khachHang: 'Minh Anh',
        hinhThuc: 'Tại quán',
        maBan: 'B12',
        soChuong: '',
        trangThai: 'Hoàn tất',
        items: [
          { maMon: 'M03', tenMon: '6 MIẾNG GÀ GIÒN VUI VẺ', soLuong: 1, donGia: 188000, ghiChuMon: '' },
          { maMon: 'M06', tenMon: 'MÌ Ý JOLLY LỚN', soLuong: 2, donGia: 45000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1020',
          tongTienCanThu: 278000,
          tongTienDaNhan: 278000,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            { thoiGian: '2026-12-09 18:55', soTien: 100000, phuongThuc: 'Tiền mặt', loai: 'Thanh toán chính' },
            { thoiGian: '2026-12-09 18:56', soTien: 178000, phuongThuc: 'Chuyển khoản QR', loai: 'Thanh toán chính' }
          ]
        }
      },
      {
        maDon: 'ORD-1018',
        thoiGianTao: '2026-12-08 19:30',
        khachHang: 'Hoàng Long',
        hinhThuc: 'Tại quán',
        maBan: 'B08',
        soChuong: '',
        trangThai: 'Hoàn tất',
        items: [
          { maMon: 'M01', tenMon: 'CÀNG CAY CÀNG MÊ', soLuong: 2, donGia: 157000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1018',
          tongTienCanThu: 314000,
          tongTienDaNhan: 314000,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            { thoiGian: '2026-12-08 20:05', soTien: 314000, phuongThuc: 'Chuyển khoản QR', loai: 'Thanh toán chính' }
          ]
        }
      },
      {
        maDon: 'ORD-1015',
        thoiGianTao: '2026-12-07 12:10',
        khachHang: 'Thu Thảo',
        hinhThuc: 'Mang về',
        maBan: '',
        soChuong: '#05',
        trangThai: 'Hoàn tất',
        items: [
          { maMon: 'M07', tenMon: '2 GÀ SỐT CAY + KHOAI TÂY', soLuong: 2, donGia: 99000, ghiChuMon: '' }
        ],
        hoaDon: {
          maHoaDon: 'HD-1015',
          tongTienCanThu: 198000,
          tongTienDaNhan: 198000,
          trangThai: 'Đã thanh toán',
          thanhToanLogs: [
            { thoiGian: '2026-12-07 12:25', soTien: 198000, phuongThuc: 'Tiền mặt', loai: 'Thanh toán chính' }
          ]
        }
      }
    ]
  };
}

function getStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createInitialData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw);
  } catch {
    const seed = createInitialData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveStore(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function resetStore() {
  const seed = createInitialData();
  saveStore(seed);
  return seed;
}

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

function nowString() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function showToast(msg) {
  let el = document.getElementById('globalToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'globalToast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function renderRoleBar(activePage) {
  const bar = document.getElementById('roleBar');
  if (!bar) return;
  const db = getStore();
  const userLabel = db.currentUser ? `${db.currentUser.hoTen} (${db.currentUser.role})` : 'Chưa đăng nhập';
  bar.innerHTML = `
    <div class="role-bar__left">
      <span class="role-bar__badge">DEMO NHÓM 2</span>
      <span>Tài khoản: <strong>${userLabel}</strong></span>
    </div>
    <div class="role-bar__links">
      <a href="index.html" class="role-link ${activePage === 'customer' ? 'active' : ''}">Khách hàng (UC03-05)</a>
      <a href="staff.html" class="role-link ${activePage === 'staff' ? 'active' : ''}">Phục vụ & Thu ngân (UC06-08)</a>
      <a href="admin.html" class="role-link ${activePage === 'admin' ? 'active' : ''}">Quản lý (UC09-12)</a>
      <a href="auth.html" class="role-link ${activePage === 'auth' ? 'active' : ''}">Đăng nhập/ĐK (UC01-02)</a>
    </div>
  `;
}
