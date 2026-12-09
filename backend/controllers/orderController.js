const path = require('path');
const fs = require('fs');
const orderService = require('../services/orderService');
const { AppError } = require('../middleware/errorHandler');

const placeOrder = async (req, res, next) => {
  try {
    const order = await orderService.placeOrder(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      data: { order },
    });
  } catch (err) {
    next(err);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const data = await orderService.getUserOrders(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderDetails(req.params.id, req.user.id);
    res.status(200).json({ success: true, data: { order } });
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      data: { order },
    });
  } catch (err) {
    next(err);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const documents = await orderService.getUserDocuments(req.user.id);
    res.status(200).json({ success: true, data: { documents } });
  } catch (err) {
    next(err);
  }
};

const downloadDocument = async (req, res, next) => {
  try {
    const doc = await orderService.getDocumentForDownload(req.params.id, req.user.id);
    const resolvedPath = path.resolve(doc.file_path);
    if (!fs.existsSync(resolvedPath)) {
      return next(new AppError('Document file is missing on server.', 404));
    }
    res.download(resolvedPath, doc.file_name);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  getDocuments,
  downloadDocument,
};
