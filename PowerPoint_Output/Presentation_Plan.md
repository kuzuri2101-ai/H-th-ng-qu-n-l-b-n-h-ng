# Kế hoạch thuyết trình — Jollibee

**Định dạng:** 4 slide, 16:9; bản tổng quan ngắn theo yêu cầu của người dùng.

| Slide | Tiêu đề | Trọng tâm / thông điệp | Bố cục & hình ảnh |
|---|---|---|---|
| 1 | Quản lý bán hàng nhà hàng Jollibee | Một luồng web nối gọi món, phục vụ, thanh toán và quản lý. Nêu bối cảnh 46 bàn, 20 chuông rung, 4 vai trò theo README dự án. | Bìa editorial hai mảng; sơ đồ 4 vai trò nối theo luồng. |
| 2 | Từ phiếu giấy sang luồng phục vụ đồng bộ | Quy trình thủ công có điểm bàn giao dễ nhầm; web ghi nhận đơn, bàn/chuông, xác nhận thu tiền và báo cáo. Nhân viên vẫn phối hợp trực tiếp với bếp. | So sánh hiện trạng và luồng đề xuất; timeline 4 vai trò. |
| 3 | Bốn nhóm nghiệp vụ tạo thành một vòng phục vụ | Tóm tắt UC01–UC12 theo tài khoản, bàn/gọi món, hóa đơn và quản trị. Làm rõ thu ngân xác nhận khoản đã nhận; không tích hợp ngân hàng, không quản lý kho. | Lưới 4 nhóm chức năng, thẻ ranh giới phạm vi, nhãn tác nhân. |
| 4 | Kiến trúc web 3 lớp, dữ liệu bám theo nghiệp vụ | Giao diện, dịch vụ và CSDL hỗ trợ mô hình 13 lớp thuộc 5 nhóm chức năng. | Sơ đồ kiến trúc 3 tầng và 5 thẻ nhóm lớp; luồng dữ liệu từ bàn đến doanh thu. |

## Nguồn nội dung

- `bản cuối.docx`: khảo sát, vấn đề, quy trình và phạm vi.
- `thuyết trình.docx`: mô hình 13 lớp và cách nhóm các vai trò.
- `README.md` cùng giao diện web trong dự án: phạm vi thực hiện, 46 bàn, 20 chuông, 4 vai trò và 12 nhóm Use Case.

