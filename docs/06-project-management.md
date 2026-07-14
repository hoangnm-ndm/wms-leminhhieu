# 06 — Quản lý dự án & Definition of Done

## 1. Vai trò trong quy trình

| Vai trò            | Trách nhiệm chính                    |
| ------------------ | ------------------------------------ |
| Product Manager    | Ưu tiên backlog, chốt phạm vi Sprint |
| Business Analyst   | Phân tích nghiệp vụ, BR, User Story  |
| Solution Architect | Kiến trúc, API/DB design             |
| UI/UX              | Layout, flow, states                 |
| FE / BE Dev        | Implementation theo design           |
| DB Architect       | Schema, index, integrity             |
| QA                 | Test strategy, acceptance            |
| DevOps             | Local/prod setup, deploy guide       |

Trong dự án cá nhân, một người có thể đóng nhiều vai — vẫn phải đi đủ bước.

## 2. Quy trình Module (bắt buộc)

Khi nhận yêu cầu thiết kế/xây dựng một Module, trình bày theo thứ tự:

1. Giới thiệu Module
2. Mục tiêu
3. Phân tích nghiệp vụ
4. User Story
5. Use Case
6. User Flow
7. Activity Flow
8. Business Rules
9. Validation Rules
10. Exception Cases
11. Permission Matrix
12. Database Design
13. API Design
14. Frontend Design
15. Backend Design
16. Acceptance Criteria
17. Testing Strategy
18. API Documentation
19. Database Documentation
20. Frontend Documentation
21. Backend Documentation
22. User Guide
23. Developer Guide

Sau khi PO duyệt thiết kế → mới triển khai code.

## 3. Definition of Done (Module)

Một Module **chỉ hoàn thành** khi đủ:

| Hạng mục                                 | Bắt buộc |
| ---------------------------------------- | -------- |
| Phân tích nghiệp vụ (1–11)               | ✅       |
| Database Design                          | ✅       |
| API Design                               | ✅       |
| Backend code (Route→Repo)                | ✅       |
| Frontend code (feature)                  | ✅       |
| Validation (Zod FE + BE)                 | ✅       |
| Permission gắn đúng                      | ✅       |
| API / DB / FE / BE docs                  | ✅       |
| User Guide                               | ✅       |
| Developer Guide                          | ✅       |
| Unit Test (service/validation tối thiểu) | ✅       |
| Integration Test (success + lỗi chính)   | ✅       |
| Cập nhật `modules/STATUS.md`             | ✅       |

## 4. Checklist trước khi đóng Module

```markdown
### Module: <Tên>

- [ ] Phân tích 23 mục đã lưu trong docs/modules/<name>/
- [ ] Prisma schema + migrate/push
- [ ] Seed permission (nếu có permission mới)
- [ ] API routes registered in app.js
- [ ] Swagger cập nhật
- [ ] FE route + sidebar + permission guard
- [ ] Empty / Loading / Error states
- [ ] Responsive cơ bản
- [ ] Tests xanh
- [ ] STATUS.md cập nhật
```

## 5. Ưu tiên làm việc hàng ngày

1. Module đang mở (WIP) — đóng DoD trước
2. Bug chặn Sprint hiện tại
3. Docs thiếu của module vừa xong
4. Module kế tiếp trong cùng Sprint
5. Không nhảy sang Sprint sau

## 6. Quy tắc phạm vi

- Không tự thêm CRM/ERP/AI/Realtime/PO/SO/Batch/Lot/Serial/Scanner/Mobile…
- Nếu có nhiều phương án thiết kế → so sánh ưu/nhược + khuyến nghị 1 phương án
- Nếu yêu cầu chưa rõ → nêu giả định trước khi làm

## 7. Theo dõi tiến độ

- Bảng tổng: [modules/STATUS.md](./modules/STATUS.md)
- Sprint board: [sprints/](./sprints/)
- Backlog features: [02-epics-and-features.md](./02-epics-and-features.md)

## 8. Cách đặt tên nhánh / commit (khuyến nghị)

```
feat(auth): add refresh token revoke
feat(warehouse): crud api and list page
fix(users): prevent deactivate self
docs(sprint-1): update warehouse analysis
test(auth): cover unauthorized cases
```

Chỉ commit khi được yêu cầu rõ ràng.
