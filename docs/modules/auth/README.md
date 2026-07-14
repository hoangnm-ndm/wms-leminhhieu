# Module: Authentication

## Trạng thái: 🟡 Partial (code có sẵn, docs phân tích 23 mục chưa đầy đủ)

## Phạm vi

- Login bằng email/password
- Access Token (JWT) + Refresh Token
- Logout / revoke refresh token
- Middleware `authenticate` + `authorize(permission)`

## Entry points

| Tầng | Đường dẫn |
|------|-----------|
| Routes | `backend/src/routes/auth.routes.js` |
| Controller | `backend/src/controllers/auth.controller.js` |
| Service | `backend/src/services/auth.service.js` |
| FE Login | `frontend/src/features/auth/Login.jsx` |
| Auth Context | `frontend/src/context/AuthContext.jsx` |
| Tests | `backend/tests/auth.test.js` |

## API nhanh

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/v1/auth/login` | Đăng nhập |
| POST | `/api/v1/auth/refresh` | Cấp access token mới |
| POST | `/api/v1/auth/logout` | Thu hồi refresh token |

## Việc còn lại (đóng DoD)

- [ ] Viết đủ `analysis.md` (23 mục)
- [ ] Bổ sung test Unauthorized/Forbidden đầy đủ hơn
- [ ] User Guide + Developer Guide chi tiết

## Tài khoản seed

`admin@wms.com` / `Admin123456` (role ADMIN)
