# Trạng thái chuẩn bị HW06

Bộ 4 dùng `PUT /api/users/me`, `POST /api/apply-coupon` và `POST /api/admin/coupons`.

## Đã có minh chứng

- 105 case AI sinh, phần rà soát ban đầu do Codex thực hiện, collection và Newman HTML. EShop gốc có 57 case pass và 48 case fail.
- Năm nhóm lỗi nghiệp vụ và ảnh từ kết quả chạy. Ảnh log console và log đủ 124 request có header MSSV.
- Hai lượt chạy cục bộ đủ 105 case trên bản có bản vá CI. Lượt thường 105 case pass, lượt minh họa 104 case pass và 1 case fail.
- Báo cáo Markdown + PDF, Excel, Audit, bản nháp Critique, mã giả và cấu hình GitHub Actions.

## Cần hoàn thành để nộp

- Sinh viên review từng case và ghi kết luận trong cột Student decision của Excel. Dùng [ba worksheet](review/) để viết 5 case gốc cho mỗi API, kèm lý do AI đã bỏ sót. Cần tích hợp các case gốc, chạy lại và cập nhật số liệu.
- Sinh viên tự quyết định thiết kế và vẽ sơ đồ theo đề. [Hướng dẫn](design/DIAGRAM-INSTRUCTIONS.md) và [mã giả](design/generator-pseudocode.md) nằm trong cùng thư mục.
- Sinh viên rà soát đoạn AI Critique và điền bảng điểm tự chấm trong README.
- Chờ đồng ý công khai GitHub. Sau đó cần push hai nhánh, lưu link và ảnh GitHub Actions thực tế, đăng 5 issue kèm ảnh, và cập nhật link repo công khai trong báo cáo.
- Chốt ZIP theo tên `23120202_HW06_AI_API_<điểm-ba-chữ-số>.zip` sau khi bổ sung đủ các phần trên. Hạn nộp xem trên Moodle.
