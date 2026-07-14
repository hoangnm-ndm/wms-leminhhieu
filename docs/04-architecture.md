# 04 — Kiến trúc hệ thống

## 1. High-level

```
┌──────────────┐     HTTPS/REST      ┌──────────────────┐
│   Frontend   │ ──────────────────► │     Backend      │
│ React + Vite │ ◄────────────────── │ Express + Prisma │
└──────────────┘     JSON + JWT      └────────┬─────────┘
                                              │
                         ┌────────────────────┼────────────────────┐
                         ▼                    ▼                    ▼
                  ┌────────────┐      ┌──────────────┐     ┌─────────────┐
                  │ PostgreSQL │      │ Cloudflare R2│     │   Pino Log  │
                  └────────────┘      └──────────────┘     └─────────────┘
```

## 2. Backend layered architecture

```
Route → Controller → Service → Repository → Prisma → PostgreSQL
```

| Layer      | Trách nhiệm                                | Không được làm                     |
| ---------- | ------------------------------------------ | ---------------------------------- |
| Route      | Map URL, gắn middleware                    | Business logic                     |
| Controller | Parse request, gọi service, trả response   | Business rules, query DB trực tiếp |
| Service    | Business logic, orchestration, transaction | HTTP status / Express `req`/`res`  |
| Repository | Truy vấn Prisma thuần                      | Business decision                  |
| Middleware | Auth, permission, error, upload            | Domain rules phức tạp              |

### Ví dụ luồng Login

1. `POST /api/v1/auth/login`
2. `auth.controller` nhận body
3. `auth.service` kiểm tra user, hash password, phát token
4. `user.repository` / `refreshToken.repository` đọc/ghi DB
5. Controller trả `{ accessToken, refreshToken, user }`

## 3. Frontend Feature-Based Architecture

```
frontend/src/
├── features/
│   ├── auth/
│   ├── users/
│   ├── warehouses/      # (sắp tới)
│   ├── products/
│   ├── suppliers/
│   └── customers/
├── components/          # UI dùng chung (layout, shadcn)
├── context/             # AuthContext
├── routes/              # RouteGuards
└── utils/               # api client, helpers
```

Mỗi feature nên có (khi hoàn thiện):

- `api.js` — gọi endpoint
- `hooks.js` — TanStack Query hooks
- `schemas.js` — Zod schemas
- `*List.jsx`, `*Form.jsx` — UI
- `index.js` — export

## 4. Auth & Permission model

- **Access Token (JWT):** ngắn hạn, gửi kèm `Authorization: Bearer <token>`
- **Refresh Token:** lưu DB, dùng để cấp access token mới
- **Permission codes:** dạng `resource:action` (vd: `products:write`)
- **ADMIN:** bypass permission check (hiện tại FE + BE)

## 5. API convention

- Base path: `/api/v1`
- RESTful resources: `/users`, `/warehouses`, `/products`, …
- Response lỗi thống nhất qua `errorHandler`
- Docs: Swagger tại `/api-docs`

## 6. Database principles

- Chuẩn hóa (3NF hợp lý cho MVP)
- Soft control bằng `status` enum thay vì xóa cứng khi có ràng buộc nghiệp vụ
- Index trên `code`/`sku`/`email` unique và các cột filter thường dùng
- File chỉ lưu `url` + metadata; binary ở R2

## 7. Mở rộng tương lai (không làm ngay)

- Inventory movements table (ledger)
- Multi-warehouse stock matrix
- Audit middleware tự động
- Export worker / queue (khi báo cáo nặng)

Các hướng này chỉ mở khi Sprint hiện tại ổn định.
