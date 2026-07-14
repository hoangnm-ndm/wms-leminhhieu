# Sprint 1 — Completion Report

**Ngày:** 2026-07-14  
**Trạng thái:** ✅ Hoàn thành MVP Sprint 1

## Phạm vi đã giao

| Module | BE | FE | Test | Docs |
|--------|----|----|------|------|
| Authentication | ✅ | ✅ | ✅ | ✅ |
| User | ✅ | ✅ | ✅ | ✅ |
| Role & Permission | ✅ | ✅ (read-only UI) | ✅ (qua auth/user) | ✅ |
| Warehouse | ✅ | ✅ | ✅ | ✅ |
| Product + Category | ✅ | ✅ | ✅ | ✅ |
| Supplier | ✅ | ✅ | ✅ | ✅ |
| Customer | ✅ | ✅ | ✅ | ✅ |

## Kết quả kiểm thử

```
Test Suites: 5 passed, 5 total
Tests:       46 passed, 46 total
```

Files:

- `tests/auth.test.js`
- `tests/warehouse.test.js`
- `tests/product.test.js`
- `tests/supplier.test.js`
- `tests/customer.test.js`

Frontend: `npm run build` thành công.

## Quyết định kỹ thuật Sprint 1

1. Soft status thay hard-delete cho Warehouse/Product/Supplier/Customer  
2. Code/SKU normalize uppercase  
3. Pagination server-side `{ data, meta }`  
4. Product image: lưu `imageUrl` (URL) — R2 upload khi có credentials  
5. Dashboard Sprint 1: KPI master-data thật (không fake nhập/xuất)

## Cách chạy thử

```bash
# DB + seed
cd backend && npx prisma db push && npm run db:seed && npm run dev

# FE
cd frontend && npm run dev
```

Login: `admin@wms.com` / `Admin123456`

## Ngoài phạm vi (Sprint 2+)

Goods Receipt, Goods Issue, Inventory quantity, Dashboard charts nhập/xuất, Stock Take, Reports, Audit Log.
