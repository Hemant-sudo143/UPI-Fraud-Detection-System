const express = require('express');
const router = express.Router();
const { processScan } = require('../controllers/scanController');
const { validateUpiRequest } = require('../middleware/validator');

router.post('/', validateUpiRequest, processScan);

module.exports = router;