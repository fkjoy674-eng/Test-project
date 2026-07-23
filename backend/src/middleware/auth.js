/**
 * Authentication Middleware
 * 
 * Purpose: Verifies JWT tokens and protects API endpoints
 * 
 * This middleware:
 * - Extracts JWT from Authorization header
 * - Verifies token signature and expiration
 * - Attaches user data to request object
 * - Handles authentication errors
 */

const jwt = require('jsonwebtoken');
const { ERROR_CODES } = require('../config/constants');

/**
 * Middleware to verify JWT token
 * 
 * Expected header format: Authorization: Bearer <token>
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void} Calls next() on success or sends error response
 */
const authenticateToken = (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: ERROR_CODES.INVALID_TOKEN,
      });
    }
    
    // Verify token with JWT secret
    jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
      if (err) {
        // Different error messages for different JWT errors
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({
            success: false,
            error: ERROR_CODES.TOKEN_EXPIRED,
          });
        }
        
        return res.status(401).json({
          success: false,
          error: ERROR_CODES.INVALID_TOKEN,
        });
      }
      
      // Attach user data to request for use in route handlers
      req.user = user;
      next();
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: ERROR_CODES.INTERNAL_ERROR,
    });
  }
};

/**
 * Middleware to verify user has admin role (optional)
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      error: ERROR_CODES.UNAUTHORIZED,
    });
  }
};

module.exports = {
  authenticateToken,
  authorizeAdmin,
};
