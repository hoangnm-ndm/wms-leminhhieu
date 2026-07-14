# Warehouse — Phân tích nghiệp vụ (Mục 1–11)

## 1. Giới thiệu Module

Module **Warehouse** quản lý danh mục kho vật lý/logic trong hệ thống WMS: tạo, cập nhật, tra cứu, kích hoạt/ngưng hoạt động kho. Đây là master data nền tảng — mọi nghiệp vụ nhập, xuất, tồn, kiểm kê ở Sprint 2–3 đều gắn với một kho.

## 2. Mục tiêu

- Cho phép quản trị viên / quản lý kho duy trì danh sách kho chính xác
- Đảm bảo mỗi kho có mã (`code`) duy nhất, dễ tra cứu
- Gán người quản lý kho (tùy chọn) từ danh sách User
- Ngưng hoạt động kho không còn dùng mà không mất lịch sử (chuẩn bị cho Sprint sau)
- Cung cấp API/UI nhất quán với pattern User module

## 3. Phân tích nghiệp vụ

### Thực thể chính

**Warehouse (Kho)** gồm:

- Thông tin định danh: `name`, `code`
- Thông tin vận hành: `address`, `description`, `capacity`
- Phân công: `managerId` → User
- Trạng thái: `ACTIVE` | `INACTIVE`

### Diễn giải nghiệp vụ

| Tình huống | Hành vi hệ thống |
|------------|------------------|
| Công ty mở kho mới | Tạo warehouse ACTIVE |
| Đổi địa chỉ / sức chứa / quản lý | Cập nhật thông tin |
| Kho tạm ngưng dùng | Đặt status = INACTIVE |
| Kho mở lại | Đặt status = ACTIVE |
| Tra cứu kho | Search theo tên/mã, filter status |

### Giả định Sprint 1

1. Một doanh nghiệp = một tenant (không multi-company).
2. Chưa ràng buộc “kho INACTIVE không được nhập/xuất” ở tầng Inventory — rule đó áp dụng từ Sprint 2.
3. `capacity` là số thực tùy đơn vị doanh nghiệp (m², m³…); hệ thống không enforce đơn vị.
4. Không quản lý vị trí chi tiết (zone/aisle/bin) trong MVP.

## 4. User Story

| ID | Story | Priority |
|----|-------|----------|
| US-WH-01 | Là Manager, tôi muốn tạo kho mới để dùng cho nhập/xuất sau này | P0 |
| US-WH-02 | Là Manager, tôi muốn sửa thông tin kho khi địa chỉ/quản lý thay đổi | P0 |
| US-WH-03 | Là Manager, tôi muốn ngưng/kích hoạt kho để kiểm soát kho được dùng | P0 |
| US-WH-04 | Là Staff, tôi muốn xem danh sách kho ACTIVE để chọn khi thao tác | P0 |
| US-WH-05 | Là Manager, tôi muốn tìm kho theo tên/mã để thao tác nhanh | P0 |
| US-WH-06 | Là Manager, tôi muốn gán quản lý kho từ danh sách user | P1 |
| US-WH-07 | Là Admin, tôi muốn mọi thao tác kho tuân thủ phân quyền | P0 |

## 5. Use Case

### UC-WH-01 — Tạo kho

- **Actor:** User có `warehouses:write`
- **Preconditions:** Đã đăng nhập
- **Main flow:** Mở form → nhập name, code, (optional fields) → Submit → Hệ thống validate → Lưu → Hiển thị trong list
- **Postcondition:** Warehouse ACTIVE tồn tại với `code` unique

### UC-WH-02 — Cập nhật kho

- **Actor:** `warehouses:write`
- **Preconditions:** Warehouse tồn tại
- **Main flow:** Chọn kho → Edit → Sửa fields → Save
- **Alternate:** Đổi `code` sang mã đã tồn tại → 409 Conflict

### UC-WH-03 — Đổi trạng thái kho

- **Actor:** `warehouses:write`
- **Main flow:** Toggle ACTIVE ↔ INACTIVE
- **Note Sprint 1:** Không chặn vì còn tồn (chưa có inventory)

