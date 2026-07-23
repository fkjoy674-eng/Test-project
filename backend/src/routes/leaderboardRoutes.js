/**
 * API Routes - Leaderboard
 * 
 * Purpose: Define leaderboard endpoints
 * 
 * Routes:
 * - GET /api/leaderboard/top
 * - GET /api/leaderboard/rank
 * - GET /api/leaderboard/full
 */

const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/leaderboard/top
 * Get top players by coins (no auth required)
 */
router.get('/top', leaderboardController.getTopPlayers);

/**
 * GET /api/leaderboard/rank
 * Get user's rank (requires auth)
 */
router.get('/rank', authenticateToken, leaderboardController.getUserRank);

/**
 * GET /api/leaderboard/full
 * Get full leaderboard with user position (requires auth)
 */
router.get('/full', authenticateToken, leaderboardController.getFullLeaderboard);

module.exports = router;
