/**
 * Authentication Controller
 * 
 * Purpose: HTTP request handlers for authentication endpoints
 * 
 * Endpoints:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET /api/auth/profile
 */

const authService = require('../services/authService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Register new user
 * 
 * POST /api/auth/register
 * Body: { username, email, password }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    
    const user = await authService.registerUser(username, email, password);
    
    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * 
 * POST /api/auth/login
 * Body: { username, password }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    
    const { token, user } = await authService.loginUser(username, password);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * 
 * GET /api/auth/profile
 * Requires: JWT token
 * 
 * @param {Object} req - Express request (includes req.user from JWT)
 * @param {Object} res - Express response
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getUserProfile(req.user.id);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
};
