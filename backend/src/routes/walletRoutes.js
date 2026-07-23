/**
 * API Routes - Wallet
 * 
 * Purpose: Define wallet/balance endpoints
 * 
 * Routes:
 * - GET /api/wallet/balance
 * - GET /api/wallet/stats
 */

const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const { authenticateToken } = require('../middleware/auth');

// All wallet routes require authentication
router.use(authenticateToken);

/**
 * GET /api/wallet/balance
 * Get current wallet balance
 */
router.get('/balance', walletController.getBalance);

/**
 * GET /api/wallet/stats
 * Get wallet statistics (wins, losses, streaks, etc)
 */
router.get('/stats', walletController.getStats);

module.exports = router;
