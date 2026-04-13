# 📖 Bảng Tra cứu API & Trigger DSL

> [!TIP]
> Hệ thống hiện tại đã hỗ trợ giao diện API trực quan trên trình duyệt thay thế cho Postman. Để xem cách chạy và kiểm thử qua giao diện, vui lòng tham khảo [05-SWAGGER-GUIDE.md](./05-SWAGGER-GUIDE.md).

Tài liệu này tổng hợp toàn diện cấu trúc của các API Endpoint và các kịch bản Trigger tương ứng trong hệ thống.

---

## 🚀 Danh mục Tổng hợp

| Tài nguyên | Phương thức | Endpoint | Event (Sự kiện) | Trigger DSL | Mô tả hành động (Side Effects) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Group** | `POST` | `/api/v1/groups` | `groups.create` | [group_created.json](../triggers/group_created.json) | Thêm người tạo làm Admin. |
| **Group** | `DELETE` | `/api/v1/groups/:id` | `groups.delete` | [group_deleted.json](../triggers/group_deleted.json) | Dọn dẹp sạch toàn bộ member. |
| **User** | `PUT` | `/api/v1/users/:id` | `users.update` | [user_updated.json](../triggers/user_updated.json) | Gửi Webhook báo Analytics. |
| **Product** | `POST` | `/api/v1/products` | `products.create` | [product_created.json](../triggers/product_created.json) | Ghi lịch sử giá vào `price_logs` (`insert`). |
| **Order** | `POST` | `/api/v1/orders` | `orders.create` | [order_placed.json](../triggers/order_placed.json) | Trừ tồn kho sản phẩm (`update`). |
| **Comment** | `POST` | `/api/v1/comments` | `comments.create` | [comment_created.json](../triggers/comment_created.json) | Tăng đếm comment trong bài viết. |
| **Review** | `POST` | `/api/v1/reviews` | `reviews.create` | [review_submitted.json](../triggers/review_submitted.json) | Cập nhật Rating & Lượt đánh giá. |
| **Notification** | `POST` | `/api/v1/notifications`| `notifications.send`| [notification_sent.json](../triggers/notification_sent.json)| Gọi hàm SMS Gateway song song việc log DB. |

### 🚀 7 API Thử nghiệm Nâng cao (Bao phủ 12 Mongo Ops)

| Tài nguyên | Phép thử (Op) | Endpoint | Trigger DSL | Mô tả hành động (Side Effects) |
| :--- | :---: | :--- | :--- | :--- |
| **Campaign** | `updateMany` | `/api/v1/campaigns` | [campaign_applied.json](../triggers/campaign_applied.json) | Cập nhật giá trị giảm giá cho hàng loạt sản phẩm. |
| **Preference** | `upsert` | `/api/v1/preferences` | [prefs_updated.json](../triggers/prefs_updated.json) | Tạo mới nếu chưa có, ghi đè nếu tồn tại. |
| **Report** | `aggregate` | `/api/v1/reports/sales` | [report_generated.json](../triggers/report_generated.json) | Khởi chạy pipeline $group/$sum và insert báo cáo. |
| **Stats** | `count` | `/api/v1/stats/daily` | [stats_counted.json](../triggers/stats_counted.json) | Đếm toàn bộ users rớt vào bảng tổng hợp. |
| **Config** | `replace` | `/api/v1/configs` | [config_replaced.json](../triggers/config_replaced.json) | Thay thế hoàn toàn Document cấu hình lõi. |
| **Sync** | `bulkWrite` | `/api/v1/sync` | [data_synced.json](../triggers/data_synced.json) | Thực thi tổ hợp insert, delete, upser trong 1 batch. |
| **Verify** | `findOne` | `/api/v1/verify` | [user_verified.json](../triggers/user_verified.json) | Lấy thông tin role user để insert vào Audit Logs. |

---

## 🛠️ Hướng dẫn Kiểm thử nhanh

### 1. Kiểm thử Tự động toàn bộ Hệ thống
Hãy chạy tập lệnh gom chung để vừa test API kinh doanh cơ bản, vừa test khả năng chịu tải nâng cao của 12 tính năng MongoDB:

```bash
npm run test:all
```

### 2. Kiểm thử lẻ từng API qua CURL (Dành cho Server ẩn)
Bạn có thể copy lệnh `curl` mẫu dưới đây để test nhanh một API bất kỳ:

*   **Tạo Order**: `curl -X POST http://localhost:3000/api/v1/orders -H "Content-Type: application/json" -d '{"product_id": "P123"}'`
*   **Gửi SMS**: `curl -X POST http://localhost:3000/api/v1/notifications -H "Content-Type: application/json" -d '{"phone": "098...", "message": "Hello"}'`

---
© 2026 MangoAds - Trình điều phối Workflow linh hoạt.
