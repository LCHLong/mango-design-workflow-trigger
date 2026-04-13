# 🚀 Hướng dẫn Vận hành & Kiểm thử (Server Ops)

Tài liệu này hướng dẫn cách khởi chạy, debug và kiểm thử hệ thống API Trigger Engine trong môi trường thực tế (Kết nối MongoDB thật).

---

## 1. Cấu hình Môi trường (.env)

Trước khi khởi chạy, hãy đảm bảo file `.env` tại thư mục gốc có đầy đủ các thông số sau:

```env
PORT=3000
MONGO_URL=mongodb+srv://user:pass@cluster.mongodb.net/
MONGO_DB_NAME="trigger_engine_demo"
```

---

## 2. Khởi chạy Server

Sử dụng lệnh sau để khởi động Server với tính năng tự động nạp file `.env` (Native Node.js v22+):

```bash
npm run dev
```

**Dấu hiệu thành công:**
- `✔ Đã khớp cấu hình MongoDB (Database: trigger_engine_demo)`
- `✔ Đã nạp thành công 15 triggers.`
- `🚀 Universal Trigger API ready at http://localhost:3000`

---

## 3. Quy trình Kiểm thử (Testing)

### A. Kiểm thử Tối thượng (The Ultimate Test Suite)
Được cấu trúc lại để phù hợp với từng giai đoạn phát triển:

- `npm run test:api`: Chạy kiểm thử 8 API nghiệp vụ cơ bản (Groups, Products, Orders,...)
- `npm run test:advanced`: Chạy kiểm thử nâng cao 7 API chứng minh bao quát 12 MongoDB Operations (aggregate, bulkWrite, count,...)
- `npm run test:all`: **(Đề xuất 🚀)** Chạy cả 2 bộ test liên tiếp để kiểm chứng toàn hệ thống.

```bash
npm run test:all
```

### B. Kiểm thử Thủ công (Manual CURL)
Phù hợp để soi dữ liệu trong DB Compass sau mỗi bước.

**Bước 1: Tạo Group kèm thành viên**
```bash
curl -X POST http://localhost:3000/api/v1/groups \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Team Alpha", 
       "members": ["user_01", "user_02"]
     }'
```
*Ghi chú: Lấy mã ID trả về (ví dụ `G_XYZ`) để dùng cho bước sau.*

**Bước 2: Xóa Group và kiểm tra dọn dẹp (Cleanup)**
```bash
curl -X DELETE http://localhost:3000/api/v1/groups/G_XYZ
```

---

## 4. Công cụ Soi dữ liệu (Debugging Tools)

Hệ thống cung cấp sẵn các Endpoint đặc biệt để bạn kiểm tra trạng thái Database mà không cần mở Compass:

- **Xem toàn bộ DB**: `GET http://localhost:3000/debug/db`
- **Xem cụ thể bảng Thành viên**: `GET http://localhost:3000/debug/db/group_members`
- **Kiểm tra sức khỏe Server**: `GET http://localhost:3000/health`

---

## 5. Giải thích các Log quan trọng

Khi quan sát Terminal của Server, hãy chú ý các ký hiệu:

| Ký hiệu | Ý nghĩa |
|:---|:---|
| `[REAL-DB]` | Hành động đang tác động trực tiếp vào MongoDB thật. |
| `[V-DB MOCK]` | Đang chạy giả lập (do chưa có kết nối DB hoặc URI sai). |
| `[Skipped]` | Action bị bỏ qua do không thỏa mãn trường `condition`. |
| `[Rollback]` | Đang thực hiện hoàn tác dữ liệu do một bước sau đó bị lỗi. |
| `Payload` | Dữ liệu thực tế sau khi đã dịch các biến `{{...}}`. |

---

## 6. Mẹo nhỏ cho Nhà phát triển
- **Muốn chạy song song?** Thêm `"parallel": true` vào file JSON của Trigger.
- **Muốn đảm bảo dữ liệu sạch?** Luôn khai báo khối `"rollback": { ... }` cho các tác vụ `insert`.
- **Muốn xem Query?** Nhìn dòng `Query: { ... }` trong log Server mỗi khi thực hiện lệnh Xóa/Cập nhật.
