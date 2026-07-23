/**
 * Wallet Service
 * 
 * Purpose: Business logic for virtual coin wallet management
 * 
 * Handles:
 * - Wallet creation and retrieval
 * - Coin balance updates
 * - Transaction history
 * - Insufficient funds checks
 * - Wallet statistics
 */

const { query, getClient } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Get user's current wallet balance
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} { balance, user_id, last_updated }
 * @throws {ApiError} If wallet not found
 */
const getWalletBalance = async (userId) => {
  try {
    const result = await query(
      'SELECT id, user_id, balance, last_updated FROM wallets WHERE user_id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(ERROR_CODES.WALLET_NOT_FOUND, 404);
    }
    
    return result.rows[0];
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Deduct coins from wallet (for placing bets)
 * 
 * Process:
 * 1. Check if wallet exists
 * 2. Verify sufficient balance
 * 3. Deduct amount
 * 4. Return new balance
 * 
 * @param {number} userId - User ID
 * @param {number} amount - Amount to deduct
 * @returns {Promise<number>} New wallet balance
 * @throws {ApiError} On insufficient funds or invalid amount
 */
const deductCoins = async (userId, amount) => {
  try {
    // Validate amount
    if (amount <= 0) {
      throw new ApiError(ERROR_CODES.INVALID_BET, 400);
    }
    
    // Get current balance
    const wallet = await getWalletBalance(userId);
    
    // Check sufficient funds
    if (wallet.balance < amount) {
      throw new ApiError(ERROR_CODES.INSUFFICIENT_COINS, 400);
    }
    
    // Deduct coins
    const result = await query(
      'UPDATE wallets SET balance = balance - $1, last_updated = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING balance',
      [amount, userId]
    );
    
    return result.rows[0].balance;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Add coins to wallet (for winning games)
 * 
 * @param {number} userId - User ID
 * @param {number} amount - Amount to add
 * @returns {Promise<number>} New wallet balance
 */
const addCoins = async (userId, amount) => {
  try {
    if (amount <= 0) {
      throw new ApiError(ERROR_CODES.INVALID_BET, 400);
    }
    
    // Check wallet exists
    await getWalletBalance(userId);
    
    // Add coins
    const result = await query(
      'UPDATE wallets SET balance = balance + $1, last_updated = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING balance',
      [amount, userId]
    );
    
    return result.rows[0].balance;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Execute a bet transaction (atomic operation)
 * 
 * - Deduct bet amount
 * - Process game result
 * - Add winnings if applicable
 * - Record in game_results table
 * 
 * @param {number} userId - User ID
 * @param {number} betAmount - Bet amount
 * @param {Object} gameData - Game result data
 * @returns {Promise<Object>} { balanceBefore, balanceAfter, won, payout }
 */
const executeBetTransaction = async (userId, betAmount, gameData) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');
    
    // Get current balance
    const walletResult = await client.query(
      'SELECT balance FROM wallets WHERE user_id = $1',
      [userId]
    );
    
    if (walletResult.rows.length === 0) {
      throw new ApiError(ERROR_CODES.WALLET_NOT_FOUND, 404);
    }
    
    const balanceBefore = walletResult.rows[0].balance;
    
    // Check sufficient funds
    if (balanceBefore < betAmount) {
      throw new ApiError(ERROR_CODES.INSUFFICIENT_COINS, 400);
    }
    
    // Deduct bet
    await client.query(
      'UPDATE wallets SET balance = balance - $1 WHERE user_id = $2',
      [betAmount, userId]
    );
    
    // Calculate payout
    const payout = gameData.payout || 0;
    let newBalance = balanceBefore - betAmount + payout;
    
    // Add payout if won
    if (payout > 0) {
      await client.query(
        'UPDATE wallets SET balance = balance + $1 WHERE user_id = $2',
        [payout, userId]
      );
    }
    
    // Record game result
    await client.query(
      `INSERT INTO game_results (user_id, game_type, bet_amount, payout_amount, win, result_data, client_seed, server_seed, result_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        userId,
        gameData.gameType,
        betAmount,
        payout,
        payout > 0,
        JSON.stringify(gameData.resultDetails),
        gameData.clientSeed || null,
        gameData.serverSeed || null,
        gameData.resultHash || null,
      ]
    );
    
    // Update user stats
    const statUpdate = payout > 0
      ? 'UPDATE users SET total_games_played = total_games_played + 1, lifetime_wins = lifetime_wins + $1, total_coins = $2 WHERE id = $3'
      : 'UPDATE users SET total_games_played = total_games_played + 1, lifetime_losses = lifetime_losses + $1, total_coins = $2 WHERE id = $3';
    
    await client.query(
      statUpdate,
      [payout, newBalance, userId]
    );
    
    await client.query('COMMIT');
    
    return {
      balanceBefore,
      balanceAfter: newBalance,
      won: payout > 0,
      payout,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  } finally {
    client.release();
  }
};

module.exports = {
  getWalletBalance,
  deductCoins,
  addCoins,
  executeBetTransaction,
};