### UC-WH-04 — Xem danh sách / chi tiết

- **Actor:** `warehouses:read`
- **Main flow:** Vào menu Warehouses → xem bảng → (optional) mở chi tiết

### UC-WH-05 — Tìm kiếm & lọc

- **Actor:** `warehouses:read`
- **Main flow:** Nhập từ khóa / chọn status → list cập nhật theo query

## 6. User Flow

```
Login → Dashboard → Sidebar "Warehouses"
        → List (search/filter/pagination)
            → [Thêm kho] → Dialog form → Submit → List refresh
            → [Sửa] → Dialog form (prefill) → Submit → List refresh
            → [Toggle status] → Confirm nhẹ / tức thì → List refresh
```

## 7. Activity Flow

### Tạo kho (backend)

```
Client POST /warehouses
  → auth middleware
  → permission warehouses:write
  → controller validate Zod
  → service:
      - normalize code (trim + uppercase)
      - check code unique
      - if managerId: check user exists & ACTIVE
      - repository.create
  → 201 + warehouse
```

### Đổi status

```
Client PATCH /warehouses/:id/status { status }
  → auth + permission write
  → service: findById → updateStatus
  → 200 { id, status }
```

## 8. Business Rules

| ID | Rule |
|----|------|
| BR-WH-01 | `code` phải unique toàn hệ thống |
| BR-WH-02 | `code` lưu dạng uppercase, không khoảng trắng đầu/cuối |
| BR-WH-03 | `name` bắt buộc, độ dài 2–100 |
| BR-WH-04 | `status` chỉ nhận `ACTIVE` \| `INACTIVE` |
| BR-WH-05 | `managerId` optional; nếu có → User phải tồn tại và ACTIVE |
| BR-WH-06 | Không hard-delete warehouse trong Sprint 1 |
| BR-WH-07 | `capacity` nếu có phải ≥ 0 |
| BR-WH-08 | STAFF chỉ đọc; không tạo/sửa/đổi status |
| BR-WH-09 | Đổi `code` khi update vẫn phải đảm bảo unique (trừ chính nó) |

### Rule dự phòng Sprint 2 (ghi nhận, chưa implement)

| ID | Rule |
|----|------|
| BR-WH-10 | Không cho tạo phiếu nhập/xuất trên kho INACTIVE |
| BR-WH-11 | Không hard-delete nếu còn tồn hoặc chứng từ |

## 9. Validation Rules

| Field | Create | Update | Rule |
|-------|--------|--------|------|
| name | required | optional | string 2–100 |
| code | required | optional | string 2–30, `/^[A-Z0-9_-]+$/` sau normalize |
| address | optional | optional | string ≤ 255 |
| description | optional | optional | string ≤ 500 |
| capacity | optional | optional | number ≥ 0 |
| managerId | optional | optional | int positive hoặc `null` để gỡ |
| status | optional (default ACTIVE) | optional | enum |

## 10. Exception Cases

| Case | HTTP | Message (gợi ý) |
|------|------|-----------------|
| Chưa login | 401 | Unauthorized |
| Thiếu permission | 403 | Forbidden |
| Validate fail | 400 | Chi tiết Zod |
| Không tìm thấy | 404 | Warehouse not found |
| Trùng code | 409 | Warehouse code already exists |
| managerId không hợp lệ / INACTIVE | 400 | Manager is invalid or inactive |
| Lỗi hệ thống | 500 | Internal Server Error |

## 11. Permission Matrix

| Action | Permission | ADMIN | WAREHOUSE_MANAGER | STAFF |
|--------|------------|:-----:|:-----------------:|:-----:|
| List / Detail / Search | `warehouses:read` | ✅ | ✅ | ✅ |
| Create | `warehouses:write` | ✅ | ✅ | ❌ |
| Update | `warehouses:write` | ✅ | ✅ | ❌ |
| Change status | `warehouses:write` | ✅ | ✅ | ❌ |

Seed hiện tại đã có 2 permission này — không cần thêm permission mới.
