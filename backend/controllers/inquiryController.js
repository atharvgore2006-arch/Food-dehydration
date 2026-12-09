const inquiryModel = require('../models/inquiryModel');

const submitInquiry = async (req, res, next) => {
  try {
    const { name, phone, product, quantity, message } = req.body;
    const inquiry = await inquiryModel.createInquiry({
      userId: req.user?.id || null,
      name,
      phone,
      productName: product,
      quantity,
      message: message || null,
    });
    res.status(201).json({
      success: true,
      message: 'Bulk inquiry submitted successfully. Our sales team will contact you within 24 hours.',
      data: { inquiry },
    });
  } catch (err) {
    next(err);
  }
};

const getMyInquiries = async (req, res, next) => {
  try {
    const inquiries = await inquiryModel.findInquiriesByUserId(req.user.id);
    res.status(200).json({
      success: true,
      data: { inquiries },
    });
  } catch (err) {
    next(err);
  }
};

const submitSupport = async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    const ticket = await inquiryModel.createSupportMessage({
      userId: req.user.id,
      subject,
      message,
    });
    res.status(201).json({
      success: true,
      message: 'Support message sent to your account manager.',
      data: { ticket },
    });
  } catch (err) {
    next(err);
  }
};

const getMySupport = async (req, res, next) => {
  try {
    const tickets = await inquiryModel.findSupportByUserId(req.user.id);
    res.status(200).json({
      success: true,
      data: { tickets },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitInquiry,
  getMyInquiries,
  submitSupport,
  getMySupport,
};
