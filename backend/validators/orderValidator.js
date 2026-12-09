const { body } = require('express-validator');

const createOrderValidator = [
  body('items').isArray({ min: 1 }).withMessage('At least one order item is required'),
  body('items.*.productId').isInt({ min: 1 }).withMessage('Valid productId is required'),
  body('items.*.quantityUnits').isInt({ min: 1 }).withMessage('quantityUnits must be at least 1'),
  body('items.*.quantityLabel').optional().trim().isLength({ max: 60 }),
  body('shippingAddress').optional().trim().isLength({ max: 500 }),
  body('notes').optional().trim().isLength({ max: 1000 }),
];

module.exports = {
  createOrderValidator,
};
