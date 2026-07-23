/**
 * CORS Middleware
 * 
 * Purpose: Handle Cross-Origin Resource Sharing configuration
 * 
 * This middleware:
 * - Allows frontend to communicate with backend from different origins
 * - Configures allowed methods and headers
 * - Handles preflight requests
 */

const cors = require('cors');

/**
 * CORS configuration options
 * 
 * In production, specify exact origins instead of '*'
 */
const corsOptions = {
  // Allow requests from specified origins
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:8080',
      'http://localhost:3000',
      'http://localhost:5000',
      process.env.CORS_ORIGIN || 'http://localhost:3000',
    ];
    
    // Allow requests with no origin (like mobile apps, curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  
  // Allow specified HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  
  // Allow specified headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
  ],
  
  // Include credentials (cookies, auth headers)
  credentials: true,
  
  // How long to cache preflight requests (in seconds)
  maxAge: 86400, // 24 hours
};

module.exports = cors(corsOptions);
