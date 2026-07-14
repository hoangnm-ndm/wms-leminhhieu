# Warehouse Management System (WMS)

Hệ thống Quản lý Kho dành cho doanh nghiệp vừa và nhỏ (SME).  
Mục tiêu: **MVP Production-Ready** trong khoảng 2–3 tuần, kiến trúc rõ ràng, dễ mở rộng và bảo trì.

---

## Trạng thái dự án

| Sprint       | Phạm vi                                                               | Trạng thái      |
| ------------ | --------------------------------------------------------------------- | --------------- |
| **Sprint 1** | Auth, User, Role & Permission, Warehouse, Product, Supplier, Customer | ✅ Hoàn thành   |
| **Sprint 2** | Goods Receipt, Goods Issue, Inventory, Dashboard                      | ⚪ Chưa bắt đầu |
| **Sprint 3** | Stock Take, Stock Adjustment, Report, Audit Log, Docs, Test, Deploy   | ⚪ Chưa bắt đầu |

Chi tiết tiến độ từng module: [docs/modules/STATUS.md](./docs/modules/STATUS.md)

---

## Stack công nghệ

| Tầng     | Công nghệ                                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend | React, Vite, JavaScript (ES6+), React Router, Axios, TanStack Query, React Hook Form, Zod, Shadcn UI, Tailwind CSS, TanStack Table, Recharts, Lucide React |
| Backend  | Node.js, Express.js, Prisma ORM, JWT + Refresh Token, Multer, Cloudflare R2, Pino, Swagger/OpenAPI                                                         |
| Database | PostgreSQL                                                                                                                                                 |
| Test     | Frontend: Vitest + RTL · Backend: Jest + Supertest                                                                                                         |

> **Không dùng TypeScript.**

---

## Cấu trúc thư mục

```
.
├── package.json             # npm workspaces (backend + frontend)
├── package-lock.json        # Lockfile chung
├── .gitignore
├── backend/                 # REST API (Express + Prisma)
│   ├── prisma/
│   ├── src/
│   └── tests/
├── frontend/                # React SPA (Feature-based)
│   └── src/
├── docs/
└── docker-compose.yml
```

---

## Bắt đầu nhanh

Xem hướng dẫn đầy đủ: **[docs/05-getting-started.md](./docs/05-getting-started.md)**

Repo dùng **npm workspaces** — cài và chạy từ thư mục gốc:

```bash
# 1. Database (nếu dùng Docker local)
npm run docker:up

# 2. Cài dependencies (backend + frontend) + sync DB + seed
cp backend/.env.example backend/.env   # nếu chưa có — chỉnh DATABASE_URL / JWT
npm run setup

# 3. Chạy cả Backend + Frontend
npm run dev
# Backend:  http://localhost:5050  (theo PORT trong .env)
# Frontend: http://localhost:5173
# Swagger:  http://localhost:5050/api-docs
```

### Scripts gốc hữu ích

| Lệnh | Mô tả |
|------|--------|
| `npm run dev` | Chạy song song backend + frontend |
| `npm run dev:backend` | Chỉ API |
| `npm run dev:frontend` | Chỉ UI |
| `npm run test` | Integration tests backend |
| `npm run build` | Build frontend production |
| `npm run db:push` / `db:seed` | Prisma sync & seed |
| `npm run docker:up` | Khởi động PostgreSQL |

**Tài khoản mặc định (sau seed):**

| Email           | Password      | Role  |
| --------------- | ------------- | ----- |
| `admin@wms.com` | `Admin123456` | ADMIN |

Swagger UI: `http://localhost:5000/api-docs`

---

## Tài liệu

| Tài liệu                                                         | Mô tả                |
| ---------------------------------------------------------------- | -------------------- |
| [docs/README.md](./docs/README.md)                               | Mục lục tài liệu     |
| [docs/01-product-overview.md](./docs/01-product-overview.md)     | Tổng quan sản phẩm   |
| [docs/02-epics-and-features.md](./docs/02-epics-and-features.md) | Epic & tính năng     |
| [docs/03-roadmap-sprints.md](./docs/03-roadmap-sprints.md)       | Lộ trình Sprint      |
| [docs/04-architecture.md](./docs/04-architecture.md)             | Kiến trúc hệ thống   |
| [docs/05-getting-started.md](./docs/05-getting-started.md)       | Onboarding người mới |
| [docs/06-project-management.md](./docs/06-project-management.md) | Quản lý dự án & DoD  |
| [docs/modules/STATUS.md](./docs/modules/STATUS.md)               | Theo dõi module      |

---

## Phạm vi (In / Out)

**Trong phạm vi:** Quản lý hàng hóa, kho, nhập/xuất, tồn kho, kiểm kê, điều chỉnh tồn, NCC, khách hàng, dashboard, báo cáo, người dùng, phân quyền, audit log.

**Ngoài phạm vi (không tự bổ sung):** CRM, ERP, POS, AI, Chat, Notification, Socket Realtime, Workflow Approval, PO/SO, Batch/Lot/Serial, Barcode/QR Scanner, Mobile App, Multi-company, Kế toán, Marketing.

---

## Nguyên tắc phát triển

- Hoàn thành **một Module** (phân tích → thiết kế → code → test → docs) trước khi sang module khác
- Chỉ làm đúng phạm vi Sprint hiện tại
- Business logic chỉ nằm trong **Service**
- Frontend theo **Feature-Based Architecture**
- Definition of Done: xem [docs/06-project-management.md](./docs/06-project-management.md)

---

## License

Dự án giáo dục / cá nhân — Warehouse Management System.
