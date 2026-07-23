/**
 * API Routes - Bonus
 * 
 * Purpose: Define daily bonus endpoints
 * 
 * Routes:
 * - POST /api/bonus/claim
 * - GET /api/bonus/status
 * - GET /api/bonus/history
 */

const express = require('express');
const router = express.Router();
const bonusController = require('../controllers/bonusController');
const { authenticateToken } = require('../middleware/auth');

// All bonus routes require authentication
router.use(authenticateToken);

/**
 * POST /api/bonus/claim
 * Claim daily bonus (one per 24 hours)
 */
router.post('/claim', bonusController.claimBonus);

/**
 * GET /api/bonus/status
 * Get bonus claim status and streak
 */
router.get('/status', bonusController.getBonusStatus);

/**
 * GET /api/bonus/history
 * Get bonus claim history
 */
router.get('/history', bonusController.getBonusHistory);

module.exports = router;
