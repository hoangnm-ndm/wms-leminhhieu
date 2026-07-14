# 07 — Tech Stack & ràng buộc

## Frontend (bắt buộc)

| Package               | Mục đích                        |
| --------------------- | ------------------------------- |
| React + Vite          | SPA                             |
| JavaScript ES6+       | Ngôn ngữ — **không TypeScript** |
| React Router          | Routing                         |
| Axios                 | HTTP client                     |
| TanStack Query        | Server state                    |
| React Hook Form + Zod | Form + validation               |
| Shadcn UI + Tailwind  | UI system                       |
| TanStack Table        | Bảng dữ liệu                    |
| Recharts              | Biểu đồ Dashboard               |
| Lucide React          | Icon                            |
| Vitest + RTL          | Test (bổ sung khi làm FE test)  |

## Backend (bắt buộc)

| Package             | Mục đích         |
| ------------------- | ---------------- |
| Node.js + Express   | REST API         |
| Prisma + PostgreSQL | ORM + DB         |
| JWT + Refresh Token | Auth             |
| Zod                 | Validation       |
| Multer              | Upload multipart |
| Cloudflare R2       | Object storage   |
| Pino                | Logger           |
| Swagger UI          | API docs         |
| Jest + Supertest    | Test             |

## File storage

R2 lưu: ảnh sản phẩm, hóa đơn, PDF, Excel, tài liệu.  
DB chỉ lưu URL + metadata.

## Kiến trúc bắt buộc

- FE: Feature-Based
- BE: Route → Controller → Service → Repository → Prisma
- Business logic chỉ trong Service

## Nguyên tắc chất lượng

SOLID · DRY · KISS · Clean Architecture · RESTful · Modular · Responsive · Maintainable · Scalable (ở mức SME MVP)
