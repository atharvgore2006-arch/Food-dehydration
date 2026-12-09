const productModel = require('../models/productModel');
const { AppError } = require('../middleware/errorHandler');

const parsePagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  return { page, limit };
};

const getProducts = async (query) => {
  const { page, limit } = parsePagination(query);
  return productModel.findAllProducts({
    page,
    limit,
    category: query.category,
    available: query.available,
    q: query.q,
  });
};

const searchProducts = async (query) => {
  const { page, limit } = parsePagination(query);
  const q = (query.q || '').trim();
  return productModel.findAllProducts({ page, limit, q });
};

const getProductById = async (id) => {
  const productId = Number.parseInt(id, 10);
  if (Number.isNaN(productId)) {
    throw new AppError('Invalid product ID.', 400);
  }
  const product = await productModel.findProductById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  return product;
};

const getCategories = async () => {
  return productModel.findAllCategories();
};

const getCategoryProducts = async (categoryId, query) => {
  const id = Number.parseInt(categoryId, 10);
  if (Number.isNaN(id)) {
    throw new AppError('Invalid category ID.', 400);
  }
  const category = await productModel.findCategoryById(id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }
  const { page, limit } = parsePagination(query);
  const result = await productModel.findAllProducts({
    page,
    limit,
    category: String(id),
  });
  return { category, ...result };
};

module.exports = {
  getProducts,
  searchProducts,
  getProductById,
  getCategories,
  getCategoryProducts,
};
