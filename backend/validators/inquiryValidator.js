const { body } = require('express-validator');

const createInquiryValidator = [
  body('name').trim().notEmpty().withMessage('Full name or company name is required').isLength({ max: 180 }),
  body('phone').trim().notEmpty().withMessage('Phone number is required').isLength({ max: 30 }),
  body('product').trim().notEmpty().withMessage('Interested product is required').isLength({ max: 180 }),
  body('quantity').trim().notEmpty().withMessage('Quantity is required').isLength({ max: 80 }),
  body('message').optional().trim().isLength({ max: 2000 }),
];

const createSupportValidator = [
  body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 200 }),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
];

module.exports = {
  createInquiryValidator,
  createSupportValidator,
};
