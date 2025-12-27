const getDatabase = require('../database/db');

class Building {
    // 建築別名對應
    static normalizeBuilding(name) {
        const aliases = {
            '工一': '工程一館',
            '工二': '工程二館',
            '工三': '工程三館',
            '工四': '工程四館',
            '工五': '工程五館',
            '工六': '工程六館',
            '工一館': '工程一館',
            '工二館': '工程二館',
            '工三館': '工程三館',
            '工四館': '工程四館',
            '工五館': '工程五館',
            '工六館': '工程六館',
            '科一': '科學一館',
            '科二': '科學二館',
            '科三': '科學三館',
            '科一館': '科學一館',
            '科二館': '科學二館',
            '科三館': '科學三館',
            '綜一': '綜合一館',
            '綜一館': '綜合一館'
        };
        
        return aliases[name] || name;
    }

    static async getAll() {
        try {
            const db = getDatabase();
            return await db.all('SELECT * FROM buildings ORDER BY name');
        } catch (error) {
            console.error('獲取建築錯誤:', error);
            return [];
        }
    }

    static async findByName(name) {
        try {
            const db = getDatabase();
            const normalizedName = this.normalizeBuilding(name);
            let result = await db.get('SELECT * FROM buildings WHERE name = ? LIMIT 1', [normalizedName]);
            if (!result) {
                result = await db.get('SELECT * FROM buildings WHERE name LIKE ? LIMIT 1', [`%${normalizedName}%`]);
            }
            return result;
        } catch (error) {
            console.error('查詢建築錯誤:', error);
            return null;
        }
    }

    static async findDepartments(buildingName) {
        try {
            const db = getDatabase();
            const normalizedName = this.normalizeBuilding(buildingName);
            const sql = 'SELECT * FROM dept_buildings WHERE 系館建築 = ? OR 系館建築 LIKE ?';
            return await db.all(sql, [normalizedName, `%${normalizedName}%`]);
        } catch (error) {
            console.error('查詢建築系所錯誤:', error);
            return [];
        }
    }

    static async getBuildingByDepartment(deptName) {
        try {
            const db = getDatabase();
            return await db.get('SELECT * FROM dept_buildings WHERE 系所名稱 LIKE ? LIMIT 1', [`%${deptName}%`]);
        } catch (error) {
            console.error('查詢系所建築錯誤:', error);
            return null;
        }
    }
}

module.exports = Building;
