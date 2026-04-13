import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';
const authHeaders = (userId: string) => ({
  'Content-Type': 'application/json',
  'X-User-ID': userId,
  'X-User-Role': 'admin'
});

async function verifyDbState(collection: string, label: string) {
  // Các route debug nằm trực tiếp ở localhost:3000, không nằm trong /api/v1
  const res = await axios.get(`http://localhost:3000/debug/db/${collection}`);
  console.log(`   └─ [Verify DB: ${collection}] Đang có ${res.data.length} bản ghi. ${label}`);
  return res.data;
}

async function runSuperSuite() {
  console.log("\x1b[1m\x1b[35m🔥 KHỞI CHẠY THE ULTIMATE TEST SUITE - VERSION 2.0\x1b[0m\n");

  try {
    // --- BÀI TEST 1: LUỒNG TẠO & XÓA NHÓM (DỰA TRÊN DỮ LIỆU THẬT) ---
    console.log("\x1b[1m[TEST 1] Tạo Nhóm và Kiểm chứng Dữ liệu...\x1b[0m");
    const initMembers = await verifyDbState('group_members', '(Bắt đầu)');
    
    const groupRes = await axios.post(`${API_URL}/groups`, {
      name: "Super Secret Project",
      members: ["agent_007", "agent_001"]
    }, { headers: authHeaders('BOSS_LEVEL_1') });
    
    const groupId = groupRes.data.id;
    console.log(`\x1b[32m✔ Group Created:\x1b[0m ID=${groupId}`);
    
    const afterCreate = await verifyDbState('group_members', '(Sau khi tạo - Kỳ vọng +3 bản ghi)');
    
    // Kiểm tra Xóa
    console.log(`\n\x1b[33m➔ Đang xóa nhóm ${groupId} và kiểm tra dọn dẹp...\x1b[0m`);
    await axios.delete(`${API_URL}/groups/${groupId}`, { headers: authHeaders('BOSS_LEVEL_1') });
    await verifyDbState('group_members', '(Sau khi xóa - Kỳ vọng quay về số lượng ban đầu)');

    // --- BÀI TEST 2: KIỂM TRA ĐIỀU KIỆN (SKIP ACTION) ---
    console.log("\n\x1b[1m[TEST 2] Tạo Nhóm TRỐNG (Kiểm tra Condition Skip)...\x1b[0m");
    const groupEmptyRes = await axios.post(`${API_URL}/groups`, {
      name: "Empty Group",
      members: [] // Mảng rỗng -> Bước insertMany phải bị Skip
    }, { headers: authHeaders('USER_002') });
    
    console.log(`\x1b[32m✔ Empty Group Created:\x1b[0m ID=${groupEmptyRes.data.id}`);
    console.log(`\x1b[90m➔ Kiểm tra Server Log để thấy dòng [Skipped] mảng thành viên.\x1b[0m`);
    await verifyDbState('group_members', '(Kỳ vọng chỉ tăng +1 bản ghi Admin)');

    // --- BÀI TEST 3: ĐỒNG BỘ ĐA KÊNH (DB + CALL API) ---
    console.log("\n\x1b[1m[TEST 3] Phát thông báo hệ thống (Parallel DB + HTTP)...\x1b[0m");
    await axios.post(`${API_URL}/notifications`, {
      to: "0900000000",
      message: "Hệ thống chuẩn bị bảo trì!"
    }, { headers: authHeaders('SYSTEM_ALERTER') });
    
    await verifyDbState('notifications', '(Kiểm tra nhật ký thông báo đã được lưu)');

    // --- BÀI TEST 4: QUẢN LÝ KHO & GIÁ CẢ ---
    console.log("\n\x1b[1m[TEST 4] Logic mua hàng và cập nhật kho...\x1b[0m");
    // Tạo sản phẩm trước
    const prod = await axios.post(`${API_URL}/products`, { name: "iPhone 15", price: 1200 }, { headers: authHeaders('STOCK_MANAGER') });
    // Đặt hàng -> Trigger bớt kho và log giá
    await axios.post(`${API_URL}/orders`, { product_id: prod.data.id, total: 1200 }, { headers: authHeaders('CUSTOMER_01') });
    
    await verifyDbState('price_logs', '(Kiểm tra lịch sử giá đã được ghi lại)');
    console.log(`\x1b[90m➔ Kiểm tra Server Log để thấy thao tác products.update (Giảm kho).\x1b[0m`);

    console.log("\n\x1b[1m\x1b[32m🏁 TẤT CẢ CÁC BÀI SIÊU KIỂM THỬ ĐÃ HOÀN TẤT!\x1b[0m");
    console.log("\x1b[36m➔ Hướng dẫn: Bạn có thể mở MongoDB Compass để thấy database sạch sẽ nếu Rollback/Delete hoạt động đúng.\x1b[0m");

  } catch (error: any) {
    console.error("\n\x1b[31m✘ LỖI TRONG QUÁ TRÌNH SIÊU KIỂM THỬ:\x1b[0m");
    console.error(error.response?.data || error.message);
  }
}

runSuperSuite();
