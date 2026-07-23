# Casino EDU App - Architecture & Design Decisions

## System Architecture

### High-Level Overview

```
┌─────────────┐         ┌──────────────┐         ┌────────────┐
│   Flutter   │◄───────►│  Express API │◄───────►│ PostgreSQL │
│   Mobile    │  JSON   │   Backend    │   SQL   │  Database  │
└─────────────┘         └──────────────┘         └────────────┘
      JWT                  JWT Auth                  Secure
   Authentication      Rate Limiting              Connection
                        Middleware                  Pooling
```

---

## Backend Architecture: MVVM + Clean Architecture

### Layer Separation

```
┌──────────��──────────────────────────┐
│   HTTP/REST Layer                   │
│   (Controllers)                     │
│   ├─ authController                 │
│   ├─ gameController                 │
│   ├─ walletController               │
│   └─ leaderboardController          │
└──────────────┬──────────────────────┘
               │ Dependency Injection
┌──────────────▼──────────────────────┐
│   Business Logic Layer              │
│   (Services)                        │
│   ├─ authService                    │
│   ├─ gameService                    │
│   ├─ walletService                  │
│   ├─ bonusService                   │
│   ├─ achievementService             │
│   └─ leaderboardService             │
└──────────────┬──────────────────────┘
               │ Direct DB Queries
┌──────────────▼──────────────────────┐
│   Data Access Layer                 │
│   (Database Module)                 │
│   ├─ Connection Pool                │
│   ├─ Query Execution                │
│   └─ Error Handling                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Database Layer                    │
│   PostgreSQL                        │
└─────────────────────────────────────┘
```

### Request Flow

```
1. Client Request
   ↓
2. CORS Middleware (Permission check)
   ↓
3. Rate Limiter (Abuse prevention)
   ↓
4. Body Parser (JSON extraction)
   ↓
5. Route Handler (Route matching)
   ↓
6. Authentication (JWT verification)
   ↓
7. Validation (Schema validation)
   ↓
8. Controller (Request delegation)
   ↓
9. Service (Business logic)
   ↓
10. Database (Query execution)
   ↓
11. Response (JSON serialization)
   ↓
12. Error Handler (Error formatting)
```

---

## Key Design Patterns

### 1. Repository Pattern
**Purpose:** Abstract data access logic

```javascript
// Instead of:
const user = await db.query('SELECT * FROM users WHERE id = $1', [userId]);

// Use Service:
const user = await authService.getUserProfile(userId);
```

**Benefits:**
- Easy to swap database implementations
- Centralized query logic
- Easier to test

### 2. Service Layer Pattern
**Purpose:** Encapsulate business logic

```javascript
// Services contain:
- Input validation
- Business rules
- Error handling
- Database operations
- Response formatting
```

### 3. Middleware Pipeline
**Purpose:** Cross-cutting concerns

```javascript
app.use(helmet());           // Security headers
app.use(cors());             // CORS handling
app.use(rateLimit());        // Rate limiting
app.use(express.json());     // Body parsing
app.use(authenticateToken);  // JWT validation
app.use(errorHandler);       // Error handling
```

### 4. Dependency Injection
**Purpose:** Loose coupling

```javascript
// Services receive dependencies:
const executeGame = (userId, betAmount, gameService, walletService)

// Easy to test with mocks
```

---

## Data Flow Example: Playing a Game

```
User clicks "Bet" in Flutter App
     ↓
[POST /api/games/coin-flip]
  {
    betAmount: 100,
    choice: "heads"
  }
     ↓
CORS Middleware (✓ Pass)
     ↓
Rate Limiter (✓ Pass)
     ↓
JSON Parser → Extract request body
     ↓
Route Matcher → gameRoutes.js
     ↓
Authentication Middleware
  → Verify JWT token
  → Attach user data to req
     ↓
Validation Middleware
  → Schema validation (Joi)
  → Verify betAmount in range
     ↓
gameController.playCoinFlip(req, res)
  ├─ Extract userId from req.user
  ├─ Call gameService.playCoinFlip()
  │   ├─ Validate bet
  │   ├─ Generate random result
  │   ├─ Calculate payout
  │   ├─ Call walletService.executeBetTransaction()
  │   │   ├─ BEGIN TRANSACTION
  │   │   ├─ Verify sufficient coins
  │   │   ├─ Deduct bet amount
  │   │   ├─ Add payout
  │   │   ├─ Record game result
  │   │   ├─ Update user stats
  │   │   ├─ COMMIT
  │   │   └─ Return new balance
  │   └─ Return game result
  ├─ Check for new achievements
  └─ Return response
     ↓
Response JSON
  {
    success: true,
    data: {
      game: "coin_flip",
      won: true,
      payout: 200,
      balanceAfter: 1100
    }
  }
     ↓
Flutter App receives response
     ↓
UI Updates with result
```

