const AppError = require('../utils/appError');

/**
 * Middleware to validate registration payloads
 */
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || name.trim() === '') {
    return next(new AppError('Name is required.', 400));
  }

  if (!email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }

  if (!password || password.length < 8) {
    return next(new AppError('Password must be at least 8 characters long.', 400));
  }

  next();
};

/**
 * Middleware to validate login payloads
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password.', 400));
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
};
