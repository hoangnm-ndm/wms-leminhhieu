# Warehouse — Database Design (Mục 12 + 19)

## 12. Database Design

### 12.1 Danh sách bảng liên quan

| Bảng | Vai trò |
|------|---------|
| `warehouses` | Bảng chính module |
| `users` | Manager (FK tùy chọn) |

### 12.2 Bảng `warehouses`

| Cột | Kiểu | Null | Default | PK/FK/UQ | Mô tả |
|-----|------|------|---------|----------|-------|
| `id` | SERIAL / Int | NO | autoincrement | **PK** | Khóa chính |
| `name` | VARCHAR / String | NO | — | | Tên kho |
| `code` | VARCHAR / String | NO | — | **UQ** | Mã kho (uppercase) |
| `address` | TEXT / String | YES | null | | Địa chỉ |
| `manager_id` | INT | YES | null | **FK → users.id** | Người quản lý |
| `status` | ENUM(`ACTIVE`,`INACTIVE`) | NO | `ACTIVE` | | Trạng thái |
| `description` | TEXT / String | YES | null | | Mô tả |
| `capacity` | FLOAT | YES | null | | Sức chứa |
| `created_at` | TIMESTAMP | NO | now() | | Ngày tạo |
| `updated_at` | TIMESTAMP | NO | updatedAt | | Ngày cập nhật |

### 12.3 Index

| Index | Cột | Lý do |
|-------|-----|-------|
| PK | `id` | Truy xuất theo ID |
| UNIQUE | `code` | BR-WH-01 + lookup nhanh |
| INDEX (khuyến nghị thêm) | `status` | Filter list theo status |
| INDEX (khuyến nghị thêm) | `manager_id` | Join/filter theo manager |
| INDEX (optional) | `name` | Search LIKE theo tên (có thể dùng trigram sau) |

> Schema hiện tại đã có unique `code`. Khi implement sẽ bổ sung `@@index([status])` và `@@index([managerId])` nếu chưa có — thay đổi nhỏ, không phá dữ liệu.

### 12.4 Relationship & Cardinality

```
User (1) ──────< (0..*) Warehouse   [qua manager_id]
     "Một User có thể quản lý nhiều kho"
     "Một Warehouse có tối đa một manager"
```

| Quan hệ | Cardinality | onDelete |
|---------|-------------|----------|
| Warehouse.manager → User | N : 1 (optional) | `SetNull` |

### 12.5 Enum

```prisma
enum WarehouseStatus {
  ACTIVE
  INACTIVE
}
```

### 12.6 Lý do thiết kế

| Quyết định | Lý do |
|------------|-------|
| `code` unique riêng, không dùng `id` làm mã nghiệp vụ | Người dùng/tra cứu nghiệp vụ cần mã ổn định, dễ nhớ |
| Soft status thay vì delete | Giữ toàn vẹn khi Sprint 2 có chứng từ/tồn |
| `manager_id` nullable + SetNull | Kho vẫn tồn tại nếu user bị xóa/ngưng |
| `capacity` Float nullable | Không bắt buộc; SME có thể không dùng |
| Không tách bảng WarehouseLocation | Ngoài phạm vi MVP |

### 12.7 Prisma model (hiện tại + index đề xuất)

```prisma
model Warehouse {
  id          Int             @id @default(autoincrement())
  name        String
  code        String          @unique
  address     String?
  managerId   Int?            @map("manager_id")
  status      WarehouseStatus @default(ACTIVE)
  description String?
  capacity    Float?
  createdAt   DateTime        @default(now()) @map("created_at")
  updatedAt   DateTime        @updatedAt @map("updated_at")

  manager     User?           @relation("WarehouseManager", fields: [managerId], references: [id], onDelete: SetNull)

  @@index([status])
  @@index([managerId])
  @@map("warehouses")
}
```

---

## 19. Database Documentation

### ER tóm tắt

```
┌──────────┐       manager_id        ┌────────────┐
│  users   │◄────────────────────────│ warehouses │
└──────────┘                         └────────────┘
```

### Migration plan Sprint 1

1. `npx prisma db push` (hoặc migrate) sau khi thêm index  
2. Không cần seed warehouse mặc định (optional: 1 kho DEMO)  
3. Không đổi tên cột đã có  

### Data integrity checklist

- [x] PK  
- [x] Unique code  
- [x] FK manager  
- [x] Enum status  
- [ ] Index status/managerId (bổ sung khi implement)
