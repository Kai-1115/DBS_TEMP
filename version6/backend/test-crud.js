const Event = require('./models/event');
const getDatabase = require('./database/db');

async function testCRUD() {
    console.log('\n========== 測試 CRUD 功能 ==========\n');
    
    try {
        // 1. CREATE - 新增測試活動
        console.log('1️⃣ 測試 CREATE（新增）');
        const newEvent = await Event.create({
            標題: '測試活動',
            時間: '2025/12/31 14:00',
            地點: '工程四館',
            連結: 'https://test.com'
        });
        console.log('新增結果:', newEvent);
        
        // 2. READ - 讀取活動
        console.log('\n2️⃣ 測試 READ（查詢）');
        const found = await Event.findById(newEvent.id);
        console.log('查詢結果:', found);
        
        // 3. UPDATE - 更新活動
        console.log('\n3️⃣ 測試 UPDATE（更新）');
        const updated = await Event.update(newEvent.id, {
            標題: '測試活動（已修改）',
            時間: '2025/12/31 15:00',
            地點: '工程五館',
            連結: 'https://test-updated.com'
        });
        console.log('更新結果:', updated);
        
        // 驗證更新
        const verify = await Event.findById(newEvent.id);
        console.log('驗證更新:', verify);
        
        // 4. DELETE - 刪除活動
        console.log('\n4️⃣ 測試 DELETE（刪除）');
        const deleted = await Event.delete(newEvent.id);
        console.log('刪除結果:', deleted);
        
        // 驗證刪除
        const verifyDelete = await Event.findById(newEvent.id);
        console.log('驗證刪除（應該是 null）:', verifyDelete);
        
        // 5. 查看資料庫實際內容
        console.log('\n5️⃣ 資料庫實際內容');
        const db = getDatabase();
        const count = await db.get('SELECT COUNT(*) as total FROM events');
        console.log('總活動數:', count.total);
        
        console.log('\n✅ CRUD 測試完成！\n');
        
    } catch (error) {
        console.error('\n❌ 測試失敗:', error);
    }
    
    process.exit(0);
}

testCRUD();
