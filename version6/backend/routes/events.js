const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

// 查詢
router.get('/search', eventController.searchEvents);
router.get('/building/:building', eventController.findByBuilding);
router.get('/all', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// CRUD
router.post('/', eventController.createEvent);
router.put('/:id', eventController.updateEvent);
router.delete('/:id', eventController.deleteEvent);

module.exports = router;
