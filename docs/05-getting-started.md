# 05 — Getting Started (Onboarding)

Hướng dẫn dành cho developer mới tiếp cận dự án trong ≤ 30 phút.

## Điều kiện trước

- Node.js **18+** (khuyến nghị 20 LTS)
- npm 9+
- Docker Desktop (cho PostgreSQL)
- Git
- Editor: Cursor / VS Code

## 1. Clone & cấu trúc

```bash
cd "Warehouse Management System - Le Minh Hieu"
ls
# backend/  frontend/  docs/  docker-compose.yml  README.md
```

## 2. Khởi động PostgreSQL (tuỳ chọn — nếu dùng Docker local)

```bash
npm run docker:up
# tương đương: docker compose up -d
```

- Host: `localhost`
- Port: **5433** (map từ container `5432`)
- User: `wms_user`
- Password: `wms_password`
- DB: `wms_db`

Connection string mẫu:

```
DATABASE_URL="postgresql://wms_user:wms_password@localhost:5433/wms_db?schema=public"
```

> Repo là **npm workspaces** (`backend` + `frontend`). Ưu tiên chạy lệnh từ thư mục gốc.

## 3. Cài đặt & cấu hình (từ root)

```bash
cp backend/.env.example backend/.env
# Chỉnh DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET trong backend/.env
npm run setup
# = npm install (cả 2 workspace) + db:push + db:seed
```

Biến môi trường backend (không commit `.env`):

```env
PORT=5050
DATABASE_URL=postgresql://wms_user:wms_password@localhost:5433/wms_db?schema=public
JWT_SECRET=change-me-access-secret
JWT_REFRESH_SECRET=change-me-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

## 4. Chạy ứng dụng

```bash
# Cả backend + frontend
npm run dev

# Hoặc tách riêng
npm run dev:backend
npm run dev:frontend
```

Kiểm tra:

- Health: `GET http://localhost:5050/health`
- Swagger: `http://localhost:5050/api-docs`
- Frontend: `http://localhost:5173`

Đăng nhập:

| Email           | Password      |
| --------------- | ------------- |
| `admin@wms.com` | `Admin123456` |

> Đổi mật khẩu admin sau khi demo / trước khi deploy thật.

## 5. Chạy test (Backend)

```bash
cd backend
npm test
```

Yêu cầu DB đã seed (có user admin).

## 6. Checklist ngày đầu

- [ ] Đọc `docs/01-product-overview.md`
- [ ] Đọc `docs/04-architecture.md`
- [ ] Xem `docs/modules/STATUS.md`
- [ ] Login thành công trên FE
- [ ] Gọi được `GET /api/v1/users` với Bearer token
- [ ] Biết module đang được ưu tiên trong Sprint hiện tại

## 7. Quy ước khi bắt đầu code

1. Chỉ làm module trong Sprint hiện tại
2. Business logic → Service
3. Không mở rộng phạm vi ngoài Master Prompt
4. Mỗi PR/module phải cập nhật docs tương ứng
5. Không commit `.env`, secrets, `node_modules`

## 8. Troubleshooting nhanh

| Triệu chứng            | Cách xử lý                                        |
| ---------------------- | ------------------------------------------------- |
| Không kết nối DB       | Kiểm tra `docker compose ps`, port 5433           |
| Login 401 sau seed     | Chạy lại `npm run db:seed`                        |
| CORS lỗi               | Backend CORS đang `origin: true`; kiểm tra URL FE |
| Prisma Client outdated | `npx prisma generate`                             |
| Port 5000/5173 bận     | Đổi `PORT` hoặc cấu hình Vite                     |

## 9. Tài liệu tiếp theo

- Quản lý dự án & DoD: [06-project-management.md](./06-project-management.md)
- Epics: [02-epics-and-features.md](./02-epics-and-features.md)
- Sprint 1: [sprints/sprint-1.md](./sprints/sprint-1.md)
