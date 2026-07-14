# Module: Warehouse (Quản lý kho)

| Hạng mục | Giá trị |
|----------|---------|
| Sprint | 1 |
| Epic | EPIC-03 |
| Permissions | `warehouses:read`, `warehouses:write` |
| Trạng thái | ✅ Implemented (BE + FE + Integration tests) |
| Phụ thuộc | Auth, User (manager) |
| Phụ thuộc ngược (sau này) | Inventory, Goods Receipt/Issue, Stock Take |

## Tài liệu trong thư mục

| File | Nội dung (map 23 mục) |
|------|------------------------|
| [analysis.md](./analysis.md) | 1–11: Nghiệp vụ, story, flow, BR, validation, permission |
| [database.md](./database.md) | 12 + 19: Database Design & Documentation |
| [api.md](./api.md) | 13 + 18: API Design & Documentation |
| [frontend.md](./frontend.md) | 14 + 20: Frontend Design & Documentation |
| [backend.md](./backend.md) | 15 + 21: Backend Design & Documentation |
| [testing.md](./testing.md) | 16–17: Acceptance Criteria & Testing Strategy |
| [user-guide.md](./user-guide.md) | 22: User Guide |
| [developer-guide.md](./developer-guide.md) | 23: Developer Guide |

## Quyết định thiết kế (tóm tắt)

1. **Không xóa cứng** kho trong MVP — dùng `PATCH .../status` (`ACTIVE` / `INACTIVE`), đồng bộ với User.
2. `code` là định danh nghiệp vụ **unique**, chuẩn hóa uppercase khi lưu.
3. `managerId` **tùy chọn**; nếu có phải trỏ User `ACTIVE`.
4. List hỗ trợ search + filter status + pagination (server-side).
5. Schema Prisma hiện tại **giữ nguyên** — đủ cho Sprint 1.
