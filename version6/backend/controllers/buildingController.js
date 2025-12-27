const Building = require('../models/building');

exports.getAll = async (req, res) => {
    try {
        const buildings = await Building.getAll();
        res.json({ success: true, count: buildings.length, data: buildings });
    } catch (error) {
        res.status(500).json({ error: '獲取建築時發生錯誤' });
    }
};

exports.findDepartments = async (req, res) => {
    try {
        const { building } = req.params;
        const departments = await Building.findDepartments(building);
        res.json({ success: true, count: departments.length, data: departments });
    } catch (error) {
        res.status(500).json({ error: '查詢建築系所時發生錯誤' });
    }
};
