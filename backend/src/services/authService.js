const crypto = require('crypto');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/appError');
const sendEmail = require('../utils/email');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

class AuthService {
  /**
   * Register a new user and send verification email
   */
  async register(name, email, password, role = 'customer') {
    // Check if user already exists
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email address is already in use.', 400);
    }

    // Ensure users cannot arbitrarily register as admin
    if (role === 'admin') {
      throw new AppError('Unauthorized role assignment.', 403);
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    const user = await userRepository.create({
      name,
      email,
      password,
      role,
      status: 'pending_verification',
      verificationToken,
      verificationTokenExpires,
    });

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;
    const message = `Welcome to Shopify MERN! Please verify your email by clicking: ${verificationUrl}`;
    const html = `
      <h1>Verify Your Email</h1>
      <p>Thank you for registering! Click the link below to activate your account:</p>
      <a href="${verificationUrl}" target="_blank" style="padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
      <p>This link is valid for 24 hours.</p>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Verify Your Email Address',
        message,
        html,
      });
    } catch (err) {
      console.error(`Verification email delivery failed: ${err.message}`);
      // Don't fail registration if email fails in dev, but in prod log it or handle accordingly
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    };
  }

  /**
   * Login user and return tokens
   */
  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Incorrect email or password.', 401);
    }

    if (user.status === 'blocked') {
      throw new AppError('Your account has been suspended. Please contact support.', 403);
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token
    user.refreshTokens.push(refreshToken);
    // Limit stored tokens per user (keep max 5 devices)
    if (user.refreshTokens.length > 5) {
      user.refreshTokens.shift();
    }
    await user.save({ validateBeforeSave: false });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        status: user.status,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Verify email via token
   */
  async verifyEmail(token) {
    const user = await userRepository.findByVerificationToken(token);
    if (!user) {
      throw new AppError('Verification token is invalid or has expired.', 400);
    }

    user.isVerified = true;
    user.status = 'active';
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return user;
  }

  /**
   * Request password reset token
   */
  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('No user found with that email address.', 404);
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save({ validateBeforeSave: false });

    // Send reset email
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    const message = `You requested a password reset. Click this link to reset it: ${resetUrl}`;
    const html = `
      <h1>Reset Your Password</h1>
      <p>Click the link below to set a new password:</p>
      <a href="${resetUrl}" target="_blank" style="padding: 10px 20px; background-color: #f44336; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      <p>This link is valid for 10 minutes. If you did not make this request, please ignore this email.</p>
    `;

    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request',
      message,
      html,
    });
  }

  /**
   * Reset password using token
   */
  async resetPassword(token, password) {
    // Hash token to compare with database value
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await userRepository.findByResetToken(hashedToken);
    if (!user) {
      throw new AppError('Password reset token is invalid or has expired.', 400);
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // Revoke all sessions on password change for security
    await user.save();

    return user;
  }

  /**
   * Refresh JWT Token
   */
  async refresh(token) {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch (err) {
      throw new AppError('Invalid refresh token.', 401);
    }

    const user = await userRepository.findById(payload.id);
    if (!user || !user.refreshTokens.includes(token)) {
      throw new AppError('Token session revoked or user not found.', 401);
    }

    // Issue new access token
    const accessToken = generateAccessToken(user._id, user.role);

    return { accessToken };
  }

  /**
   * Logout user and invalidate token
   */
  async logout(token) {
    try {
      const payload = verifyRefreshToken(token);
      const user = await userRepository.findById(payload.id);
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((t) => t !== token);
        await user.save({ validateBeforeSave: false });
      }
    } catch (err) {
      // Fail silently for security/UX
    }
  }
}

module.exports = new AuthService();
