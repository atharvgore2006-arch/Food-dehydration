const express = require('express');
const inquiryController = require('../controllers/inquiryController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createInquiryValidator } = require('../validators/inquiryValidator');

const router = express.Router();

router.post('/', createInquiryValidator, validate, inquiryController.submitInquiry);
router.get('/', protect, inquiryController.getMyInquiries);

module.exports = router;
