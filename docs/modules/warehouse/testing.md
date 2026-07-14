# Warehouse — Acceptance Criteria & Testing (Mục 16–17)

## 16. Acceptance Criteria

### AC-WH-01 Create

- Given user có `warehouses:write`
- When tạo kho với name + code hợp lệ
- Then nhận 201, list xuất hiện kho, `code` được uppercase

### AC-WH-02 Duplicate code

- Given đã có `WH-01`
- When tạo/sửa kho khác với code `wh-01`
- Then 409 Conflict

### AC-WH-03 Invalid manager

- When `managerId` trỏ user không tồn tại hoặc INACTIVE
- Then 400

### AC-WH-04 List & search

- Given nhiều kho
- When search `"HN"` hoặc filter `ACTIVE`
- Then chỉ trả bản ghi khớp + meta pagination đúng

### AC-WH-05 Status toggle

- When PATCH status `INACTIVE`
- Then 200 và list phản ánh trạng thái mới

### AC-WH-06 Permission

- STAFF gọi POST → 403  
- Không token → 401  
- ID không tồn tại → 404

### AC-WH-07 Frontend

- Empty / Loading / Error hiển thị đúng
- Form validate client-side trước khi gọi API
- User không có `warehouses:read` không vào được menu/route

---

## 17. Testing Strategy

### Backend — Unit Test (Jest)

| Target | Case |
|--------|------|
| `warehouse.service` normalizeCode | trim + uppercase |
| `warehouse.service` create | unique conflict |
| `warehouse.service` create | manager invalid |
| Validation Zod | thiếu name/code, capacity < 0 |

### Backend — Integration Test (Supertest)

File: `backend/tests/warehouse.test.js`

Mỗi API chính cover:

| Scenario | Expected |
|----------|----------|
| Success create/list/get/update/status | 200/201 |
| Validation Error | 400 |
| Unauthorized | 401 |
| Forbidden (STAFF write) | 403 |
| Not Found | 404 |
| Conflict (duplicate code) | 409 |
| Internal Server Error | mock/force nếu khả thi; tối thiểu không crash unhandled |

### Frontend — Vitest + RTL (ưu tiên)

| Target | Case |
|--------|------|
| Zod schema | name/code required |
| WarehouseForm | submit gọi mutation với payload đúng |
| WarehousesList | empty state khi `data=[]` |

> Nếu Sprint đang gấp: ưu tiên Integration BE trước; FE test schema/form ngay sau.

### Test data

- Dùng admin token từ seed
- Cleanup warehouse tạo trong test (`code` prefix `TEST-WH-`)
- Không xóa kho production/demo ngoài phạm vi test
