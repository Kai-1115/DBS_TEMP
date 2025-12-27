const express = require('express');
const router = express.Router();
const buildingController = require('../controllers/buildingController');

router.get('/', buildingController.getAll);
router.get('/:building/departments', buildingController.findDepartments);

module.exports = router;
