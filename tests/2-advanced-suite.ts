import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';
const DEBUG_URL = 'http://localhost:3000/debug/db';

const authHeaders = (userId: string) => ({
  'Content-Type': 'application/json',
  'X-User-ID': userId,
  'X-User-Role': 'admin'
});

async function verifyDbState(collection: string, label: string) {
  const res = await axios.get(`${DEBUG_URL}/${collection}`);
  console.log(`   └─ [Verify DB: ${collection}] Đang có ${res.data.length} bản ghi. ${label}`);
  return res.data;
}

async function runAdvancedSuite() {
  console.log("\x1b[1m\x1b[36m🚀 KHỞI CHẠY BỘ KIỂM THỬ NÂNG CAO (12 MONGODB OPERATIONS)\x1b[0m\n");

  try {
    // 1. updateMany: Cập nhật giảm giá cho nhiều Document
    console.log("\x1b[1m[TEST 1: updateMany] Cập nhật ưu đãi chiến dịch...\x1b[0m");
    await axios.post(`${API_URL}/campaigns`, { discount: "20%" }, { headers: authHeaders('MKT_ADMIN') });
    console.log(`\x1b[32m✔ Đã gọi API Campaigns. (Hãy kiểm tra Terminal Server để xem Query updateMany)\x1b[0m\n`);

    // 2. upsert: Cập nhật hoặc tạo mới Prefererences
    console.log("\x1b[1m[TEST 2: upsert] Lưu sở thích cá nhân...\x1b[0m");
    await axios.post(`${API_URL}/preferences`, { user_id: "U_100", theme: "dark", notifications: "enabled" }, { headers: authHeaders('U_100') });
    await verifyDbState('user_preferences', '(Kỳ vọng có 1 bản ghi Preferences mới/được đè)');
    console.log('');

    // 3. aggregate + insert: Sinh báo cáo
    console.log("\x1b[1m[TEST 3: aggregate] Tổng hợp báo cáo doanh thu...\x1b[0m");
    await axios.post(`${API_URL}/reports/sales`, {}, { headers: authHeaders('SYS_BOT') });
    await verifyDbState('reports', '(Kỳ vọng có báo cáo doanh thu mới)');
    console.log('');

    // 4. count + insert: Đếm user
    console.log("\x1b[1m[TEST 4: count] Đếm tổng số lượng người dùng...\x1b[0m");
    await axios.post(`${API_URL}/stats/daily`, {}, { headers: authHeaders('SYS_BOT') });
    await verifyDbState('daily_stats', '(Kỳ vọng có bản ghi chứa total_members)');
    console.log('');

    // 5. replace: Đè toàn bộ thiết lập cấu hình
    console.log("\x1b[1m[TEST 5: replace] Thay thế System Configuration...\x1b[0m");
    await axios.put(`${API_URL}/configs`, { maintenance_mode: true }, { headers: authHeaders('SUPER_ADMIN') });
    await verifyDbState('system_configs', '(Ký vọng cấu hình hệ thống đã được đè lại)');
    console.log('');

    // 6. bulkWrite: Ghi dữ liệu đồng loạt
    console.log("\x1b[1m[TEST 6: bulkWrite] Ghi nhận đồng bộ dữ liệu Async...\x1b[0m");
    await axios.post(`${API_URL}/sync`, {}, { headers: authHeaders('SYNC_BOT') });
    await verifyDbState('synced_items', '(Kỳ vọng BulkWrite đã thay đổi synced_items)');
    console.log('');

    // 7. findOne + insert
    console.log("\x1b[1m[TEST 7: findOne] Tìm User và lưu Audit Log...\x1b[0m");
    await axios.post(`${API_URL}/verify`, { user_id: "system_admin" }, { headers: authHeaders('SYS_BOT') });
    await verifyDbState('audit_logs', '(Kỳ vọng ghi nhận lịch sử Verify)');
    console.log('');

    console.log("\x1b[1m\x1b[32m🏁 HOÀN THÀNH BỘ KIỂM THỬ NÂNG CAO!\x1b[0m");

  } catch (error: any) {
    console.error("\n\x1b[31m✘ LỖI TRONG QUÁ TRÌNH THỰC THI:\x1b[0m");
    console.error(error.response?.data || error.message);
  }
}

runAdvancedSuite();
