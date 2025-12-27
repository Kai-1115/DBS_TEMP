const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');

router.get('/search', courseController.searchCourses);
router.get('/semesters', courseController.getSemesters);
router.get('/departments', courseController.getDepartments);

module.exports = router;
