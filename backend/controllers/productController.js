const productService = require('../services/productService');

const getProducts = async (req, res, next) => {
  try {
    const data = await productService.getProducts(req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const searchProducts = async (req, res, next) => {
  try {
    const data = await productService.searchProducts(req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.status(200).json({ success: true, data: { product } });
  } catch (err) {
    next(err);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await productService.getCategories();
    res.status(200).json({ success: true, data: { categories } });
  } catch (err) {
    next(err);
  }
};

const getCategoryProducts = async (req, res, next) => {
  try {
    const data = await productService.getCategoryProducts(req.params.id, req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  searchProducts,
  getProductById,
  getCategories,
  getCategoryProducts,
};
