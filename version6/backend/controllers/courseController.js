const Course = require('../models/course');

exports.searchCourses = async (req, res) => {
    try {
        const { professor, semester, department } = req.query;
        const courses = await Course.search(professor, semester, department);
        res.json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        console.error('搜尋課程錯誤:', error);
        res.status(500).json({ error: '搜尋課程時發生錯誤' });
    }
};

exports.getSemesters = async (req, res) => {
    try {
        const semesters = await Course.getSemesters();
        res.json({ success: true, data: semesters });
    } catch (error) {
        res.status(500).json({ error: '獲取學期時發生錯誤' });
    }
};

exports.getDepartments = async (req, res) => {
    try {
        const departments = await Course.getDepartments();
        res.json({ success: true, data: departments });
    } catch (error) {
        res.status(500).json({ error: '獲取系所時發生錯誤' });
    }
};
