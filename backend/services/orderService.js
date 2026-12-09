const { pool } = require('../config/db');
const orderModel = require('../models/orderModel');
const { AppError } = require('../middleware/errorHandler');

const placeOrder = async (userId, { items, shippingAddress = null, notes = null }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, name, price, weight, stock_quantity, is_available FROM products WHERE id = $1 FOR UPDATE',
        [item.productId]
      );
      const product = prodRes.rows[0];
      if (!product) {
        throw new AppError(`Product ID ${item.productId} not found.`, 404);
      }
      if (!product.is_available) {
        throw new AppError(`Product "${product.name}" is currently unavailable.`, 400);
      }
      if (product.stock_quantity < item.quantityUnits) {
        throw new AppError(`Insufficient stock for "${product.name}". Available: ${product.stock_quantity}.`, 400);
      }

      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantityUnits, product.id]
      );

      const unitPrice = Number(product.price);
      const subtotal = unitPrice * item.quantityUnits;
      totalAmount += subtotal;

      preparedItems.push({
        productId: product.id,
        productName: product.name,
        quantityLabel: item.quantityLabel || `${item.quantityUnits} x ${product.weight}`,
        quantityUnits: item.quantityUnits,
        unitPrice,
        subtotal,
      });
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const orderRes = await client.query(
      `INSERT INTO orders (order_number, user_id, status, total_amount, shipping_address, notes)
       VALUES ($1, $2, 'Pending', $3, $4, $5)
       RETURNING *`,
      [orderNumber, userId, totalAmount, shippingAddress, notes]
    );
    const order = orderRes.rows[0];

    for (const pi of preparedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity_label, quantity_units, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.id, pi.productId, pi.productName, pi.quantityLabel, pi.quantityUnits, pi.unitPrice, pi.subtotal]
      );
    }

    await client.query('COMMIT');
    return orderModel.findOrderByIdForUser(order.id, userId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getUserOrders = async (userId) => {
  const orders = await orderModel.findOrdersByUserId(userId);
  const stats = {
    totalOrders: orders.length,
    inTransit: orders.filter((o) => o.status === 'Shipped').length,
  };
  return { orders, stats };
};

const getOrderDetails = async (orderId, userId) => {
  const id = Number.parseInt(orderId, 10);
  if (Number.isNaN(id)) {
    throw new AppError('Invalid order ID.', 400);
  }
  const order = await orderModel.findOrderByIdForUser(id, userId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  return order;
};

const cancelOrder = async (orderId, userId) => {
  const id = Number.parseInt(orderId, 10);
  if (Number.isNaN(id)) {
    throw new AppError('Invalid order ID.', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orderRes = await client.query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [id, userId]
    );
    const order = orderRes.rows[0];
    if (!order) {
      throw new AppError('Order not found.', 404);
    }
    if (!['Pending', 'Confirmed'].includes(order.status)) {
      throw new AppError(`Cannot cancel order in "${order.status}" status.`, 400);
    }

    const itemsRes = await client.query('SELECT product_id, quantity_units FROM order_items WHERE order_id = $1', [id]);
    for (const item of itemsRes.rows) {
      if (item.product_id) {
        await client.query(
          'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2',
          [item.quantity_units, item.product_id]
        );
      }
    }

    await client.query("UPDATE orders SET status = 'Cancelled' WHERE id = $1", [id]);
    await client.query('COMMIT');

    return orderModel.findOrderByIdForUser(id, userId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getUserDocuments = async (userId) => {
  return orderModel.findDocumentsByUserId(userId);
};

const getDocumentForDownload = async (docId, userId) => {
  const id = Number.parseInt(docId, 10);
  if (Number.isNaN(id)) {
    throw new AppError('Invalid document ID.', 400);
  }
  const doc = await orderModel.findDocumentByIdForUser(id, userId);
  if (!doc) {
    throw new AppError('Document not found.', 404);
  }
  return doc;
};

module.exports = {
  placeOrder,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
  getUserDocuments,
  getDocumentForDownload,
};
