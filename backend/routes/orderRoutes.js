const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderValidator } = require('../validators/orderValidator');

const router = express.Router();

router.use(protect);

router.post('/', createOrderValidator, validate, orderController.placeOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);

module.exports = router;
