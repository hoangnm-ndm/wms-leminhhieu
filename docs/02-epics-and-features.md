# 02 — Epics & Features

## Epic map

```
EPIC-01 Authentication & Authorization
EPIC-02 User Management
EPIC-03 Warehouse Management
EPIC-04 Product Management
EPIC-05 Supplier Management
EPIC-06 Customer Management
EPIC-07 Goods Receipt (Nhập kho)
EPIC-08 Goods Issue (Xuất kho)
EPIC-09 Inventory (Tồn kho)
EPIC-10 Dashboard
EPIC-11 Stock Take (Kiểm kê)
EPIC-12 Stock Adjustment (Điều chỉnh tồn)
EPIC-13 Reports
EPIC-14 Audit Log
EPIC-15 Platform (Docs, Test, Deploy)
```

---

## Chi tiết Epic

### EPIC-01 — Authentication & Authorization

| Feature ID | Tính năng                                  | Sprint | Priority |
| ---------- | ------------------------------------------ | ------ | -------- |
| F-AUTH-01  | Login (email + password)                   | 1      | P0       |
| F-AUTH-02  | Access Token (JWT)                         | 1      | P0       |
| F-AUTH-03  | Refresh Token                              | 1      | P0       |
| F-AUTH-04  | Logout / revoke refresh token              | 1      | P0       |
| F-AUTH-05  | Middleware xác thực                        | 1      | P0       |
| F-AUTH-06  | Middleware phân quyền theo permission code | 1      | P0       |
| F-AUTH-07  | Seed Role & Permission                     | 1      | P0       |

### EPIC-02 — User Management

| Feature ID | Tính năng                                   | Sprint | Priority |
| ---------- | ------------------------------------------- | ------ | -------- |
| F-USER-01  | Danh sách user (search, filter, pagination) | 1      | P0       |
| F-USER-02  | Tạo user                                    | 1      | P0       |
| F-USER-03  | Cập nhật user                               | 1      | P0       |
| F-USER-04  | Bật/tắt trạng thái user                     | 1      | P0       |
| F-USER-05  | Gán Role cho user                           | 1      | P0       |
| F-ROLE-01  | Xem danh sách Role & Permission             | 1      | P0       |
| F-ROLE-02  | Cập nhật permission của Role (nếu cần MVP)  | 1      | P1       |

### EPIC-03 — Warehouse Management

| Feature ID | Tính năng                           | Sprint | Priority |
| ---------- | ----------------------------------- | ------ | -------- |
| F-WH-01    | CRUD kho                            | 1      | P0       |
| F-WH-02    | Gán quản lý kho (manager)           | 1      | P1       |
| F-WH-03    | Bật/tắt trạng thái kho              | 1      | P0       |
| F-WH-04    | Search / filter / sort / pagination | 1      | P0       |

### EPIC-04 — Product Management

| Feature ID | Tính năng                             | Sprint | Priority |
| ---------- | ------------------------------------- | ------ | -------- |
| F-PRD-01   | CRUD danh mục sản phẩm                | 1      | P0       |
| F-PRD-02   | CRUD sản phẩm                         | 1      | P0       |
| F-PRD-03   | Upload ảnh sản phẩm (Cloudflare R2)   | 1      | P1       |
| F-PRD-04   | Ngưỡng min/max stock                  | 1      | P0       |
| F-PRD-05   | Search / filter theo category, status | 1      | P0       |

### EPIC-05 — Supplier Management

| Feature ID | Tính năng                    | Sprint | Priority |
| ---------- | ---------------------------- | ------ | -------- |
| F-SUP-01   | CRUD nhà cung cấp            | 1      | P0       |
| F-SUP-02   | Search / filter / pagination | 1      | P0       |

### EPIC-06 — Customer Management

| Feature ID | Tính năng                    | Sprint | Priority |
| ---------- | ---------------------------- | ------ | -------- |
| F-CUS-01   | CRUD khách hàng              | 1      | P0       |
| F-CUS-02   | Search / filter / pagination | 1      | P0       |

### EPIC-07 — Goods Receipt

| Feature ID | Tính năng                     | Sprint | Priority |
| ---------- | ----------------------------- | ------ | -------- |
| F-GR-01    | Tạo phiếu nhập                | 2      | P0       |
| F-GR-02    | Thêm dòng sản phẩm + số lượng | 2      | P0       |
| F-GR-03    | Xác nhận nhập → cập nhật tồn  | 2      | P0       |
| F-GR-04    | Hủy phiếu (theo rule)         | 2      | P1       |
| F-GR-05    | Upload chứng từ đính kèm (R2) | 2      | P2       |

### EPIC-08 — Goods Issue

| Feature ID | Tính năng                          | Sprint | Priority |
| ---------- | ---------------------------------- | ------ | -------- |
| F-GI-01    | Tạo phiếu xuất                     | 2      | P0       |
| F-GI-02    | Kiểm tra đủ tồn trước khi xác nhận | 2      | P0       |
| F-GI-03    | Xác nhận xuất → trừ tồn            | 2      | P0       |
| F-GI-04    | Hủy phiếu (theo rule)              | 2      | P1       |

