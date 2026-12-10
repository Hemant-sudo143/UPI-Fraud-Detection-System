const express = require('express');
const router = express.Router();
const { submitReport } = require('../controllers/reportController');
const { validateUpiRequest } = require('../middleware/validator');

router.post('/', validateUpiRequest, submitReport);

module.exports = router;