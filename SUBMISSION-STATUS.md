# Trạng thái chuẩn bị HW06

Bộ 4 dùng `PUT /api/users/me`, `POST /api/apply-coupon` và `POST /api/admin/coupons`.

## Đã có minh chứng

- 105 case AI sinh ban đầu và 15 case bổ sung có AI hỗ trợ. Sinh viên xác nhận đã review bộ ban đầu. EShop gốc chạy 120 case, có 66 pass và 54 fail.
- Năm nhóm lỗi nghiệp vụ và ảnh từ kết quả chạy. Ảnh log console và log đủ 156 request có header MSSV.
- Hai lượt chạy cục bộ đủ 120 case trên bản có bản vá CI. Lượt thường 120 case pass, lượt minh họa 119 case pass và 1 case fail.
- Báo cáo Markdown + PDF, Excel, Audit, bản nháp Critique, mã giả và cấu hình GitHub Actions.

## Cần hoàn thành để nộp

- Rà soát 15 [case bổ sung có AI hỗ trợ](reports/EXTENSIONS.md). Đề yêu cầu 5 case tự viết cho mỗi API. [Ba worksheet](review/) vẫn dùng được để ghi các case do sinh viên tự thiết kế và lý do AI đã bỏ sót.
- Sinh viên tự quyết định thiết kế và vẽ sơ đồ theo đề. [Hướng dẫn](design/DIAGRAM-INSTRUCTIONS.md) và [mã giả](design/generator-pseudocode.md) nằm trong cùng thư mục.
- Sinh viên rà soát đoạn AI Critique và điền bảng điểm tự chấm trong README.
- Chờ đồng ý công khai GitHub. Sau đó cần push hai nhánh, lưu link và ảnh GitHub Actions thực tế, đăng 5 issue kèm ảnh, và cập nhật link repo công khai trong báo cáo.
- Chốt ZIP theo tên `23120202_HW06_AI_API_<điểm-ba-chữ-số>.zip` sau khi bổ sung đủ các phần trên. Hạn nộp xem trên Moodle.
