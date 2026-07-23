/**
 * Leaderboard Controller
 * 
 * Purpose: HTTP request handlers for leaderboard endpoints
 * 
 * Endpoints:
 * - GET /api/leaderboard/top
 * - GET /api/leaderboard/rank
 * - GET /api/leaderboard/full
 */

const leaderboardService = require('../services/leaderboardService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Get top players by coins
 * 
 * GET /api/leaderboard/top?limit=100&offset=0
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getTopPlayers = async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    
    const players = await leaderboardService.getTopPlayersByCoin(
      Math.min(parseInt(limit), 500),
      parseInt(offset)
    );
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: players,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's rank and position
 * 
 * GET /api/leaderboard/rank
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getUserRank = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const ranking = await leaderboardService.getUserRank(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get full leaderboard with user position
 * 
 * GET /api/leaderboard/full
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getFullLeaderboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { topLimit = 50, surroundingLimit = 5 } = req.query;
    
    const leaderboard = await leaderboardService.getLeaderboardWithUserPosition(
      userId,
      parseInt(topLimit),
      parseInt(surroundingLimit)
    );
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTopPlayers,
  getUserRank,
  getFullLeaderboard,
};