### EPIC-09 — Inventory

| Feature ID | Tính năng                           | Sprint | Priority |
| ---------- | ----------------------------------- | ------ | -------- |
| F-INV-01   | Xem tồn theo kho / sản phẩm         | 2      | P0       |
| F-INV-02   | Cảnh báo hàng sắp hết (min stock)   | 2      | P0       |
| F-INV-03   | Lịch sử biến động tồn (nếu cần MVP) | 2      | P1       |

### EPIC-10 — Dashboard

| Feature ID | Tính năng                           | Sprint | Priority |
| ---------- | ----------------------------------- | ------ | -------- |
| F-DASH-01  | KPI: tổng SP, kho, tồn, giá trị tồn | 2      | P0       |
| F-DASH-02  | Phiếu nhập/xuất hôm nay             | 2      | P0       |
| F-DASH-03  | Hàng sắp hết                        | 2      | P0       |
| F-DASH-04  | Top nhập / top xuất                 | 2      | P0       |
| F-DASH-05  | Biểu đồ nhập/xuất theo tháng        | 2      | P0       |

### EPIC-11 — Stock Take

| Feature ID | Tính năng                                    | Sprint | Priority |
| ---------- | -------------------------------------------- | ------ | -------- |
| F-ST-01    | Tạo phiếu kiểm kê                            | 3      | P0       |
| F-ST-02    | Nhập số lượng thực tế                        | 3      | P0       |
| F-ST-03    | So sánh lệch với sổ                          | 3      | P0       |
| F-ST-04    | Chốt kiểm kê → sinh điều chỉnh (nếu áp dụng) | 3      | P1       |

### EPIC-12 — Stock Adjustment

| Feature ID | Tính năng                      | Sprint | Priority |
| ---------- | ------------------------------ | ------ | -------- |
| F-SA-01    | Tạo phiếu điều chỉnh tăng/giảm | 3      | P0       |
| F-SA-02    | Lý do điều chỉnh bắt buộc      | 3      | P0       |
| F-SA-03    | Xác nhận → cập nhật tồn        | 3      | P0       |

### EPIC-13 — Reports

| Feature ID | Tính năng                | Sprint | Priority |
| ---------- | ------------------------ | ------ | -------- |
| F-RPT-01   | Báo cáo tồn kho          | 3      | P0       |
| F-RPT-02   | Báo cáo nhập kho         | 3      | P0       |
| F-RPT-03   | Báo cáo xuất kho         | 3      | P0       |
| F-RPT-04   | Báo cáo kiểm kê          | 3      | P0       |
| F-RPT-05   | Báo cáo điều chỉnh tồn   | 3      | P0       |
| F-RPT-06   | Báo cáo giá trị hàng tồn | 3      | P0       |
| F-RPT-07   | Xuất Excel               | 3      | P0       |
| F-RPT-08   | Xuất PDF                 | 3      | P0       |

### EPIC-14 — Audit Log

| Feature ID | Tính năng                    | Sprint | Priority |
| ---------- | ---------------------------- | ------ | -------- |
| F-AUD-01   | Ghi log hành động quan trọng | 3      | P0       |
| F-AUD-02   | Xem / lọc audit log          | 3      | P0       |

### EPIC-15 — Platform

| Feature ID | Tính năng                          | Sprint | Priority |
| ---------- | ---------------------------------- | ------ | -------- |
| F-PLT-01   | Tài liệu onboarding & architecture | 1–3    | P0       |
| F-PLT-02   | Unit + Integration tests           | 1–3    | P0       |
| F-PLT-03   | Swagger/OpenAPI cập nhật theo API  | 1–3    | P0       |
| F-PLT-04   | Deploy guide                       | 3      | P0       |

---

## Ma trận Permission (Sprint 1)

| Permission         | ADMIN | WAREHOUSE_MANAGER | STAFF |
| ------------------ | :---: | :---------------: | :---: |
| `users:read`       |  ✅   |        ✅         |  ✅   |
| `users:write`      |  ✅   |        ❌         |  ❌   |
| `roles:read`       |  ✅   |        ✅         |  ✅   |
| `roles:write`      |  ✅   |        ❌         |  ❌   |
| `warehouses:read`  |  ✅   |        ✅         |  ✅   |
| `warehouses:write` |  ✅   |        ✅         |  ❌   |
| `products:read`    |  ✅   |        ✅         |  ✅   |
| `products:write`   |  ✅   |        ✅         |  ❌   |
| `suppliers:read`   |  ✅   |        ✅         |  ✅   |
| `suppliers:write`  |  ✅   |        ✅         |  ❌   |
| `customers:read`   |  ✅   |        ✅         |  ✅   |
| `customers:write`  |  ✅   |        ✅         |  ❌   |

> Permission cho Nhập/Xuất/Tồn/Báo cáo/Audit sẽ được bổ sung ở Sprint 2–3.
