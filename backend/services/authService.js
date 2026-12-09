const crypto = require('crypto');
const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../middleware/errorHandler');

const SALT_ROUNDS = 12;

const register = async ({ name, company, company_name, email, phone, password }) => {
  const companyName = (company_name || company || '').trim();
  if (!companyName) {
    throw new AppError('Company name is required.', 400);
  }

  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.createUser({
    name,
    companyName,
    email,
    phone,
    passwordHash,
  });

  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};

const login = async ({ email, password }) => {
  const userRecord = await userModel.findByEmail(email);
  if (!userRecord) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await bcrypt.compare(password, userRecord.password_hash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const { password_hash, reset_token, reset_token_expires_at, ...user } = userRecord;
  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};

const getProfile = async (userId) => {
  const user = await userModel.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return user;
};

const updateProfile = async (userId, payload) => {
  const updated = await userModel.updateProfile(userId, payload);
  if (!updated) {
    throw new AppError('User not found.', 404);
  }
  return updated;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const userRecord = await userModel.findByIdWithPassword(userId);
  if (!userRecord) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, userRecord.password_hash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 401);
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await userModel.updatePassword(userId, newHash);
};

const forgotPassword = async (email) => {
  const userRecord = await userModel.findByEmail(email);
  if (!userRecord) {
    // Do not leak whether email exists
    return { message: 'If an account with that email exists, a reset link has been sent.' };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await userModel.saveResetToken(userRecord.id, tokenHash, expiresAt);

  return {
    message: 'If an account with that email exists, a reset link has been sent.',
    ...(process.env.NODE_ENV === 'development' ? { resetToken: rawToken } : {}),
  };
};

const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const userRecord = await userModel.findByResetToken(tokenHash);
  if (!userRecord) {
    throw new AppError('Reset token is invalid or has expired.', 400);
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await userModel.updatePassword(userRecord.id, newHash);
  await userModel.clearResetToken(userRecord.id);
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
