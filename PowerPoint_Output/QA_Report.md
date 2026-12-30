# Báo cáo QA — PowerPoint Jollibee

## Kết quả

- Có 4 slide, tỷ lệ 16:9.
- Đã xuất đủ 4 ảnh PNG kích thước 1920 × 1080 và ảnh tổng hợp 2 × 2.
- Đã mở xem ảnh từng slide ở kích thước đầy đủ và ảnh tổng hợp; các khung chữ và sơ đồ nằm trong vùng slide, không thấy lỗi font tiếng Việt hoặc hình ảnh bị kéo giãn.
- Nội dung slide được tạo từ textbox, hình khối và connector PowerPoint có thể chỉnh sửa. Các PNG chỉ dùng cho preview và PDF.
- PDF có 4 trang, tạo từ bản render PNG của slide.

## Kiểm tra nội dung

- Mạch trình bày đi từ bối cảnh → vấn đề và luồng đề xuất → phạm vi chức năng → kiến trúc và mô hình dữ liệu.
- Phân biệt rõ thu ngân ghi nhận/xác nhận tiền trên web với tích hợp cổng thanh toán ngân hàng.
- Không mô tả quản lý kho, nhiều chi nhánh hoặc tích hợp giao hàng là chức năng đã làm.
- `pp.pptx` đầu vào trong thư mục dự án có kích thước 0 byte nên không có slide cũ để giữ lại.
- Các ghi chú/hướng dẫn nằm trong tài liệu nguồn được xem là nội dung tài liệu; giới hạn 3–4 slide từ người dùng được ưu tiên cho đầu ra này.

## Công cụ và giới hạn

- Dùng WPS Office Object Model có sẵn trên máy để tạo PPTX và xuất ảnh slide; dùng Python Pillow để ghép preview và tạo PDF.
- Không cài thêm thư viện hoặc skill PowerPoint bên ngoài.
- PDF là bản render 4 trang; chỉnh sửa nội dung thực hiện trong PPTX.

