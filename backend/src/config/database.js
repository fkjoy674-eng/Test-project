/**
 * Database Configuration Module
 * 
 * Purpose: Manages PostgreSQL connection pool and configuration
 * 
 * This module:
 * - Creates a connection pool with configurable parameters
 * - Handles database connection lifecycle
 * - Provides query execution with connection management
 * - Implements error handling and logging
 */

const { Pool } = require('pg');
require('dotenv').config();

/**
 * Create PostgreSQL connection pool
 * 
 * Pool Configuration:
 * - max: Maximum number of connections in the pool (20)
 * - idleTimeoutMillis: Idle connection timeout (30 seconds)
 * - connectionTimeoutMillis: Connection attempt timeout (2 seconds)
 * - statement_timeout: Query timeout (30 seconds)
 */
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'casino_edu_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  // SSL configuration for production
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: false
  } : false,
});

/**
 * Error handler for pool events
 * 
 * Logs any errors that occur with the connection pool
 */
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
});

/**
 * Execute a query with automatic connection management
 * 
 * @param {string} query - SQL query string with $1, $2 placeholders
 * @param {Array} values - Parameter values to bind to query
 * @returns {Promise<Object>} Query result object with rows and rowCount
 * 
 * Example:
 * const result = await query('SELECT * FROM users WHERE id = $1', [1]);
 */
const query = async (text, values) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, values);
    const duration = Date.now() - start;
    
    // Log slow queries (> 1000ms)
    if (duration > 1000) {
      console.warn(`Slow query detected (${duration}ms):`, text);
    }
    
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

/**
 * Get a client from the pool for transaction handling
 * 
 * Use this when you need to execute multiple queries in a transaction
 * 
 * @returns {Promise<PoolClient>} Database client
 * 
 * Example:
 * const client = await getClient();
 * try {
 *   await client.query('BEGIN');
 *   await client.query('...');
 *   await client.query('COMMIT');
 * } catch(e) {
 *   await client.query('ROLLBACK');
 * } finally {
 *   client.release();
 * }
 */
const getClient = async () => {
  return await pool.connect();
};

/**
 * Close the connection pool
 * 
 * Call this during application shutdown to properly close all connections
 */
const closePool = async () => {
  await pool.end();
};

module.exports = {
  query,
  getClient,
  closePool,
  pool,
};
