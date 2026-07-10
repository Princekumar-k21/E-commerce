const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/appError');
const { verifyAccessToken } = require('../utils/jwt');

/**
 * Protect routes: Authenticates and verifies the access token.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // 1) Read token from Authorization header or cookies
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    // 2) Verify token
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      return next(new AppError('Invalid or expired authentication token.', 401));
    }

    // 3) Check if user still exists
    const currentUser = await userRepository.findById(decoded.id);
    if (!currentUser) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    // 4) Check if user is blocked
    if (currentUser.status === 'blocked') {
      return next(new AppError('Your account has been blocked. Please contact support.', 403));
    }

    // Grant access to protected route
    req.user = currentUser;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Restrict routes to specified roles (e.g., 'admin', 'seller').
 * @param {...string} roles - Allowed roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
