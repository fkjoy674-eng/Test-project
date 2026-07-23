/**
 * Game Controller
 * 
 * Purpose: HTTP request handlers for game endpoints
 * 
 * Endpoints:
 * - POST /api/games/coin-flip
 * - POST /api/games/dice-roll
 * - POST /api/games/roulette
 * - POST /api/games/slot-machine
 * - POST /api/games/blackjack
 * - GET /api/games/history
 */

const gameService = require('../services/gameService');
const achievementService = require('../services/achievementService');
const { query } = require('../config/database');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Play Coin Flip game
 * 
 * POST /api/games/coin-flip
 * Body: { betAmount, choice }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const playCoinFlip = async (req, res, next) => {
  try {
    const { betAmount, choice } = req.body;
    const userId = req.user.id;
    
    const result = await gameService.playCoinFlip(userId, betAmount, choice);
    
    // Check for achievements
    await achievementService.checkAndAwardAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Play Dice Roll game
 * 
 * POST /api/games/dice-roll
 * Body: { betAmount }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const playDiceRoll = async (req, res, next) => {
  try {
    const { betAmount } = req.body;
    const userId = req.user.id;
    
    const result = await gameService.playDiceRoll(userId, betAmount);
    
    // Check for achievements
    await achievementService.checkAndAwardAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Play Roulette game
 * 
 * POST /api/games/roulette
 * Body: { betAmount, betType, betValue }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const playRoulette = async (req, res, next) => {
  try {
    const { betAmount, betType, betValue } = req.body;
    const userId = req.user.id;
    
    const result = await gameService.playRoulette(userId, betAmount, betType, betValue);
    
    // Check for achievements
    await achievementService.checkAndAwardAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Play Slot Machine game
 * 
 * POST /api/games/slot-machine
 * Body: { betAmount }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const playSlotMachine = async (req, res, next) => {
  try {
    const { betAmount } = req.body;
    const userId = req.user.id;
    
    const result = await gameService.playSlotMachine(userId, betAmount);
    
    // Check for achievements
    await achievementService.checkAndAwardAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Play Blackjack game
 * 
 * POST /api/games/blackjack
 * Body: { betAmount, playerActions }
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const playBlackjack = async (req, res, next) => {
  try {
    const { betAmount, playerActions } = req.body;
    const userId = req.user.id;
    
    const result = await gameService.playBlackjack(userId, betAmount, playerActions || []);
    
    // Check for achievements
    await achievementService.checkAndAwardAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get game history for user
 * 
 * GET /api/games/history?limit=50&offset=0&gameType=coin_flip
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getGameHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { limit = 50, offset = 0, gameType } = req.query;
    
    let queryStr = 'SELECT * FROM game_results WHERE user_id = $1';
    const params = [userId];
    
    if (gameType) {
      queryStr += ' AND game_type = $2';
      params.push(gameType);
    }
    
    queryStr += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(parseInt(limit), parseInt(offset));
    
    const result = await query(queryStr, params);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM game_results WHERE user_id = $1';
    const countParams = [userId];
    
    if (gameType) {
      countQuery += ' AND game_type = $2';
      countParams.push(gameType);
    }
    
    const countResult = await query(countQuery, countParams);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        games: result.rows,
        total: parseInt(countResult.rows[0].count),
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  playCoinFlip,
  playDiceRoll,
  playRoulette,
  playSlotMachine,
  playBlackjack,
  getGameHistory,
};
