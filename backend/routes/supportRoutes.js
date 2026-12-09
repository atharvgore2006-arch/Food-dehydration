const express = require('express');
const inquiryController = require('../controllers/inquiryController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createSupportValidator } = require('../validators/inquiryValidator');

const router = express.Router();

router.post('/', protect, createSupportValidator, validate, inquiryController.submitSupport);
router.get('/', protect, inquiryController.getMySupport);

module.exports = router;
