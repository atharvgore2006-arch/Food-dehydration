const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', orderController.getDocuments);
router.get('/:id/download', orderController.downloadDocument);

module.exports = router;
