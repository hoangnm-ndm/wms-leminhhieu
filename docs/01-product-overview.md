# 01 — Tổng quan sản phẩm

## 1. Tên sản phẩm

**WMS Portal** — Warehouse Management System cho SME.

## 2. Vấn đề cần giải quyết

Doanh nghiệp vừa và nhỏ thường quản lý kho bằng Excel hoặc phần mềm rời rạc, dẫn đến:

- Sai lệch tồn kho thực tế và sổ sách
- Không theo dõi được lịch sử nhập/xuất
- Khó phân quyền và audit
- Báo cáo chậm, thiếu chuẩn hóa

## 3. Giải pháp

Một hệ thống web tập trung để:

- Quản lý master data (kho, sản phẩm, NCC, khách hàng)
- Thực hiện nhập kho / xuất kho có kiểm soát
- Theo dõi tồn kho theo thời gian thực (ở mức MVP)
- Kiểm kê và điều chỉnh tồn
- Dashboard & báo cáo xuất Excel/PDF
- Phân quyền theo Role + Permission
- Ghi nhật ký hoạt động (Audit Log)

## 4. Đối tượng người dùng

| Vai trò           | Mã                  | Mô tả                                            |
| ----------------- | ------------------- | ------------------------------------------------ |
| Administrator     | `ADMIN`             | Toàn quyền hệ thống, quản lý user/role           |
| Warehouse Manager | `WAREHOUSE_MANAGER` | Quản lý kho, sản phẩm, chứng từ, báo cáo         |
| Warehouse Staff   | `STAFF`             | Thực hiện thao tác nhập/xuất theo quyền được cấp |

## 5. Mục tiêu MVP (2–3 tuần)

- MVP hoàn chỉnh theo 3 Sprint
- Dễ dùng, UI hiện đại
- Kiến trúc rõ ràng, code sạch
- Có tài liệu đủ để người mới tiếp cận và bảo trì

## 6. Không nằm trong phạm vi

CRM, ERP, POS, AI, Chat, Notification realtime, Socket, Workflow Approval, Purchase/Sales Order, Batch/Lot/Serial, Barcode/QR Scanner, Mobile App, Multi-company, Kế toán, Marketing.

Chỉ bổ sung khi Product Owner yêu cầu rõ ràng.
