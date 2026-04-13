# 05. Hướng dẫn Sử dụng Swagger UI

> [!TIP]
> **🚀 GIAO DIỆN TƯƠNG TÁC SWAGGER ĐÃ SẴN SÀNG!**
> 
> Thay vì đọc tài liệu API khô khan hay sử dụng màn hình Terminal đen ngòm để CURL, bạn có thể thực hành trực tiếp với toàn bộ 15 API ngay trên trình duyệt mà không cần cài thêm Postman!

## 1. Cách truy cập (Cách mở)
1. Đảm bảo máy chủ Node.js đang hoạt động (Chạy lệnh `npm run dev`).
2. Mở trình duyệt web của bạn.
3. Truy cập vào địa chỉ 👉 **[http://localhost:3000/](http://localhost:3000/)**
4. Trình duyệt sẽ tự động điều hướng bạn sang trang hiển thị Swagger UI tuyệt đẹp tại `/api-docs`.

## 2. Cách thao tác (Cách dùng)
Giao diện Swagger được sinh ra để tự động hóa quá trình chạy API. Không cần gõ lại code JSON, mọi thứ đã được chuẩn hóa. Đặc biệt các biến **Default Values** đã được đặt sẵn. Cụ thể:

- **Bước 1:** Kéo xuống danh sách và tìm kiếm đường dẫn bạn muốn kiểm thử (Ví dụ: `POST /api/v1/orders`).
- **Bước 2:** Click thẳng vào đó để mở rộng thông tin của API.
- **Bước 3:** Ở góc trên bên phải của bảng API đó, bấm nút **"Try it out"**.
- **Bước 4:** Bạn sẽ thấy ô Request Body trống đã chuyển thành trạng thái chỉnh sửa được, và dữ liệu JSON mẫu đã nằm sẵn ở bên trong. Bạn có thể thay đổi số liệu tùy ý.
- **Bước 5:** Bấm thanh màu canh **"Execute"** bự chà bá ở bên dưới.

Ngay lập tức, bạn sẽ nhận được Response Body trả về màu đen như thật, bao gồm cả HTTP Status (200, 201) và Header gốc.

Chúc bạn có những phút giây trải nghiệm API tương tác tuyệt vời!
