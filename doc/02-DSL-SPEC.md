# 🧩 Đặc tả Chi tiết Schema JSON DSL

Tài liệu này hướng dẫn cách xây dựng các đối tượng JSON để hệ thống Trigger có thể hiểu và thực thi chính xác.


## 1. Cấu trúc Gốc (`TriggerDSL`)

```typescript
{
  "trigger_id": "string",       // ID định danh duy nhất
  "event": "string",            // Tên API event (ví dụ: api.v1.order)
  "global_condition": "string", // [Tùy chọn] Điều kiện chạy trigger
  "actions": Action[]           // Danh sách các hành động
}
```

## 2. Các loại Action hỗ trợ

### A. MongoDB Action (`type: 'mongodb'`)
Dùng để thao tác với cơ sở dữ liệu.

| Trường | Mô tả | Ví dụ |
| :--- | :--- | :--- |
| `collection` | Tên bảng cần tác động | `order_logs` |
| `operation` | Loại lệnh (insert, update, delete...) | `insertMany` |
| `dataSource` | (Dùng cho insertMany) Path tới mảng | `request.body.items` |
| `data` | Nội dung dữ liệu bạn muốn lưu (Dành cho thêm/sửa 1 bản ghi). | `{"status": "paid"}` |
| `mapping` | "Cái khuôn" để biến một danh sách thô thành nhiều bản ghi trong DB. | `{"id": "{{item}}"}` |

### B. HTTP Action (`type: 'http'`)
Dùng để gọi API bên ngoài (Webhook).

| Trường | Mô tả | Ví dụ |
| :--- | :--- | :--- |
| `url` | Địa chỉ API đích | `http://api.ghn.vn/v2/` |
| `method` | Phương thức HTTP | `POST` |
| `headers` | Các header đi kèm | `{"Token": "xyz"}` |
| `body` | Nội dung JSON gửi đi | `{"msg": "Hello"}` |

---

## 3. Hệ thống Biến động (Variables)

Hệ thống cung cấp khả năng nội suy dữ liệu thực thông qua cú pháp `{{path}}`.

### Các nguồn dữ liệu khả dụng:
1.  `request.body`: Dữ liệu đầu vào của API.
2.  `request.query`: Các tham số trên URL.
3.  `result`: Kết quả API vừa thực hiện xong.
4.  `auth`: Thông tin người dùng (ID, Role...).
5.  `env.now`: Thời gian hiện tại.
6.  `actions.[id]`: Kết quả của một action trước đó nếu có đặt `outputKey`.

---

## 4. Ví dụ Cấu hình Hoàn chỉnh

```json
{
  "trigger_id": "after_order_success",
  "event": "order.completed",
  "actions": [
    {
      "id": "save_to_log",
      "type": "mongodb",
      "collection": "audit",
      "operation": "insert",
      "outputKey": "db_log",
      "data": { "msg": "Order {{result.id}} saved" }
    },
    {
      "id": "notify_shipping",
      "type": "http",
      "url": "https://api.shipping.com",
      "method": "POST",
      "body": { "log_id": "{{actions.db_log.insertedId}}" }
    }
  ]
}
```
