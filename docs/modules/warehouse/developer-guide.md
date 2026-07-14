# Warehouse — Developer Guide (Mục 23)

## Mục tiêu tài liệu

Giúp developer mới implement hoặc bảo trì module Warehouse đúng kiến trúc dự án.

## Đọc trước

1. `docs/04-architecture.md`  
2. `docs/modules/warehouse/analysis.md`  
3. Pattern tham chiếu: `user` module (routes → controller → service → repository)

## Thứ tự implement khuyến nghị

1. Prisma: thêm `@@index([status])`, `@@index([managerId])` → `db push`  
2. `warehouse.repository.js`  
3. `warehouse.service.js`  
4. `warehouse.controller.js` + Zod  
5. `warehouse.routes.js` → register `app.js`  
6. Cập nhật `swagger.json`  
7. `tests/warehouse.test.js`  
8. FE feature `features/warehouses/*`  
9. Wire `App.jsx` (bỏ placeholder)  
10. Cập nhật `docs/modules/STATUS.md`

## Quy tắc không được phá

- Business logic chỉ trong **Service**
- Không hard-delete warehouse
- Normalize `code` ở service, không tin tưởng client
- Route `/options` khai báo trước `/:id`
- Permission codes giữ nguyên: `warehouses:read` / `warehouses:write`

## Cách chạy test module

```bash
cd backend
npm test -- warehouse.test.js
```

## Checklist PR Module Warehouse

- [ ] API 6 endpoints hoạt động  
- [ ] FE list + dialog + states  
- [ ] Integration tests xanh  
- [ ] Swagger cập nhật  
- [ ] Docs module không lệch implementation  
- [ ] STATUS.md đánh dấu tiến độ  

## Mở rộng sau (không làm trong PR này)

- Chặn nhập/xuất kho INACTIVE  
- Zone / Bin location  
- Multi-warehouse transfer  
- Audit log thay đổi kho  

## Liên hệ điểm vào code (sau khi merge)

| Layer | Path dự kiến |
|-------|----------------|
| Route | `backend/src/routes/warehouse.routes.js` |
| FE Page | `frontend/src/features/warehouses/WarehousesList.jsx` |
| Docs | `docs/modules/warehouse/` |
