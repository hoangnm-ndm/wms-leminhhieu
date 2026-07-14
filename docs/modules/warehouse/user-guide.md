# Warehouse — User Guide (Mục 22)

## Ai dùng module này?

| Vai trò | Việc được làm |
|---------|----------------|
| Administrator | Toàn quyền |
| Warehouse Manager | Xem, tạo, sửa, bật/tắt kho |
| Warehouse Staff | Chỉ xem danh sách kho |

## Đăng nhập

1. Mở ứng dụng → trang Login  
2. Nhập email/password  
3. Vào Dashboard  

## Xem danh sách kho

1. Sidebar → **Warehouses**  
2. Xem bảng: Code, Name, Address, Manager, Capacity, Status  
3. Dùng ô **Search** để tìm theo tên hoặc mã  
4. Lọc **Status** nếu cần  
5. Chuyển trang bằng phân trang phía dưới  

## Thêm kho mới

1. Bấm **Add Warehouse**  
2. Điền:  
   - **Name** (bắt buộc)  
   - **Code** (bắt buộc, sẽ được viết hoa)  
   - Address, Capacity, Manager, Description (tuỳ chọn)  
3. Bấm **Save**  
4. Kho mới xuất hiện trong danh sách (mặc định Active)  

## Sửa kho

1. Tại dòng kho → **Edit**  
2. Sửa thông tin cần thiết  
3. Có thể gỡ Manager bằng chọn giá trị trống  
4. **Save**  

## Ngưng / kích hoạt kho

1. Tại dòng kho → nút Toggle status  
2. Active → Inactive (hoặc ngược lại)  
3. Kho Inactive vẫn xem được trong list (khi filter All/Inactive)  

> Từ Sprint 2: kho Inactive sẽ không dùng cho nhập/xuất.

## Lỗi thường gặp

| Thông báo | Cách xử lý |
|-----------|------------|
| Warehouse code already exists | Đổi mã khác |
| Manager is invalid or inactive | Chọn user Active khác |
| Forbidden | Liên hệ Admin cấp quyền |
