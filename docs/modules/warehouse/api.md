# Warehouse — API Design & Documentation (Mục 13 + 18)

Base path: `/api/v1/warehouses`  
Auth: Bearer JWT  
Chuẩn lỗi: `{ status: "error", statusCode, message }`

---

## 13 / 18. Danh sách API

### 1) List warehouses

|              |                                             |
| ------------ | ------------------------------------------- |
| **Endpoint** | `/api/v1/warehouses`                        |
| **Method**   | `GET`                                       |
| **Mô tả**    | Danh sách kho có search, filter, pagination |
| **Quyền**    | `warehouses:read`                           |

**Query parameters**

| Param       | Type   | Required | Default     | Mô tả                                                    |
| ----------- | ------ | -------- | ----------- | -------------------------------------------------------- |
| `search`    | string | No       | —           | Tìm theo `name` hoặc `code` (contains, case-insensitive) |
| `status`    | enum   | No       | —           | `ACTIVE` \| `INACTIVE`                                   |
| `page`      | int    | No       | 1           | Trang (≥1)                                               |
| `limit`     | int    | No       | 10          | Số/trang (1–100)                                         |
| `sortBy`    | string | No       | `createdAt` | `name` \| `code` \| `createdAt` \| `updatedAt`           |
| `sortOrder` | string | No       | `desc`      | `asc` \| `desc`                                          |

**Response 200**

```json
{
	"data": [
		{
			"id": 1,
			"name": "Kho Trung Tâm",
			"code": "WH-HN-01",
			"address": "Hà Nội",
			"managerId": 2,
			"manager": { "id": 2, "username": "manager1", "email": "m@wms.com" },
			"status": "ACTIVE",
			"description": "Kho chính",
			"capacity": 1000,
			"createdAt": "2026-07-14T10:00:00.000Z",
			"updatedAt": "2026-07-14T10:00:00.000Z"
		}
	],
	"meta": {
		"page": 1,
		"limit": 10,
		"total": 1,
		"totalPages": 1
	}
}
```

**Errors:** 401, 403, 500

---

### 2) Get warehouse by ID

|              |                          |
| ------------ | ------------------------ |
| **Endpoint** | `/api/v1/warehouses/:id` |
| **Method**   | `GET`                    |
| **Mô tả**    | Chi tiết một kho         |
| **Quyền**    | `warehouses:read`        |

**Params:** `id` (integer)

**Response 200:** object warehouse (kèm `manager`)

**Errors:** 400 (id invalid), 401, 403, 404, 500

---

### 3) Create warehouse

|              |                      |
| ------------ | -------------------- |
| **Endpoint** | `/api/v1/warehouses` |
| **Method**   | `POST`               |
| **Mô tả**    | Tạo kho mới          |
| **Quyền**    | `warehouses:write`   |

**Request body**

```json
{
	"name": "Kho Trung Tâm",
	"code": "wh-hn-01",
	"address": "Hà Nội",
	"managerId": 2,
	"description": "Kho chính",
	"capacity": 1000,
	"status": "ACTIVE"
}
```

**Validation:** xem analysis §9 — `code` sẽ được normalize thành `WH-HN-01`

**Response 201:** warehouse vừa tạo

**Errors:** 400, 401, 403, 409, 500

---

### 4) Update warehouse

|              |                          |
| ------------ | ------------------------ |
| **Endpoint** | `/api/v1/warehouses/:id` |
| **Method**   | `PUT`                    |
| **Mô tả**    | Cập nhật thông tin kho   |
| **Quyền**    | `warehouses:write`       |

**Request body** (partial allowed)

```json
{
	"name": "Kho Trung Tâm 2",
	"code": "WH-HN-01",
	"address": "Hà Nội",
	"managerId": null,
	"description": "Updated",
	"capacity": 1200,
	"status": "ACTIVE"
}
```

> `managerId: null` = gỡ manager.

**Response 200:** warehouse đã cập nhật

**Errors:** 400, 401, 403, 404, 409, 500

---

### 5) Change status

|              |                                 |
| ------------ | ------------------------------- |
| **Endpoint** | `/api/v1/warehouses/:id/status` |
| **Method**   | `PATCH`                         |
| **Mô tả**    | Đổi trạng thái ACTIVE/INACTIVE  |
| **Quyền**    | `warehouses:write`              |

**Request body**

```json
{ "status": "INACTIVE" }
```

**Response 200**

```json
{ "id": 1, "status": "INACTIVE" }
```

**Errors:** 400, 401, 403, 404, 500

---

### 6) Active warehouses (helper cho form Sprint sau)

|              |                                                                   |
| ------------ | ----------------------------------------------------------------- |
| **Endpoint** | `/api/v1/warehouses/options`                                      |
| **Method**   | `GET`                                                             |
| **Mô tả**    | Danh sách gọn `{ id, name, code }` chỉ kho ACTIVE — dùng dropdown |
| **Quyền**    | `warehouses:read`                                                 |

**Response 200**

```json
[{ "id": 1, "name": "Kho Trung Tâm", "code": "WH-HN-01" }]
```

> Đặt route `/options` **trước** `/:id` để tránh conflict.

---

## Bảng HTTP Status tổng hợp

| Code | Khi nào                               |
| ---- | ------------------------------------- |
| 200  | Get/Update/Patch thành công           |
| 201  | Create thành công                     |
| 400  | Validation / id sai / manager invalid |
| 401  | Thiếu hoặc token hết hạn              |
| 403  | Không đủ permission                   |
| 404  | Không tìm thấy warehouse              |
| 409  | Trùng `code`                          |
| 500  | Lỗi không mong đợi                    |

## Swagger

Sau khi implement, cập nhật `backend/src/swagger.json` paths `/warehouses`, `/warehouses/{id}`, `/warehouses/{id}/status`, `/warehouses/options`.
