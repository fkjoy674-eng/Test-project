/**
 * Application Constants
 * 
 * Purpose: Centralized configuration for game rules, limits, and constants
 * 
 * This module defines:
 * - Game configuration (minimum/maximum bets, payouts)
 * - Achievement definitions
 * - Error codes and messages
 * - Game-specific rules
 */

// Game Configuration
const GAME_CONFIG = {
  // Initial and bonus coins
  INITIAL_COINS: parseInt(process.env.INITIAL_COINS) || 1000,
  DAILY_BONUS_COINS: parseInt(process.env.DAILY_BONUS_COINS) || 100,
  
  // Betting limits
  MIN_BET: parseInt(process.env.MIN_BET) || 10,
  MAX_BET: parseInt(process.env.MAX_BET) || 5000,
  MAX_BET_MULTIPLIER: parseInt(process.env.MAX_BET_MULTIPLIER) || 100,
  
  // Game-specific payouts (multipliers)
  GAMES: {
    COIN_FLIP: {
      name: 'Coin Flip',
      payout: 2, // Win = 2x bet, Lose = 0x
      house_edge: 0.02, // 2% for demonstration
    },
    DICE_ROLL: {
      name: 'Dice Roll',
      payout: 6, // Variable based on roll (1-6x)
      house_edge: 0.016,
    },
    ROULETTE: {
      name: 'Roulette',
      payout: 36, // Number bet = 36x, Red/Black = 2x
      house_edge: 0.027, // European roulette
    },
    SLOT_MACHINE: {
      name: 'Slot Machine',
      payout: 1000, // Jackpot = 1000x
      house_edge: 0.05,
    },
    BLACKJACK: {
      name: 'Blackjack',
      payout: 2.5, // Win = 1.5x, Blackjack = 2.5x
      house_edge: 0.01,
    },
  },
};

// Achievement Definitions
const ACHIEVEMENTS = {
  FIRST_GAME: {
    id: 'first_game',
    name: 'First Bet',
    description: 'Play your first game',
    points: 10,
    icon: '🎮',
  },
  COIN_COLLECTOR: {
    id: 'coin_collector',
    name: 'Coin Collector',
    description: 'Accumulate 10,000 virtual coins',
    points: 50,
    icon: '💰',
    condition: { total_coins: 10000 },
  },
  LUCKY_WINNER: {
    id: 'lucky_winner',
    name: 'Lucky Winner',
    description: 'Win 5 games in a row',
    points: 75,
    icon: '🍀',
    condition: { current_streak: 5 },
  },
  HIGH_ROLLER: {
    id: 'high_roller',
    name: 'High Roller',
    description: 'Place a bet of 1,000 coins',
    points: 100,
    icon: '🎰',
    condition: { max_bet: 1000 },
  },
  BLACKJACK_MASTER: {
    id: 'blackjack_master',
    name: 'Blackjack Master',
    description: 'Win 10 games of Blackjack',
    points: 150,
    icon: '🃏',
    condition: { blackjack_wins: 10 },
  },
  SLOT_JACKPOT: {
    id: 'slot_jackpot',
    name: 'Jackpot!',
    description: 'Hit the slot machine jackpot',
    points: 200,
    icon: '🎯',
    condition: { slot_jackpot: true },
  },
  DAILY_DEVOTEE: {
    id: 'daily_devotee',
    name: 'Daily Devotee',
    description: 'Claim daily bonus for 7 consecutive days',
    points: 50,
    icon: '📅',
    condition: { daily_streak: 7 },
  },
  ROULETTE_LUCKY: {
    id: 'roulette_lucky',
    name: 'Roulette Lucky',
    description: 'Win roulette 5 times',
    points: 75,
    icon: '🎡',
    condition: { roulette_wins: 5 },
  },
};

// Error Codes and Messages
const ERROR_CODES = {
  // Authentication
  INVALID_CREDENTIALS: { code: 'AUTH_001', message: 'Invalid username or password', status: 401 },
  INVALID_TOKEN: { code: 'AUTH_002', message: 'Invalid or expired token', status: 401 },
  TOKEN_EXPIRED: { code: 'AUTH_003', message: 'Token has expired', status: 401 },
  UNAUTHORIZED: { code: 'AUTH_004', message: 'Unauthorized access', status: 403 },
  
  // User
  USER_NOT_FOUND: { code: 'USER_001', message: 'User not found', status: 404 },
  USER_EXISTS: { code: 'USER_002', message: 'User already exists', status: 409 },
  INVALID_USERNAME: { code: 'USER_003', message: 'Invalid username format', status: 400 },
  INVALID_EMAIL: { code: 'USER_004', message: 'Invalid email format', status: 400 },
  WEAK_PASSWORD: { code: 'USER_005', message: 'Password does not meet requirements', status: 400 },
  
  // Game/Wallet
  INSUFFICIENT_COINS: { code: 'GAME_001', message: 'Insufficient virtual coins', status: 400 },
  INVALID_BET: { code: 'GAME_002', message: 'Bet amount invalid', status: 400 },
  BET_EXCEEDS_MAX: { code: 'GAME_003', message: 'Bet exceeds maximum limit', status: 400 },
  BET_BELOW_MIN: { code: 'GAME_004', message: 'Bet below minimum limit', status: 400 },
  WALLET_NOT_FOUND: { code: 'GAME_005', message: 'Wallet not found', status: 404 },
  
  // Bonus
  BONUS_ALREADY_CLAIMED: { code: 'BONUS_001', message: 'Daily bonus already claimed', status: 400 },
  BONUS_UNAVAILABLE: { code: 'BONUS_002', message: 'Bonus not available yet', status: 400 },
  
  // Validation
  VALIDATION_ERROR: { code: 'VAL_001', message: 'Validation error', status: 400 },
  MISSING_FIELDS: { code: 'VAL_002', message: 'Required fields missing', status: 400 },
  
  // Server
  INTERNAL_ERROR: { code: 'SERVER_001', message: 'Internal server error', status: 500 },
  DATABASE_ERROR: { code: 'SERVER_002', message: 'Database error', status: 500 },
};

// Password Requirements
const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

module.exports = {
  GAME_CONFIG,
  ACHIEVEMENTS,
  ERROR_CODES,
  PASSWORD_REQUIREMENTS,
  HTTP_STATUS,
};
