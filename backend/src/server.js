/**
 * Express Server Setup
 * 
 * Purpose: Initialize and configure Express server with all middleware and routes
 * 
 * Features:
 * - CORS configuration
 * - Request parsing
 * - Rate limiting
 * - Security headers (Helmet)
 * - JWT authentication
 * - Error handling
 * - API routes registration
 */

require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('./middleware/cors');
const { errorHandler } = require('./middleware/errorHandler');
const { initializeDatabase } = require('./database/schema');

// Import routes
const authRoutes = require('./routes/authRoutes');
const gameRoutes = require('./routes/gameRoutes');
const walletRoutes = require('./routes/walletRoutes');
const bonusRoutes = require('./routes/bonusRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const achievementRoutes = require('./routes/achievementRoutes');

const app = express();

// ============================================
// MIDDLEWARE SETUP
// ============================================

/**
 * Security Middleware
 * 
 * - Helmet: Sets HTTP headers for security
 * - CORS: Handles cross-origin requests
 */
app.use(helmet());
app.use(cors);

/**
 * Request Parsing Middleware
 * 
 * - JSON: Parse JSON request bodies
 * - URL Encoded: Parse form data
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/**
 * Rate Limiting Middleware
 * 
 * Prevents abuse by limiting requests per IP
 * - Window: 15 minutes
 * - Max requests: 100 per window
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================

/**
 * GET /health
 * Returns server status
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ============================================
// API ROUTES
// ============================================

/**
 * Mount all API routes with /api/v1 prefix
 */
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/bonus', bonusRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/achievements', achievementRoutes);

// ============================================
// 404 HANDLER
// ============================================

/**
 * Handle undefined routes
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

// ============================================
// ERROR HANDLER
// ============================================

/**
 * Global error handling middleware
 * Must be last in middleware chain
 */
app.use(errorHandler);

// ============================================
// SERVER STARTUP
// ============================================

const PORT = process.env.PORT || 3000;

/**
 * Start server and initialize database
 */
const startServer = async () => {
  try {
    console.log('\n🎰 Casino Educational App - Backend Server\n');
    
    // Initialize database
    console.log('🔌 Connecting to database...');
    await initializeDatabase();
    console.log('✅ Database ready\n');
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`\n📋 API Documentation:`);
      console.log(`   Auth:       http://localhost:${PORT}/api/auth`);
      console.log(`   Games:      http://localhost:${PORT}/api/games`);
      console.log(`   Wallet:     http://localhost:${PORT}/api/wallet`);
      console.log(`   Bonus:      http://localhost:${PORT}/api/bonus`);
      console.log(`   Leaderboard: http://localhost:${PORT}/api/leaderboard`);
      console.log(`   Achievements: http://localhost:${PORT}/api/achievements`);
      console.log(`\n💡 Health Check: http://localhost:${PORT}/health\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n📛 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
