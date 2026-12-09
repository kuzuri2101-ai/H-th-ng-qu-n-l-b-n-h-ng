# JollyPOS — Hệ thống Quản lý Bán hàng Nhà hàng

> **Đồ án môn Phân tích & Thiết kế Hệ thống — Nhóm 2 (KHMT K24A)**  
> Tài liệu đặc tả gốc: `Dự án của nhóm 2 - KHMT K24A.docx`

**JollyPOS** là ứng dụng web mô phỏng đầy đủ quy trình vận hành nhà hàng thức ăn nhanh (khảo sát thực tế tại **Jollibee** với mô hình **46 bàn ăn chia 2 tầng**, **20 thiết bị chuông báo rung điện tử**, hỗ trợ **ăn tại quán / mang về** và **thanh toán kết hợp nhiều phương thức**).

Toàn bộ giao diện và nghiệp vụ được xây dựng bằng **HTML5, CSS3 và JavaScript thuần (không cần cài đặt Node/Build)**, đồng bộ dữ liệu thời gian thực giữa các phân hệ thông qua `localStorage`, chạy mượt cả khi mở trực tiếp trên máy lẫn khi triển khai lên **GitHub Pages**.

---

## Mục lục

1. [Mục tiêu & Phạm vi hệ thống](#1-mục-tiêu--phạm-vi-hệ-thống)
2. [Cách chạy dự án nhanh](#2-cách-chạy-dự-án-nhanh)
3. [Tài khoản đăng nhập mẫu](#3-tài-khoản-đăng-nhập-mẫu)
4. [Cấu trúc thư mục & Vai trò từng tệp](#4-cấu-trúc-thư-mục--vai-trò-từng-tệp)
5. [Bảng ánh xạ 12 nhóm Use Case (UC01 – UC12)](#5-bảng-ánh-xạ-12-nhóm-use-case-uc01--uc12)
6. [Mô hình 13 lớp đối tượng (Class Diagram)](#6-mô-hình-13-lớp-đối-tượng-class-diagram)
7. [Kịch bản demo thuyết trình (5 bước khép kín)](#7-kịch-bản-demo-thuyết-trình-5-bước-khép-kín)
8. [Hướng dẫn kiểm thử các luồng ngoại lệ (A1, A2)](#8-hướng-dẫn-kiểm-thử-các-luồng-ngoại-lệ-a1-a2)
9. [Triển khai lên GitHub Pages](#9-triển-khai-lên-github-pages)
10. [Thành viên thực hiện](#10-thành-viên-thực-hiện)

---

## 1. Mục tiêu & Phạm vi hệ thống

### Các hạn chế thực tế được giải quyết (Chương 1.1)
- **Thanh toán linh hoạt 2 hình thức cùng lúc**: Cho phép khách trả kết hợp **Tiền mặt + Chuyển khoản QR** trên cùng một hóa đơn và ghi nhận **thanh toán bổ sung** khi khách gọi thêm món.
- **Thực đơn điện tử đồng bộ tức thì**: Quản lý chỉnh giá hoặc đánh dấu *Sắp hết / Hết món* là giao diện Khách hàng và Phục vụ cập nhật ngay, tránh nhận nhầm món đã hết.
- **Quản lý trực quan 46 bàn & chuông rung**: Hiển thị trạng thái *Trống / Đang phục vụ / Ngừng sử dụng* theo **Tầng 1 (B01–B24)** và **Tầng 2 (B25–B46)** cùng **20 mã chuông (`#01–#20`)**.
- **Tổng hợp hóa đơn & doanh thu tự động**: Mọi giao dịch thu ngân xác nhận đều lưu thành bản ghi `ThanhToan`, tự động cộng dồn vào báo cáo doanh thu theo ngày/tuần/tháng.

### Phạm vi phần mềm web (bám sát Chương 1.2)
| Trong phạm vi thực hiện | Ngoài phạm vi hệ thống |
|---|---|
| Đăng ký, đăng nhập, phân quyền 4 vai trò (`Khách hàng`, `Phục vụ`, `Thu ngân`, `Quản lý`) | Quản lý nhiều chi nhánh nhà hàng |
| Xem tình trạng 46 bàn, xem thực đơn, gọi món & ghi chú chế biến | Tích hợp cổng thanh toán / quét mã QR ngân hàng bên thứ ba (thu ngân xác nhận thủ công trên web) |
| Tiếp nhận, điều phối đơn, gán bàn/số chuông rung, xác nhận món | Quản lý kho nguyên liệu, nhà cung cấp & giao hàng bên thứ ba |
| Đối chiếu hóa đơn, xác nhận thanh toán (1 hình thức / tách 2 hình thức / bổ sung) | |
| Quản lý thực đơn, sơ đồ bàn, hồ sơ nhân viên & thống kê doanh thu | |

---

## 2. Cách chạy dự án nhanh

### Cách 1: Mở trực tiếp trên trình duyệt (nhanh nhất)
1. Tải hoặc clone thư mục dự án về máy.
2. Nhấp đúp mở tệp `index.html` bằng Chrome, Edge hoặc Firefox.

### Cách 2: Chạy bằng máy chủ cục bộ (khuyến nghị khi thuyết trình)
Mở terminal ngay tại thư mục dự án và chạy một trong các lệnh sau:

```bash
# Nếu máy có Python
python -m http.server 8000
```

Sau đó truy cập: `http://localhost:8000`

> **Mẹo khi demo**: Ở góc trên bên phải (hoặc cuối thanh menu trái) của **mọi trang** đều có nút **Bản đồ UC**. Nhấn vào đó để chuyển nhanh giữa 4 tài khoản vai trò, nhảy thẳng tới từng mã `UC01–UC12` hoặc bấm **Khôi phục dữ liệu mẫu** để đưa dữ liệu về trạng thái sạch ban đầu.

---

## 3. Tài khoản đăng nhập mẫu

Mật khẩu mặc định cho tất cả tài khoản mẫu là **`123456`** (có sẵn nút điền nhanh ngay trên màn hình `pages/auth/login.html`):

| Vai trò | Tên đăng nhập | Mật khẩu | Họ tên hiển thị | Phân hệ mặc định sau khi đăng nhập |
|---|---|---|---|---|
| **Khách hàng** | `khach` | `123456` | Phạm Đức Thái | `pages/customer/menu.html` |
| **Nhân viên phục vụ** | `phucvu` | `123456` | Nguyễn Hoài Nam | `pages/staff/orders.html` |
| **Nhân viên thu ngân** | `thungan` | `123456` | Nguyễn Hoàng Hiệp | `pages/cashier/billing.html` |
| **Quản lý nhà hàng** | `quanly` | `123456` | Nông Duy Thịnh | `pages/manager/dashboard.html` |

---

## 4. Cấu trúc thư mục & Vai trò từng tệp

Mã nguồn được tổ chức theo **kiến trúc phân tầng (Layered Architecture)** khớp với Sơ đồ thành phần (Chương 2.1) và phân tách hoàn toàn HTML, CSS, nghiệp vụ (Service) và dữ liệu (Store):

```text
H-th-ng-qu-n-l-b-n-h-ng/
├── index.html                           # Trang chủ: giới thiệu, 4 cổng vai trò, bản đồ UC01–UC12, 13 lớp đối tượng
├── README.md                            # Hướng dẫn tổng quan, cài đặt và demo hệ thống
├── Dự án của nhóm 2 - KHMT K24A.docx    # Tài liệu báo cáo URD / SRS gốc của nhóm
│
├── pages/                               # TẦNG GIAO DIỆN — chia theo 5 phân hệ người dùng
│   ├── auth/                            # Phân hệ Xác thực (NguoiDung)
│   │   ├── login.html                   # Đăng nhập (UC02) & Xử lý lỗi/Khôi phục mật khẩu (UC02.1)
│   │   └── register.html                # Đăng ký tài khoản Khách hàng mới (UC01)
│   │
│   ├── customer/                        # Phân hệ Khách hàng (KhachHang)
│   │   ├── menu.html                    # Xem thực đơn (UC04), Gọi món (UC05), Ghi chú/Sửa món (UC05.1)
│   │   └── tables.html                  # Xem sơ đồ 46 bàn ăn theo tầng & trạng thái mở cửa (UC03)
│   │
│   ├── staff/                           # Phân hệ Nhân viên phục vụ (NhanVienPhucVu)
│   │   └── orders.html                  # Ghi nhận & điều phối đơn (UC06), Gán bàn/chuông (UC06.1), Xác nhận món (UC07)
│   │
│   ├── cashier/                         # Phân hệ Nhân viên thu ngân (NhanVienThuNgan)
│   │   └── billing.html                 # Kiểm tra hóa đơn (UC08.1), Thanh toán (UC08), Thanh toán bổ sung (UC08.2)
│   │
│   └── manager/                         # Phân hệ Quản lý nhà hàng (QuanLy)
│       ├── dashboard.html               # Báo cáo doanh thu, biểu đồ cột, top món, xuất CSV (UC12)
│       ├── menu-manage.html             # Quản lý thực đơn & tình trạng tồn kho Đủ/Sắp hết/Hết (UC09)
│       ├── tables-manage.html           # Quản lý sơ đồ 46 bàn & công tắc Mở/Đóng cửa quán (UC10)
│       └── staff-manage.html            # Quản lý hồ sơ nhân sự, vai trò, ca làm, lương, khóa tài khoản (UC11)
│
└── assets/                              # TÀI NGUYÊN & LOGIC DÙNG CHUNG
    ├── css/                             # Hệ thống giao diện 4 lớp
    │   ├── tokens.css                   # Bảng màu Jollibee, font Be Vietnam Pro, bo góc, đổ bóng
    │   ├── base.css                     # Reset CSS, lớp tiện ích căn lề, căn số thẳng hàng (tabular-nums)
    │   ├── components.css               # Nút bấm, thẻ KPI, badge, bảng, form, modal, drawer, toast
    │   └── layouts.css                  # Bố cục Landing, Auth 2 cột, Cửa hàng khách, Sidebar POS/Admin
    │
    └── js/
        ├── core/                        # Tầng Lõi & Dữ liệu
        │   ├── config.js                # Danh sách 4 vai trò, bản đồ UC01–UC12 và hàm tạo đường dẫn tương đối
        │   ├── artwork.js               # Bộ hình minh họa SVG món ăn & logo (nhúng sẵn, chạy tốt offline)
        │   └── store.js                 # Dữ liệu mẫu & lưu trữ localStorage theo đúng 13 lớp đối tượng
        │
        ├── services/                    # Tầng Xử lý nghiệp vụ (tương ứng các phương thức Class Diagram)
        │   ├── auth.service.js          # dangKy(), dangNhap(), khoiPhucMatKhau(), dangXuat()
        │   ├── order.service.js         # Giỏ hàng, gửi đơn, tạo đơn tại quầy, gán bàn/chuông, xác nhận/hủy đơn
        │   ├── billing.service.js       # kiemTraHoaDon(), xacNhanThanhToan(), themMonBoSung(), xacNhanThanhToanBoSung()
        │   └── admin.service.js         # CRUD món ăn, CRUD sơ đồ bàn, CRUD nhân viên, tongHopBaoCaoDoanhThu()
        │
        ├── ui/                          # Tầng Giao diện dùng chung
        │   ├── components.js            # Format tiền VNĐ, chống XSS (escapeHTML), thông báo Toast, bộ icon SVG
        │   └── shell.js                 # Thanh điều hướng Khách, Sidebar POS/Admin, ngăn kéo Bản đồ UC
        │
        └── pages/                       # Controller riêng cho từng trang HTML (tách biệt khỏi giao diện)
            ├── landing.js               # Điều khiển trang chủ index.html
            ├── auth.js                  # Điều khiển login.html & register.html
            ├── customer-menu.js         # Điều khiển customer/menu.html
            ├── customer-tables.js       # Điều khiển customer/tables.html
            ├── staff-orders.js          # Điều khiển staff/orders.html
            ├── cashier-billing.js       # Điều khiển cashier/billing.html
            ├── manager-dashboard.js     # Điều khiển manager/dashboard.html
            ├── manager-menu.js          # Điều khiển manager/menu-manage.html
            ├── manager-tables.js        # Điều khiển manager/tables-manage.html
            └── manager-staff.js         # Điều khiển manager/staff-manage.html
```

---

## 5. Bảng ánh xạ 12 nhóm Use Case (UC01 – UC12)

Mọi Use Case (bao gồm cả 5 Use Case con `<<include>>` / `<<extend>>`) đều có thể truy cập trực tiếp bằng đường dẫn tương ứng:

| Mã UC | Tên Use Case | Tác nhân chính | Quan hệ UML | Đường dẫn mở trực tiếp |
|---|---|---|---|---|
| **UC01** | Đăng ký | Khách hàng | — | `pages/auth/register.html` |
| **UC02** | Đăng nhập | Khách hàng, Nhân viên | `<<extend>>` UC02.1; `<<include>>` từ UC05 | `pages/auth/login.html` |
| **UC02.1** | Xử lý đăng nhập lỗi | Khách hàng, Nhân viên | `<<extend>>` cho UC02 | `pages/auth/login.html?uc=UC02.1` |
| **UC03** | Xem tình trạng bàn | Khách hàng, Nhân viên | — | `pages/customer/tables.html` |
| **UC04** | Xem menu món | Khách hàng, Nhân viên | `<<include>>` trong UC05 & UC07 | `pages/customer/menu.html` |
| **UC05** | Gọi món | Khách hàng | `<<include>>` UC04, UC02; `<<extend>>` UC05.1 | `pages/customer/menu.html?uc=UC05` |
| **UC05.1** | Ghi chú / chỉnh sửa món | Khách hàng | `<<extend>>` cho UC05 | `pages/customer/menu.html?uc=UC05.1` |
| **UC06** | Ghi nhận & điều phối món/bàn | Nhân viên phục vụ | `<<include>>` UC06.1 | `pages/staff/orders.html?uc=UC06` |
| **UC06.1** | Gán bàn / số chuông | Nhân viên phục vụ | `<<include>>` trong UC06 | `pages/staff/orders.html?uc=UC06.1` |
| **UC07** | Xác nhận gọi món | Nhân viên phục vụ | `<<include>>` UC04 | `pages/staff/orders.html?uc=UC07` |
| **UC08** | Cập nhật thanh toán | Nhân viên thu ngân | `<<include>>` UC08.1; `<<extend>>` UC08.2 | `pages/cashier/billing.html?uc=UC08` |
| **UC08.1** | Kiểm tra hóa đơn | Nhân viên thu ngân | `<<include>>` trong UC08 | `pages/cashier/billing.html?uc=UC08.1` |
| **UC08.2** | Cập nhật thanh toán bổ sung | Nhân viên thu ngân | `<<extend>>` cho UC08 | `pages/cashier/billing.html?uc=UC08.2` |
| **UC09** | Cập nhật menu món | Quản lý | Liên kết tồn kho món | `pages/manager/menu-manage.html` |
| **UC10** | Cập nhật sơ đồ bàn | Quản lý | Điều khiển trạng thái mở cửa UC03 | `pages/manager/tables-manage.html` |
| **UC11** | Quản lý thông tin nhân viên | Quản lý | Lớp `NhanVien` | `pages/manager/staff-manage.html` |
| **UC12** | Xem báo cáo doanh thu | Quản lý | Lớp `BaoCaoDoanhThu` | `pages/manager/dashboard.html` |

---

## 6. Mô hình 13 lớp đối tượng (Class Diagram)

Kho dữ liệu trong `assets/js/core/store.js` mô phỏng đúng 13 lớp thực thể và các thuộc tính khóa trong mục 1.2 của báo cáo:

| Nhóm chức năng | Các lớp đối tượng | Thuộc tính chính đang lưu trữ & hiển thị |
|---|---|---|
| **Người dùng & Vai trò** | `NguoiDung`, `KhachHang`, `NhanVien`, `NhanVienPhucVu`, `NhanVienThuNgan`, `QuanLy` | `maNguoiDung`, `maKhachHang`, `maNhanVien`, `tenDangNhap`, `matKhau`, `hoTen`, `soDienThoai`, `vaiTro`, `caLamViec`, `luong`, `trangThai` |
| **Bàn ăn & Thực đơn** | `BanAn`, `MonAn` | `maBan`, `tenBan`, `khuVuc` (Tầng 1/2), `sucChua`, `trangThaiBan`; `maMon`, `tenMon`, `danhMuc`, `donGia`, `tonKho`, `trangThaiMon` |
| **Gọi món & Điều phối** | `DonGoiMon`, `ChiTietDonMon` | `maDon`, `thoiGianTao`, `hinhThuc`, `maBan`, `soChuong`, `trangThai`; `maChiTiet`, `soLuong`, `donGia`, `ghiChuMon` |
| **Hóa đơn & Báo cáo** | `HoaDon`, `ThanhToan`, `BaoCaoDoanhThu` | `maHoaDon`, `ngayLap`, `tongTienCanThu`, `tongTienDaNhan`, `daDoiChieu`; `maThanhToan`, `thoiGianXacNhan`, `soTienXacNhan`, `phuongThuc`, `loai`; `tuNgay`, `denNgay`, `tongDoanhThu` |

---

## 7. Kịch bản demo thuyết trình (5 bước khép kín)

Khi trình bày trước giảng viên, nhóm có thể chạy trọn vòng đời 1 đơn hàng xuyên suốt 4 vai trò chỉ trong 2 phút:

1. **Bước 1 — Khách hàng chọn bàn & gọi món (`UC03` → `UC04` → `UC05` → `UC05.1`)**
   - Vào `pages/customer/tables.html`, chọn 1 bàn trống (ví dụ `B03`) rồi bấm **Tiếp tục chọn món**.
   - Trên `pages/customer/menu.html`, bấm **Ghi chú** ở 1 món, chọn nhanh `Ít cay` / `Không hành`, thêm vào giỏ và nhấn **Xác nhận gửi đơn gọi món**.
2. **Bước 2 — Nhân viên phục vụ gán bàn/chuông & xác nhận món (`UC06` → `UC06.1` → `UC07`)**
   - Mở **Bản đồ UC** → chuyển sang **Phục vụ** (`pages/staff/orders.html`).
   - Trên đơn vừa nhận, bấm **Gán bàn / chuông**, chọn số chuông `#02` → bấm **Xác nhận món hợp lệ** → **Hoàn tất & Báo chuông** (chuông rung hiển thị).
3. **Bước 3 — Nhân viên thu ngân kiểm tra & thanh toán tách 2 hình thức (`UC08.1` → `UC08`)**
   - Chuyển sang **Thu ngân** (`pages/cashier/billing.html`), chọn hóa đơn vừa hoàn tất.
   - Bấm **Xác nhận khớp thực tế** (`UC08.1`), sau đó bật **Bật tách 2 hình thức** để thu đồng thời một phần **Tiền mặt** và một phần **Chuyển khoản QR**, rồi bấm **Xác nhận đã nhận tiền** (bàn và chuông tự động giải phóng về trạng thái trống).
4. **Bước 4 — Thanh toán bổ sung khi khách gọi thêm (`UC08.2`)**
   - Chọn hóa đơn `HD-1024` (đang ở trạng thái *Chờ thanh toán bổ sung*) hoặc mở tab **Thanh toán bổ sung (UC08.2)**, thêm món phát sinh và thu khoản chênh lệch để cộng dồn hoàn tất.
5. **Bước 5 — Quản lý xem doanh thu & quản trị (`UC12`, `UC09`, `UC10`, `UC11`)**
   - Chuyển sang **Quản lý** (`pages/manager/dashboard.html`) để thấy doanh thu vừa thanh toán đã tự động cộng vào tổng doanh thu, biểu đồ cột và bảng hóa đơn.
   - Chuyển nhanh qua các mục **Quản lý thực đơn**, **Sơ đồ 46 bàn**, **Hồ sơ nhân viên** trên thanh bên trái.

---

## 8. Hướng dẫn kiểm thử các luồng ngoại lệ (A1, A2)

Tất cả luồng ngoại lệ trong bảng đặc tả Use Case đều đã được cài đặt sẵn để kiểm thử:

- **UC01 (A1)**: Bỏ trống ô bắt buộc, nhập mật khẩu dưới 6 ký tự hoặc nhập trùng tên đăng nhập `khach` → báo lỗi chi tiết.
- **UC02 & UC02.1 (A1)**: Nhập sai mật khẩu 5 lần liên tiếp → tự động chuyển sang tab **Khôi phục (UC02.1)** và khóa tạm đăng nhập 30 giây; hoặc đăng nhập tài khoản đã bị Quản lý khóa ở `UC11` → báo lỗi tài khoản bị khóa.
- **UC03 (Ngoại lệ Quản lý)**: Bật trạng thái **Chưa mở cửa** ở `UC10` (hoặc nút chuyển trạng thái trên `tables.html`) → hiển thị biểu ngữ nhà hàng chưa mở cửa và tạm khóa nút gửi đơn.
- **UC04 (Món hết)**: Nhấn vào món `M10 — Gà Giòn Không Xương (Tạm hết)` → thông báo món đã hết và yêu cầu chọn món khác.
- **UC05 (A2) & UC05.1 (A1)**: Nhấn **Hủy thao tác gọi món** hoặc xóa hết món trong giỏ → danh sách về trống và vô hiệu hóa nút gửi đơn.
- **UC06.1 (A1)**: Chọn gán 1 bàn đang có khách (ví dụ `B05`) → hệ thống cảnh báo bàn đang bận và yêu cầu chọn bàn trống khác hoặc cấp số chuông.
- **UC07 (A1)**: Thử xác nhận đơn `ORD-1026` khi còn món hết `M10` → hệ thống chặn xác nhận, yêu cầu bấm **Loại bỏ** món hết (tự tính lại tổng hóa đơn) hoặc bấm **Hủy đơn (A1)**.
- **UC08 (A2), UC08.1 (A1), UC08.2 (A1)**:
  - Nhập tiền nhận nhỏ hơn tổng hóa đơn ở `UC08` → cảnh báo chưa nhận đủ tiền.
  - Bấm **Báo sai lệch (A1)** ở `UC08.1` → ghi cảnh báo đỏ hiện trực tiếp trên phiếu đơn bên màn hình Phục vụ.
  - Nhập số tiền bổ sung khác khoản phát sinh ở `UC08.2` → cảnh báo chênh lệch và không cho lưu.
- **UC09 (A1)**: Nhập đơn giá `<= 0` hoặc trùng mã/tên món → từ chối lưu.
- **UC10 (A1)**: Nhấn vào bàn đang phục vụ (`B05`) và thử khóa hoặc xóa → hệ thống chặn thao tác cho đến khi bàn trống.
- **UC11 (A1)**: Bỏ trống trường bắt buộc hoặc nhập trùng tên đăng nhập/mã nhân viên → từ chối lưu.
- **UC12 (A1)**: Chọn *Ngày bắt đầu* lớn hơn *Ngày kết thúc* → báo lỗi khoảng thời gian không hợp lệ; chọn ngày không có giao dịch → hiển thị doanh thu `0 đ`.

---

## 9. Triển khai lên GitHub Pages

1. Push toàn bộ mã nguồn lên nhánh `main` của repository GitHub.
2. Vào **Settings → Pages → Build and deployment**.
3. Ở mục **Source**, chọn **Deploy from a branch**, chọn nhánh `main` và thư mục `/ (root)` rồi bấm **Save**.
4. Chờ khoảng 1 phút để GitHub xuất bản trang web. Mọi đường dẫn tương đối (`./`, `../../`) đều hoạt động ổn định trên subpath của GitHub Pages.

---

## 10. Thành viên thực hiện

**Nhóm 2 — Lớp KHMT K24A**
- Phạm Đức Thái
- Nguyễn Hoài Nam
- Nguyễn Hoàng Hiệp
- Nông Duy Thịnh
- Lê Đức Anh Dũng
