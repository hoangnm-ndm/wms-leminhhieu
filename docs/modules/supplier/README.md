# Module: Supplier

| Hạng mục | Giá trị |
|----------|---------|
| Sprint | 1 |
| Epic | EPIC-05 |
| Permissions | `suppliers:read`, `suppliers:write` |
| Trạng thái | ✅ Implemented |

## Phạm vi

- CRUD supplier master data
- Unique `code` (uppercase)
- Soft status ACTIVE/INACTIVE
- Search, filter, pagination
- `/options` cho dropdown Sprint 2 (Goods Receipt)

## API

| Method | Endpoint |
|--------|----------|
| GET/POST | `/api/v1/suppliers` |
| GET | `/api/v1/suppliers/options` |
| GET/PUT | `/api/v1/suppliers/:id` |
| PATCH | `/api/v1/suppliers/:id/status` |

## FE

- Route `/suppliers` — dùng shared `PartnerList`

## Test

`backend/tests/supplier.test.js`
