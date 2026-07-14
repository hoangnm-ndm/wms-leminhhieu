# Warehouse — Backend Design & Documentation (Mục 15 + 21)

## 15. Backend Design

### Route

File: `backend/src/routes/warehouse.routes.js`

```
GET    /                 → list          (warehouses:read)
GET    /options          → options       (warehouses:read)  // trước /:id
GET    /:id              → getById       (warehouses:read)
POST   /                 → create        (warehouses:write)
PUT    /:id              → update        (warehouses:write)
PATCH  /:id/status       → patchStatus   (warehouses:write)
```

Đăng ký trong `app.js`:

```js
app.use('/api/v1/warehouses', warehouseRoutes);
```

### Controller

File: `backend/src/controllers/warehouse.controller.js`

- Parse params/query/body
- Zod `safeParse`
- Gọi service
- `res.status(...).json(...)`
- `next(error)` khi lỗi  
**Không** chứa business rules (unique code, manager ACTIVE…)

### Service

File: `backend/src/services/warehouse.service.js`

Trách nhiệm:

- Normalize `code` → `trim().toUpperCase()`
- Check trùng code (create/update)
- Validate manager tồn tại + ACTIVE (qua userRepository)
- Phân trang / filter / sort
- Throw error với `statusCode` (400/404/409)

### Repository

File: `backend/src/repositories/warehouse.repository.js`

Chỉ Prisma:

- `findMany` + `count` (list)
- `findById` (include manager select)
- `findByCode`
- `create` / `update` / `updateStatus`
- `findActiveOptions`

### Prisma Model

Dùng model `Warehouse` hiện có + bổ sung index (xem `database.md`).

### Validation (Zod — controller hoặc `validators/warehouse.validator.js`)

```js
// create
{
  name: z.string().min(2).max(100),
  code: z.string().min(2).max(30),
  address: z.string().max(255).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  capacity: z.coerce.number().min(0).optional().nullable(),
  managerId: z.coerce.number().int().positive().optional().nullable(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
}
```

Service normalize code rồi kiểm tra pattern `/^[A-Z0-9_-]+$/`.

### Middleware

- `protect` (JWT)
- `authorize('warehouses:read' | 'warehouses:write')`
- `errorHandler` dùng chung

### Upload Service

Không áp dụng cho Warehouse Sprint 1.

### Transaction

Không cần transaction cho CRUD đơn bảng.  
(Sprint 2 mới cần transaction khi nhập/xuất.)

---

## 21. Backend Documentation

### Cây file mới

```
backend/src/
├── routes/warehouse.routes.js
├── controllers/warehouse.controller.js
├── services/warehouse.service.js
├── repositories/warehouse.repository.js
└── (optional) validators/warehouse.validator.js
```

### Dependency nội bộ

```
warehouse.service
  ├── warehouse.repository
  └── user.repository          # validate manager
```

### Chuẩn lỗi

Giống User module: `const error = new Error('...'); error.statusCode = 409; throw error;`

### Test file

`backend/tests/warehouse.test.js` — xem `testing.md`
