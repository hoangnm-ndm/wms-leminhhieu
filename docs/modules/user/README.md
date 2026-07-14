# Module: User

## Trạng thái: 🟡 Partial

## Phạm vi

- Danh sách user
- Tạo / cập nhật user
- Gán role
- Bật/tắt trạng thái

## Entry points

| Tầng | Đường dẫn |
|------|-----------|
| Routes | `backend/src/routes/user.routes.js` |
| Service | `backend/src/services/user.service.js` |
| FE | `frontend/src/features/users/UsersList.jsx` |

## Permissions

- `users:read`
- `users:write`

## Việc còn lại

- [ ] Docs 23 mục đầy đủ
- [ ] Pagination/search chuẩn hóa nếu chưa đủ
- [ ] Integration test phủ Conflict / Forbidden
