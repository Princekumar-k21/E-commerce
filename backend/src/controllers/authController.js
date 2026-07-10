const authService = require('../services/authService');

/**
 * Helper to define cookie configuration
 */
const getCookieOptions = (expiresInMs) => {
  return {
    expires: new Date(Date.now() + expiresInMs),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };
};

class AuthController {
  async register(req, res, next) {
    try {
      const { name, email, password, role } = req.body;
      const user = await authService.register(name, email, password, role);

      res.status(201).json({
        status: 'success',
        message: 'Registration successful! Please check your email to verify your account.',
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { user, accessToken, refreshToken } = await authService.login(email, password);

      // Set cookies for HttpOnly authentication
      res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000)); // 15 mins
      res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000)); // 7 days

      res.status(200).json({
        status: 'success',
        message: 'Logged in successfully.',
        accessToken,
        refreshToken,
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res, next) {
    try {
      const token = req.cookies.refreshToken || req.body.refreshToken;
      if (token) {
        await authService.logout(token);
      }

      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      res.status(200).json({
        status: 'success',
        message: 'Logged out successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyEmail(req, res, next) {
    try {
      const { token } = req.query;
      await authService.verifyEmail(token);

      res.status(200).json({
        status: 'success',
        message: 'Email address verified successfully! You can now log in.',
      });
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      await authService.forgotPassword(email);

      res.status(200).json({
        status: 'success',
        message: 'Password reset link sent to your email address.',
      });
    } catch (err) {
      next(err);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      await authService.resetPassword(token, password);

      res.status(200).json({
        status: 'success',
        message: 'Password reset successful! You can now log in with your new password.',
      });
    } catch (err) {
      next(err);
    }
  }

  async refresh(req, res, next) {
    try {
      const token = req.cookies.refreshToken || req.body.refreshToken;
      if (!token) {
        return res.status(401).json({ status: 'fail', message: 'Refresh token not found.' });
      }

      const { accessToken } = await authService.refresh(token);

      res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000));

      res.status(200).json({
        status: 'success',
        accessToken,
      });
    } catch (err) {
      next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      res.status(200).json({
        status: 'success',
        data: {
          user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            isVerified: req.user.isVerified,
            status: req.user.status,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
