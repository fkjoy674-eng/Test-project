/**
 * API Routes - Authentication
 * 
 * Purpose: Define all authentication endpoints
 * 
 * Routes:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - GET /api/auth/profile
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate } = require('../validators/schema');
const { registerSchema, loginSchema } = require('../validators/schema');
const { authenticateToken } = require('../middleware/auth');

/**
 * POST /api/auth/register
 * Register new user
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * POST /api/auth/login
 * Login user and return JWT token
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * GET /api/auth/profile
 * Get current user profile (requires authentication)
 */
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
