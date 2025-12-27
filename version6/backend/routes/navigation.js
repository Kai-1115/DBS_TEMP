const express = require('express');
const router = express.Router();
const navigationController = require('../controllers/navigationController');

router.post('/navigate', navigationController.navigate);

module.exports = router;
