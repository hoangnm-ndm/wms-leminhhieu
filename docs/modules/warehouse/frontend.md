# Warehouse — Frontend Design & Documentation (Mục 14 + 20)

## 14. Frontend Design

### Layout

- Dùng `DashboardLayout` hiện có (sidebar + header mobile + outlet)
- Route: `/warehouses`
- Guard: `ProtectedRoute` + `requiredPermission="warehouses:read"`
- Nút Create/Edit/Toggle chỉ hiện khi user có `warehouses:write` (hoặc role ADMIN)

### Sidebar

- Item đã có: `{ name: 'Warehouses', href: '/warehouses', icon: Warehouse, permission: 'warehouses:read' }`
- Thay placeholder bằng feature thật

### Header trang

- Title: **Warehouses**
- Subtitle ngắn: “Quản lý danh mục kho”
- Primary CTA: **Add Warehouse** (permission write)

### Breadcrumb

```
Dashboard / Warehouses
```

(Có thể text đơn giản phía trên title nếu chưa có component Breadcrumb dùng chung.)

### Search

- Input debounce ~300ms
- Search theo name hoặc code
- Icon `Search` (Lucide)

### Filter

- Select Status: All / ACTIVE / INACTIVE
- Nằm cùng hàng với search (responsive: stack trên mobile)

### Sort

- MVP: sort mặc định `createdAt desc` từ API
- Optional UI: click header cột Name/Code (P1 — có thể làm sau nếu kịp)

### Pagination

- Hiển thị page size + prev/next (hoặc numbered đơn giản)
- Đồng bộ `page`, `limit` với query API
- TanStack Query key: `['warehouses', { search, status, page, limit }]`

### Form (Dialog)

Dùng `Dialog` shadcn sẵn có + React Hook Form + Zod.

| Field | Control |
|-------|---------|
| name | Input text |
| code | Input text (hint: sẽ uppercase) |
| address | Input text |
| capacity | Input number |
| managerId | Select users (fetch `/users` hoặc endpoint gọn) |
| description | Textarea / Input |
| status | Select ACTIVE/INACTIVE (create default ACTIVE) |

- Create: dialog trống  
- Edit: prefill từ row  
- Submit loading disable nút  
- Hiển thị lỗi API phía trên form

### Table

Cột đề xuất:

| Cột | Nội dung |
|-----|----------|
| Code | badge/mono |
| Name | text |
| Address | truncate |
| Manager | username hoặc "—" |
| Capacity | số hoặc "—" |
| Status | badge Active/Inactive |
| Actions | Edit, Toggle status |

### Empty State

- Icon Warehouse + “Chưa có kho nào” + CTA Add (nếu có write)

### Loading State

- Skeleton hàng hoặc text “Loading warehouses…” trong Card

### Error State

- Banner lỗi + nút Retry (invalidate query)

### Responsive

- Mobile: table scroll ngang hoặc card list đơn giản
- Dialog full-width trên mobile
- Filter/search xếp dọc

### Cấu trúc feature (Feature-Based)

```
frontend/src/features/warehouses/
├── api.js              # axios calls
├── schemas.js          # Zod
├── hooks.js            # useWarehouses, mutations
├── WarehousesList.jsx  # page chính
├── WarehouseForm.jsx   # form trong dialog
└── index.js
```

### UI library

Ưu tiên components sẵn có: `Button`, `Input`, `Select`, `Card`, `Dialog`.  
Bổ sung `Badge`/`Textarea` chỉ khi cần và giữ style Tailwind hiện tại.

---

## 20. Frontend Documentation

### Route đăng ký (`App.jsx`)

```jsx
<Route element={<ProtectedRoute requiredPermission="warehouses:read" />}>
  <Route path="/warehouses" element={<WarehousesList />} />
</Route>
```

### Query keys

| Key | Mục đích |
|-----|----------|
| `['warehouses', filters]` | List |
| `['warehouse', id]` | Detail (nếu dùng) |
| `['warehouse-options']` | Dropdown ACTIVE |
| `['users']` | Chọn manager (reuse) |

### States bắt buộc khi demo DoD

- [ ] Loading  
- [ ] Empty  
- [ ] Error  
- [ ] Success list  
- [ ] Validation lỗi trên form  
- [ ] 403 → redirect `/unauthorized` (qua guard)
