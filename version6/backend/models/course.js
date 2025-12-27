const getDatabase = require('../database/db');

class Course {
    static async search(professor, semester, department) {
        try {
            const db = getDatabase();
            let sql = 'SELECT * FROM courses WHERE 1=1';
            const params = [];

            // 修正：所有條件都要同時滿足（AND），而不是分別查詢
            if (professor) {
                sql += ' AND 開課教師 LIKE ?';
                params.push(`%${professor}%`);
            }

            if (semester) {
                sql += ' AND 學期別 = ?';
                params.push(semester);
            }

            if (department) {
                sql += ' AND 系所 LIKE ?';
                params.push(`%${department}%`);
            }

            sql += ' ORDER BY 課號 LIMIT 100';
            return await db.all(sql, params);
        } catch (error) {
            console.error('搜尋課程錯誤:', error);
            return [];
        }
    }

    static async getSemesters() {
        try {
            const db = getDatabase();
            const rows = await db.all('SELECT DISTINCT 學期別 FROM courses ORDER BY 學期別 DESC');
            return rows.map(row => ({ value: row.學期別, label: row.學期別 }));
        } catch (error) {
            console.error('獲取學期錯誤:', error);
            return [];
        }
    }

    static async getDepartments() {
        try {
            const db = getDatabase();
            const rows = await db.all('SELECT DISTINCT 系所 FROM courses ORDER BY 系所');
            return rows.map(row => row.系所).filter(d => d);
        } catch (error) {
            console.error('獲取系所錯誤:', error);
            return [];
        }
    }
}

module.exports = Course;
