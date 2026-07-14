# Module: Product (+ Category)

| Hạng mục | Giá trị |
|----------|---------|
| Sprint | 1 |
| Epic | EPIC-04 |
| Permissions | `products:read`, `products:write` |
| Trạng thái | ✅ Implemented |

## Phạm vi

- CRUD **Product Category**
- CRUD **Product** (SKU unique, unit, min/max stock, status)
- Search / filter / pagination
- `imageUrl` optional (URL string — R2 upload có thể bổ sung khi có credentials)
- Không xóa cứng product — dùng status ACTIVE/INACTIVE
- Không xóa category nếu còn products (409)

## API

| Method | Endpoint |
|--------|----------|
| GET/POST | `/api/v1/product-categories` |
| GET | `/api/v1/product-categories/options` |
| GET/PUT/DELETE | `/api/v1/product-categories/:id` |
| GET/POST | `/api/v1/products` |
| GET/PUT | `/api/v1/products/:id` |
| PATCH | `/api/v1/products/:id/status` |

## FE

- Route `/products`
- Tab Products + Categories
- Dialog create/edit, empty/loading/error states

## Test

`backend/tests/product.test.js`

## Entry points

- BE: `routes/product.routes.js`, `routes/category.routes.js`
- FE: `frontend/src/features/products/ProductsList.jsx`
