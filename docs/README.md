# Tài liệu dự án WMS

Thư mục này là nguồn sự thật (source of truth) cho phân tích, thiết kế, onboarding và quản lý dự án.

## Mục lục

### Cấp dự án

| #   | Tài liệu                                            | Mục đích                                  |
| --- | --------------------------------------------------- | ----------------------------------------- |
| 01  | [product-overview.md](./01-product-overview.md)     | Sản phẩm là gì, ai dùng, giá trị mang lại |
| 02  | [epics-and-features.md](./02-epics-and-features.md) | Epic chính & backlog tính năng            |
| 03  | [roadmap-sprints.md](./03-roadmap-sprints.md)       | Lộ trình Sprint 1–3                       |
| 04  | [architecture.md](./04-architecture.md)             | Kiến trúc FE/BE/DB                        |
| 05  | [getting-started.md](./05-getting-started.md)       | Hướng dẫn người mới chạy dự án            |
| 06  | [project-management.md](./06-project-management.md) | Quy trình, DoD, checklist module          |
| 07  | [tech-stack.md](./07-tech-stack.md)                 | Công nghệ bắt buộc & ràng buộc            |

### Theo dõi module

| Tài liệu                                 | Mục đích                               |
| ---------------------------------------- | -------------------------------------- |
| [modules/STATUS.md](./modules/STATUS.md) | Bảng tiến độ tất cả module             |
| [modules/](./modules/)                   | Tài liệu chi tiết từng module (23 mục) |

### Sprint

| Tài liệu                                     | Mục đích                                |
| -------------------------------------------- | --------------------------------------- |
| [sprints/sprint-1.md](./sprints/sprint-1.md) | Sprint 1 — Master Data & Auth           |
| [sprints/sprint-2.md](./sprints/sprint-2.md) | Sprint 2 — Nhập/Xuất/Tồn/Dashboard      |
| [sprints/sprint-3.md](./sprints/sprint-3.md) | Sprint 3 — Kiểm kê/Báo cáo/Audit/Deploy |

## Quy ước tài liệu module

Mỗi module trong `docs/modules/<module-name>/` phải có:

1. `README.md` — tóm tắt + link nhanh
2. `analysis.md` — mục 1–11 (nghiệp vụ, user story, BR, permission…)
3. `database.md` — Database Design
4. `api.md` — API Design + API Documentation
5. `frontend.md` — Frontend Design + FE Documentation
6. `backend.md` — Backend Design + BE Documentation
7. `testing.md` — Testing Strategy & Acceptance Criteria
8. `user-guide.md` — Hướng dẫn người dùng
9. `developer-guide.md` — Hướng dẫn developer

> Khi được yêu cầu thiết kế/xây dựng một Module, phân tích đầy đủ 23 mục theo Master Prompt trước khi code.

## Người mới bắt đầu từ đâu?

1. Đọc [01-product-overview.md](./01-product-overview.md)
2. Đọc [05-getting-started.md](./05-getting-started.md) và chạy local
3. Xem [modules/STATUS.md](./modules/STATUS.md) để biết module đang làm
4. Đọc [04-architecture.md](./04-architecture.md) trước khi sửa code
5. Làm theo DoD trong [06-project-management.md](./06-project-management.md)
