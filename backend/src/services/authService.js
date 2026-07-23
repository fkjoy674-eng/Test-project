/**
 * Authentication Service
 * 
 * Purpose: Business logic for user authentication and authorization
 * 
 * Handles:
 * - User registration with validation
 * - Password hashing and verification
 * - JWT token generation
 * - Token refresh logic
 * - Session management
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { ERROR_CODES, PASSWORD_REQUIREMENTS } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Hash password using bcrypt
 * 
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 * 
 * Uses 10 salt rounds - balance between security and performance
 */
const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Verify plain password against hash
 * 
 * @param {string} plainPassword - Plain text password to verify
 * @param {string} hashedPassword - Stored hash from database
 * @returns {Promise<boolean>} Whether password matches
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

/**
 * Validate password strength
 * 
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character (@$!%*?&)
 * 
 * @param {string} password - Password to validate
 * @returns {boolean} Whether password meets requirements
 */
const isPasswordStrong = (password) => {
  return PASSWORD_REQUIREMENTS.pattern.test(password);
};

/**
 * Register new user
 * 
 * Process:
 * 1. Validate input data
 * 2. Check if username/email already exists
 * 3. Hash password
 * 4. Create user in database
 * 5. Create wallet for user
 * 6. Create player settings
 * 
 * @param {string} username - User's chosen username
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<Object>} Created user data (without password)
 * @throws {ApiError} On validation or database errors
 */
const registerUser = async (username, email, password) => {
  // Validate password strength
  if (!isPasswordStrong(password)) {
    throw new ApiError(ERROR_CODES.WEAK_PASSWORD, 400);
  }
  
  try {
    // Check if username already exists
    const userCheck = await query(
      'SELECT id FROM users WHERE username = $1',
      [username.toLowerCase()]
    );
    
    if (userCheck.rows.length > 0) {
      throw new ApiError(ERROR_CODES.USER_EXISTS, 409);
    }
    
    // Check if email already exists
    const emailCheck = await query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    
    if (emailCheck.rows.length > 0) {
      throw new ApiError(ERROR_CODES.USER_EXISTS, 409);
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user with initial coins
    const userResult = await query(
      `INSERT INTO users (username, email, password_hash, total_coins)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, total_coins, created_at`,
      [username.toLowerCase(), email.toLowerCase(), hashedPassword, 1000]
    );
    
    const user = userResult.rows[0];
    
    // Create wallet for user
    await query(
      'INSERT INTO wallets (user_id, balance) VALUES ($1, $2)',
      [user.id, 1000]
    );
    
    // Create player settings
    await query(
      'INSERT INTO player_settings (user_id) VALUES ($1)',
      [user.id]
    );
    
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      total_coins: user.total_coins,
      created_at: user.created_at,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Login user
 * 
 * Process:
 * 1. Find user by username
 * 2. Verify password
 * 3. Generate JWT token
 * 4. Return token and user info
 * 
 * @param {string} username - User's username
 * @param {string} password - User's password
 * @returns {Promise<Object>} { token, user }
 * @throws {ApiError} On invalid credentials
 */
const loginUser = async (username, password) => {
  try {
    // Find user by username
    const result = await query(
      'SELECT id, username, email, password_hash, total_coins FROM users WHERE username = $1',
      [username.toLowerCase()]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(ERROR_CODES.INVALID_CREDENTIALS, 401);
    }
    
    const user = result.rows[0];
    
    // Verify password
    const passwordValid = await verifyPassword(password, user.password_hash);
    if (!passwordValid) {
      throw new ApiError(ERROR_CODES.INVALID_CREDENTIALS, 401);
    }
    
    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );
    
    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        total_coins: user.total_coins,
      },
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.INTERNAL_ERROR, 500);
  }
};

/**
 * Get user profile
 * 
 * @param {number} userId - User ID from JWT token
 * @returns {Promise<Object>} User profile data
 */
const getUserProfile = async (userId) => {
  try {
    const result = await query(
      `SELECT u.id, u.username, u.email, u.total_coins, u.lifetime_wins, 
              u.lifetime_losses, u.total_games_played, u.best_streak, u.current_streak,
              u.created_at, u.updated_at
       FROM users u
       WHERE u.id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(ERROR_CODES.USER_NOT_FOUND, 404);
    }
    
    return result.rows[0];
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
  isPasswordStrong,
  registerUser,
  loginUser,
  getUserProfile,
};