---

## Security Architecture

### Authentication Flow

```
1. User Registration
   ├─ Validate password strength
   ├─ Hash password with bcrypt
   ├─ Store in database
   └─ Return success

2. User Login
   ├─ Find user by username
   ├─ Compare password with hash
   ├─ Generate JWT token
   │  ├─ user.id
   │  ├─ user.username
   │  ├─ Expiration (7 days)
   │  └─ Sign with secret
   └─ Return token

3. Protected Request
   ├─ Extract token from header
   ├─ Verify signature
   ├─ Check expiration
   ├─ Verify against secret
   ├─ Attach user to request
   └─ Allow access
```

### Input Validation Strategy

```javascript
// Joi Schema Validation
{
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required(),
  betAmount: Joi.number().integer().min(MIN_BET).max(MAX_BET).required()
}
```

### SQL Injection Prevention

```javascript
// ✗ Vulnerable
const result = query(`SELECT * FROM users WHERE username = '${username}'`);

// ✓ Safe (Parameterized Queries)
const result = await query(
  'SELECT * FROM users WHERE username = $1',
  [username]
);
```

---

## Error Handling Strategy

### Error Classification

```
┌─ Validation Errors (400)
├─ Authentication Errors (401)
├─ Authorization Errors (403)
├─ Not Found Errors (404)
├─ Conflict Errors (409)
└─ Server Errors (500)
```

### Error Response Format

```javascript
{
  success: false,
  error: {
    code: "AUTH_002",      // Unique error code
    message: "Invalid token", // User-friendly message
    status: 401             // HTTP status code
  }
}
```

---

## Performance Optimizations

### Database
- Connection pooling (20 max connections)
- Strategic indexes on frequently queried columns
- Query result caching
- Leaderboard cache refresh (5 min)

### API
- Gzip compression on responses
- JSON response formatting
- Rate limiting to prevent abuse
- Efficient pagination

### Code
- Async/await for non-blocking I/O
- Lazy loading of modules
- Efficient array operations
- Minimal object copying

---

## Scalability Considerations

### Current Architecture (Single Server)
```
┌──────────────┐     ┌──────────┐
│  Express API │────▶│PostgreSQL│
└──────────────┘     └──────────┘
```

### Future: Horizontal Scaling
```
         ┌─────────────────┐
         │  Load Balancer  │
         └────────┬────────┘
                  │
        ┌─────────┼─────────┐
        │         │         │
     ┌──▼──┐ ┌───▼──┐ ┌───▼──┐
     │API 1│ │API 2 │ │API 3 │
     └──┬──┘ └───┬──┘ └───┬──┘
        │        │        │
        └────────┼────────┘
                 │
         ┌───────▼────────┐
         │   PostgreSQL   │
         └────────────────┘
```

### Caching Strategy
```
Redis Cache Layer:
- Leaderboard (5 min TTL)
- User stats (10 min TTL)
- Session tokens (7 days)
```

---

## Testing Strategy

### Unit Tests (Service Layer)
```javascript
describe('authService.loginUser', () => {
  it('should return token on valid credentials', async () => {
    // Test logic
  });
  
  it('should throw error on invalid password', async () => {
    // Test error handling
  });
});
```

### Integration Tests (API Layer)
```javascript
describe('POST /api/games/coin-flip', () => {
  it('should deduct bet and add payout', async () => {
    // Full request/response test
  });
});
```

### Test Coverage
- Services: >90%
- Controllers: >80%
- Routes: >85%
- Utils: >95%

---

## Deployment Architecture

### Development
```
Local Machine
├─ Node.js server (localhost:3000)
├─ PostgreSQL (localhost:5432)
├─ Flutter emulator
└─ Development database
```

### Production
```
Cloud Provider (AWS/GCP/Azure)
├─ API Servers (Auto-scaling)
├─ Load Balancer
├─ PostgreSQL RDS
├─ Redis Cache
├─ SSL/TLS
└─ CDN for static assets
```

---

## Monitoring & Logging

### Logs
- Request/response logging
- Error logging with stack traces
- Database query logging (slow queries)
- Authentication events

### Metrics
- API response time
- Error rate
- Database connection pool usage
- Request rate
- User activity

---

## Future Enhancements

1. **WebSocket Support** - Real-time game updates
2. **Multi-language** - i18n support
3. **Analytics** - Game statistics dashboard
4. **Social Features** - Multiplayer games
5. **Mobile Notifications** - In-app alerts
6. **Advanced Caching** - Redis integration
7. **GraphQL** - Flexible queries
8. **Microservices** - Game service separation
