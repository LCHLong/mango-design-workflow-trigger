# 📘 Tổng quan Hệ thống Trigger DSL

Hệ thống **Trigger DSL** (Domain Specific Language) là một giải pháp linh hoạt được thiết kế để tự động hóa các quy trình phụ trợ (side-effects) sau khi một API hoàn tất mà không cần can thiệp trực tiếp vào mã nguồn nghiệp vụ chính.

---

## 🚀 Tầm nhìn (Vision)
Cho phép các Developer hoặc Product Manager cấu hình các luồng nghiệp vụ phức tạp (như lưu log, gửi thông báo, đồng bộ dữ liệu) chỉ bằng cách thay đổi các tệp cấu hình JSON tại Backend hoặc thông qua giao diện UI Admin.

## 🏗️ Kiến trúc Cốt lõi
Hệ thống được xây dựng dựa trên 4 thành phần trụ cột:

| Thành phần | Chức năng |
| :--- | :--- |
| **DSL Schema** | Ngôn ngữ cấu hình JSON quy định "Cần làm gì" và "Khi nào làm". |
| **Execution Context** | "Kho chứa dữ liệu" bao gồm Request, Response, Auth và Environment. |
| **Variable Resolver** | Bộ não phân dịch các biến động `{{...}}` thành dữ liệu thực tế. |
| **Trigger Engine** | Bộ điều phối thực thi các hành động (MongoDB, HTTP, v.v.). |

## 🔄 Luồng hoạt động (Workflow)

1.  **Kích hoạt**: Một API thực thi xong.

2.  **Khởi tạo Context**: Toàn bộ dữ liệu của API đó được đóng gói vào `ExecutionContext`.
3.  **Tải Trigger**: Engine tìm kiếm các Trigger có `event` tương ứng.
4.  **Phân giải & Thực thi**:
    - Engine duyệt qua từng Action.
    - Resolver chuyển đổi các biến trong Action sang dữ liệu thật.
    - Engine gọi các tác vụ Database hoặc gọi API bên ngoài.
5.  **Kết nối (Chaining)**: Kết quả của Action trước có thể dùng làm đầu vào cho Action sau.

## 🛠️ Công nghệ sử dụng
- **Ngôn ngữ**: TypeScript 5.x
- **Runtime**: Node.js (ES Modules)
- **Thư viện chính**: 
  - `lodash`: Xử lý dữ liệu và truy cập object an toàn.
  - `mongodb`: Giao tiếp Database thực tế.
  - `axios`: Gọi Webhook và API bên thứ 3.

---
> [!TIP]
> Để hiểu sâu hơn về cách viết cấu hình JSON, vui lòng tham khảo [02-DSL-SPEC.md](02-DSL-SPEC.md).
