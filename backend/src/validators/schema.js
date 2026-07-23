/**
 * Input Validation Schemas
 * 
 * Purpose: Define validation rules for all API endpoints using Joi
 * 
 * This module:
 * - Defines schema validators for user inputs
 * - Validates data types, formats, and constraints
 * - Provides reusable validation patterns
 * - Returns detailed validation error messages
 */

const Joi = require('joi');

/**
 * User Registration Schema
 * 
 * Validates:
 * - Username: 3-30 alphanumeric characters
 * - Email: Valid email format
 * - Password: 8+ chars, uppercase, lowercase, number, special char
 */
const registerSchema = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.alphanum': 'Username must only contain letters and numbers',
      'string.min': 'Username must be at least 3 characters',
      'string.max': 'Username must not exceed 30 characters',
    }),
  
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Must be a valid email address',
    }),
  
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character',
    }),
});

/**
 * User Login Schema
 * 
 * Validates:
 * - Username or email
 * - Password
 */
const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

/**
 * Place Bet Schema (Game Betting)
 * 
 * Validates:
 * - Bet amount is within min/max limits
 * - Game type is valid
 * - Bet choice (for applicable games)
 */
const placeBetSchema = Joi.object({
  gameType: Joi.string()
    .valid('coin_flip', 'dice_roll', 'roulette', 'slot_machine', 'blackjack')
    .required(),
  
  betAmount: Joi.number()
    .integer()
    .min(process.env.MIN_BET || 10)
    .max(process.env.MAX_BET || 5000)
    .required()
    .messages({
      'number.min': `Bet must be at least ${process.env.MIN_BET || 10} coins`,
      'number.max': `Bet cannot exceed ${process.env.MAX_BET || 5000} coins`,
    }),
  
  betChoice: Joi.string()
    .optional()
    .messages({
      'string.base': 'Bet choice must be a string',
    }),
  
  clientSeed: Joi.string()
    .optional()
    .messages({
      'string.base': 'Client seed must be a string',
    }),
});

/**
 * Claim Daily Bonus Schema
 * 
 * No parameters required, just authentication
 */
const claimBonusSchema = Joi.object({});

/**
 * Update Settings Schema
 * 
 * Validates:
 * - Sound on/off
 * - Notifications on/off
 * - Theme preference
 */
const updateSettingsSchema = Joi.object({
  soundEnabled: Joi.boolean().optional(),
  notificationsEnabled: Joi.boolean().optional(),
  theme: Joi.string().valid('dark', 'light').optional(),
  language: Joi.string().valid('en', 'es', 'fr').optional(),
});

/**
 * Validate middleware factory
 * 
 * Creates Express middleware to validate request body
 * 
 * Usage: router.post('/bet', validate(placeBetSchema), controller.placeBet)
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    
    if (error) {
      error.isJoi = true;
      return next(error);
    }
    
    // Replace req.body with validated data
    req.body = value;
    next();
  };
};

module.exports = {
  registerSchema,
  loginSchema,
  placeBetSchema,
  claimBonusSchema,
  updateSettingsSchema,
  validate,
};
