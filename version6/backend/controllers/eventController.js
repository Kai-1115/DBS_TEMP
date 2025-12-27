const Event = require('../models/event');

exports.searchEvents = async (req, res) => {
    try {
        const { keyword, location } = req.query;
        const events = await Event.search(keyword, location);
        res.json({ success: true, count: events.length, data: events });
    } catch (error) {
        res.status(500).json({ error: '搜尋活動時發生錯誤' });
    }
};

exports.findByBuilding = async (req, res) => {
    try {
        const { building } = req.params;
        const events = await Event.findByBuilding(building);
        res.json({ success: true, count: events.length, data: events });
    } catch (error) {
        res.status(500).json({ error: '查詢建築活動時發生錯誤' });
    }
};

// CRUD 操作
exports.createEvent = async (req, res) => {
    try {
        const { 標題, 時間, 地點, 連結 } = req.body;
        
        if (!標題 || !時間 || !地點) {
            return res.status(400).json({ error: '請提供完整資訊（標題、時間、地點）' });
        }

        const Event = require('../models/event');
        const newEvent = await Event.create({ 標題, 時間, 地點, 連結 });
        res.json({ success: true, data: newEvent });
    } catch (error) {
        console.error('新增活動錯誤:', error);
        res.status(500).json({ error: '新增活動時發生錯誤' });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const { 標題, 時間, 地點, 連結 } = req.body;

        if (!標題 || !時間 || !地點) {
            return res.status(400).json({ error: '請提供完整資訊' });
        }

        const Event = require('../models/event');
        const updatedEvent = await Event.update(id, { 標題, 時間, 地點, 連結 });
        res.json({ success: true, data: updatedEvent });
    } catch (error) {
        console.error('更新活動錯誤:', error);
        res.status(500).json({ error: '更新活動時發生錯誤' });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const Event = require('../models/event');
        await Event.delete(id);
        res.json({ success: true, message: '活動已刪除' });
    } catch (error) {
        console.error('刪除活動錯誤:', error);
        res.status(500).json({ error: '刪除活動時發生錯誤' });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const { id } = req.params;
        const Event = require('../models/event');
        const event = await Event.findById(id);
        
        if (!event) {
            return res.status(404).json({ error: '找不到該活動' });
        }
        
        res.json({ success: true, data: event });
    } catch (error) {
        console.error('查詢活動錯誤:', error);
        res.status(500).json({ error: '查詢活動時發生錯誤' });
    }
};

exports.getAllEvents = async (req, res) => {
    try {
        const Event = require('../models/event');
        const events = await Event.getAll();
        res.json({ success: true, count: events.length, data: events });
    } catch (error) {
        console.error('獲取活動列表錯誤:', error);
        res.status(500).json({ error: '獲取活動列表時發生錯誤' });
    }
};
