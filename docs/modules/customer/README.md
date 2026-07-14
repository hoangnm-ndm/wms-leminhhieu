# Module: Customer

| Hạng mục | Giá trị |
|----------|---------|
| Sprint | 1 |
| Epic | EPIC-06 |
| Permissions | `customers:read`, `customers:write` |
| Trạng thái | ✅ Implemented |

## Phạm vi

- CRUD customer master data
- Unique `code` (uppercase)
- Soft status ACTIVE/INACTIVE
- Search, filter, pagination
- `/options` cho dropdown Sprint 2 (Goods Issue)

## API

| Method | Endpoint |
|--------|----------|
| GET/POST | `/api/v1/customers` |
| GET | `/api/v1/customers/options` |
| GET/PUT | `/api/v1/customers/:id` |
| PATCH | `/api/v1/customers/:id/status` |

## FE

- Route `/customers` — dùng shared `PartnerList`

## Test

`backend/tests/customer.test.js`
