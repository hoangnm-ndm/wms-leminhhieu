# 03 — Lộ trình Sprint

## Tổng quan

| Sprint   | Mục tiêu                                    | Thời lượng gợi ý |
| -------- | ------------------------------------------- | ---------------- |
| Sprint 1 | Nền tảng Auth + Master Data                 | ~1 tuần          |
| Sprint 2 | Nghiệp vụ nhập/xuất/tồn + Dashboard         | ~1 tuần          |
| Sprint 3 | Kiểm kê, điều chỉnh, báo cáo, audit, polish | ~1 tuần          |

---

## Sprint 1 — Auth & Master Data

### Mục tiêu

Người dùng đăng nhập được, phân quyền hoạt động, và quản lý được dữ liệu gốc.

### Module

1. Authentication
2. User
3. Role & Permission
4. Warehouse
5. Product (+ Category)
6. Supplier
7. Customer

### Definition of Done Sprint 1

- [x] Login / Refresh / Logout ổn định
- [x] CRUD User + gán Role
- [x] Permission middleware chặn đúng
- [x] CRUD Warehouse / Product / Supplier / Customer
- [x] FE có list + form + empty/loading/error
- [x] Seed roles/permissions/admin
- [x] Integration test (46 tests xanh)
- [x] Docs module & getting started

### Hiện trạng (cập nhật)

| Module            | BE  | FE  | Test | Docs | Ghi chú                          |
| ----------------- | --- | --- | ---- | ---- | -------------------------------- |
| Auth              | ✅  | ✅  | ✅   | ✅   |                                  |
| User              | ✅  | ✅  | ✅   | ✅   |                                  |
| Role & Permission | ✅  | ✅  | ✅   | ✅   | UI read-only `/roles`            |
| Warehouse         | ✅  | ✅  | ✅   | ✅   |                                  |
| Product           | ✅  | ✅  | ✅   | ✅   | + Categories                     |
| Supplier          | ✅  | ✅  | ✅   | ✅   |                                  |
| Customer          | ✅  | ✅  | ✅   | ✅   |                                  |

Báo cáo: [sprints/sprint-1-completion-report.md](./sprints/sprint-1-completion-report.md)

---

## Sprint 2 — Inventory Operations & Dashboard

### Module

1. Goods Receipt
2. Goods Issue
3. Inventory
4. Dashboard (KPI + charts)

### Lưu ý

- Không bắt đầu Sprint 2 khi Sprint 1 chưa đạt DoD tối thiểu (Auth + Master Data usable).
- Transaction bắt buộc khi xác nhận nhập/xuất.

---

## Sprint 3 — Control, Report & Ship

### Module

1. Stock Take
2. Stock Adjustment
3. Reports (Excel/PDF)
4. Audit Log
5. Hoàn thiện tài liệu
6. Testing coverage
7. Deploy

---

## Quy tắc chuyển Sprint

1. Chỉ làm đúng module thuộc Sprint hiện tại.
2. Không thiết kế/code trước module Sprint sau trừ khi PO yêu cầu.
3. Mỗi module phải đi đủ: phân tích 23 mục → code → test → docs.
4. Ưu tiên hoàn thành Module hiện tại trước khi mở Module mới.
