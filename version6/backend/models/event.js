const getDatabase = require('../database/db');

class Event {
    static async search(keyword, location) {
        try {
            const db = getDatabase();
            let sql = 'SELECT * FROM events WHERE 1=1';
            const params = [];

            if (keyword) {
                sql += ' AND (標題 LIKE ? OR 地點 LIKE ?)';
                params.push(`%${keyword}%`, `%${keyword}%`);
            }

            if (location) {
                sql += ' AND 地點 LIKE ?';
                params.push(`%${location}%`);
            }

            sql += ' ORDER BY id DESC LIMIT 100';
            return await db.all(sql, params);
        } catch (error) {
            console.error('搜尋活動錯誤:', error);
            return [];
        }
    }

    static async findByBuilding(buildingName) {
        try {
            const db = getDatabase();
            const sql = 'SELECT * FROM events WHERE 地點 LIKE ? ORDER BY id DESC';
            return await db.all(sql, [`%${buildingName}%`]);
        } catch (error) {
            console.error('依建築搜尋活動錯誤:', error);
            return [];
        }
    }

    static async findById(id) {
        try {
            const db = getDatabase();
            const sql = 'SELECT * FROM events WHERE id = ?';
            return await db.get(sql, [id]);
        } catch (error) {
            console.error('查詢活動錯誤:', error);
            return null;
        }
    }

    // ===== CRUD 操作（會實際修改資料庫）=====
    
    // CREATE - 新增活動到資料庫
    static async create(eventData) {
        try {
            const db = getDatabase();
            console.log('💾 新增活動到資料庫:', eventData);
            
            const sql = 'INSERT INTO events (標題, 時間, 地點, 連結) VALUES (?, ?, ?, ?)';
            const result = await db.run(sql, [
                eventData.標題,
                eventData.時間,
                eventData.地點,
                eventData.連結 || ''
            ]);
            
            console.log('✅ 資料庫新增成功，ID:', result.id);
            return { id: result.id, ...eventData };
        } catch (error) {
            console.error('❌ 新增活動錯誤:', error);
            throw error;
        }
    }

    // UPDATE - 更新資料庫中的活動
    static async update(id, eventData) {
        try {
            const db = getDatabase();
            console.log('💾 更新資料庫活動 ID:', id, '資料:', eventData);
            
            const sql = 'UPDATE events SET 標題 = ?, 時間 = ?, 地點 = ?, 連結 = ? WHERE id = ?';
            const result = await db.run(sql, [
                eventData.標題,
                eventData.時間,
                eventData.地點,
                eventData.連結 || '',
                id
            ]);
            
            console.log('✅ 資料庫更新成功，影響行數:', result.changes);
            return { id, ...eventData };
        } catch (error) {
            console.error('❌ 更新活動錯誤:', error);
            throw error;
        }
    }

    // DELETE - 從資料庫刪除活動
    static async delete(id) {
        try {
            const db = getDatabase();
            console.log('💾 從資料庫刪除活動 ID:', id);
            
            const sql = 'DELETE FROM events WHERE id = ?';
            const result = await db.run(sql, [id]);
            
            console.log('✅ 資料庫刪除成功，影響行數:', result.changes);
            return { success: true, deletedRows: result.changes };
        } catch (error) {
            console.error('❌ 刪除活動錯誤:', error);
            throw error;
        }
    }
    
    // READ ALL - 取得所有活動
    static async getAll() {
        try {
            const db = getDatabase();
            const sql = 'SELECT * FROM events ORDER BY id DESC';
            return await db.all(sql);
        } catch (error) {
            console.error('獲取所有活動錯誤:', error);
            return [];
        }
    }
}

module.exports = Event;
