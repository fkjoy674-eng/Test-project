# Casino EDU App - Testing Strategy

## Testing Pyramid

```
        ▲
       ╱ ╲       E2E Tests (10%)
      ╱   ╲      - Full user journeys
     ╱     ╲     - Cross-platform
    ╱───────╲
   ╱         ╲   Integration Tests (30%)
  ╱           ╲  - API endpoints
 ╱─────────────╲ - Database interactions
╱               ╲
╱─────────────────╲ Unit Tests (60%)
                   - Services
                   - Utils
                   - Validators
```

---

## Unit Tests

### Service Tests

#### authService.test.js
```javascript
describe('authService', () => {
  describe('registerUser', () => {
    it('should hash password before storing', async () => {
      const user = await authService.registerUser(
        'testuser',
        'test@casino.edu',
        'SecurePass123!'
      );
      // Verify hash, not plaintext password
    });
    
    it('should throw error on duplicate username', async () => {
      await expect(
        authService.registerUser('testuser', 'new@casino.edu', 'Pass123!')
      ).rejects.toThrow(ERROR_CODES.USER_EXISTS);
    });
    
    it('should reject weak passwords', async () => {
      await expect(
        authService.registerUser('user', 'test@casino.edu', 'weak')
      ).rejects.toThrow(ERROR_CODES.WEAK_PASSWORD);
    });
  });
  
  describe('loginUser', () => {
    it('should return token on valid credentials', async () => {
      const { token, user } = await authService.loginUser('testuser', 'SecurePass123!');
      expect(token).toBeDefined();
      expect(user.id).toBeDefined();
    });
    
    it('should throw error on invalid password', async () => {
      await expect(
        authService.loginUser('testuser', 'WrongPassword123!')
      ).rejects.toThrow(ERROR_CODES.INVALID_CREDENTIALS);
    });
  });
});
```

#### gameService.test.js
```javascript
describe('gameService', () => {
  describe('playCoinFlip', () => {
    it('should deduct bet on loss', async () => {
      // Mock user with 1000 coins
      // Play game
      // Verify balance decreased by bet amount
    });
    
    it('should add payout on win', async () => {
      // Mock winning scenario
      // Verify balance includes payout
    });
    
    it('should validate bet amount', async () => {
      await expect(
        gameService.playCoinFlip(userId, 5, 'heads') // Below MIN_BET
      ).rejects.toThrow(ERROR_CODES.BET_BELOW_MIN);
    });
  });
  
  describe('validateBet', () => {
    it('should reject bets below minimum', () => {
      expect(() => gameService.validateBet(5, 'COIN_FLIP'))
        .toThrow();
    });
    
    it('should reject bets above maximum', () => {
      expect(() => gameService.validateBet(10000, 'COIN_FLIP'))
        .toThrow();
    });
    
    it('should accept valid bets', () => {
      expect(() => gameService.validateBet(100, 'COIN_FLIP'))
        .not.toThrow();
    });
  });
});
```

### Utility Tests

#### randomizer.test.js
```javascript
describe('randomizer', () => {
  describe('getRandomInt', () => {
    it('should return number in range', () => {
      for (let i = 0; i < 100; i++) {
        const num = randomizer.getRandomInt(1, 6);
        expect(num).toBeGreaterThanOrEqual(1);
        expect(num).toBeLessThanOrEqual(6);
      }
    });
    
    it('should have uniform distribution', () => {
      const counts = [0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 60000; i++) {
        const num = randomizer.getRandomInt(1, 6);
        counts[num - 1]++;
      }
      // Each should be approximately 10000
      counts.forEach(count => {
        expect(count).toBeGreaterThan(9000);
        expect(count).toBeLessThan(11000);
      });
    });
  });
  
  describe('coinFlip', () => {
    it('should return heads or tails', () => {
      for (let i = 0; i < 100; i++) {
        const flip = randomizer.coinFlip();
        expect(['heads', 'tails']).toContain(flip.result);
      }
    });
  });
});
```

### Validator Tests

#### schema.test.js
```javascript
describe('validation schemas', () => {
  describe('registerSchema', () => {
    it('should accept valid registration', () => {
      const data = {
        username: 'validuser',
        email: 'user@casino.edu',
        password: 'SecurePass123!'
      };
      const { error } = registerSchema.validate(data);
      expect(error).toBeUndefined();
    });
    
    it('should reject invalid email', () => {
      const data = {
        username: 'validuser',
        email: 'not-an-email',
        password: 'SecurePass123!'
      };
      const { error } = registerSchema.validate(data);
      expect(error).toBeDefined();
    });
  });
});
```

---

## Integration Tests

### API Endpoint Tests

#### auth.integration.test.js
```javascript
describe('Authentication API', () => {
  describe('POST /api/auth/register', () => {
    it('should register new user and return profile', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'newuser',
          email: 'newuser@casino.edu',
          password: 'SecurePass123!'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.username).toBe('newuser');
      expect(response.body.data.total_coins).toBe(1000);
    });
    
    it('should reject duplicate username', async () => {
      // First registration
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'dupuser',
          email: 'dup1@casino.edu',
          password: 'SecurePass123!'
        });
      
      // Second attempt
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'dupuser',
          email: 'dup2@casino.edu',
          password: 'SecurePass123!'
        });
      
      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('USER_002');
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should return JWT token', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'SecurePass123!'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.data.token).toBeDefined();
    });
  });
});
```

#### games.integration.test.js
```javascript
describe('Games API', () => {
  let token;
  
  beforeAll(async () => {
    // Register and login
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'SecurePass123!'
      });
    token = loginResponse.body.data.token;
  });
  
  describe('POST /api/games/coin-flip', () => {
    it('should play coin flip and return result', async () => {
      const response = await request(app)
        .post('/api/games/coin-flip')
        .set('Authorization', `Bearer ${token}`)
        .send({
          betAmount: 100,
          choice: 'heads'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.data.game).toBe('coin_flip');
      expect(response.body.data.betAmount).toBe(100);
      expect(['heads', 'tails']).toContain(response.body.data.result);
    });
    
    it('should reject bet with insufficient balance', async () => {
      // First, exhaust user's coins
      // Then try to bet more
      
      const response = await request(app)
        .post('/api/games/coin-flip')
        .set('Authorization', `Bearer ${token}`)
        .send({
          betAmount: 50000,
          choice: 'heads'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('GAME_001');
    });
  });
});
```

---

## End-to-End Tests

### Flutter Widget Tests

#### login_screen.test.dart
```dart
void main() {
  group('Login Screen', () => {
    testWidgets('should navigate to home on successful login', (WidgetTester tester) async {
      await tester.pumpWidget(const MyApp());
      
      // Enter credentials
      await tester.enterText(find.byType(TextField).first, 'testuser');
      await tester.enterText(find.byType(TextField).last, 'SecurePass123!');
      
      // Tap login button
      await tester.tap(find.byType(ElevatedButton));
      await tester.pumpAndSettle();
      
      // Verify navigation
      expect(find.byType(HomePage), findsOneWidget);
    });
    
    testWidgets('should show error on invalid credentials', (WidgetTester tester) async {
      await tester.pumpWidget(const MyApp());
      
      // Enter wrong credentials
      await tester.enterText(find.byType(TextField).first, 'wronguser');
      await tester.enterText(find.byType(TextField).last, 'WrongPass123!');
      
      await tester.tap(find.byType(ElevatedButton));
      await tester.pumpAndSettle();
      
      // Verify error message
      expect(find.byType(SnackBar), findsOneWidget);
    });
  });
}
```

#### coin_flip_game.test.dart
```dart
void main() {
  group('Coin Flip Game', () => {
    testWidgets('should show result after betting', (WidgetTester tester) async {
      await tester.pumpWidget(const MyApp());
      
      // Navigate to coin flip game
      await tester.tap(find.byType(GameCard).first);
      await tester.pumpAndSettle();
      
      // Set bet amount
      await tester.enterText(find.byType(TextField), '100');
      
      // Choose heads
      await tester.tap(find.byType(RadioButton).first);
      
      // Place bet
      await tester.tap(find.byType(ElevatedButton));
      await tester.pumpAndSettle();
      
      // Verify result displayed
      expect(find.text('You Won!'), findsWidgets);
      expect(find.byType(ResultCard), findsOneWidget);
    });
  });
}
```

---

## Test Coverage Report

```bash
# Run with coverage
npm test -- --coverage

# Expected output:
# ─────────────────────────────────────────────────────
# File           | % Stmts | % Branch | % Funcs | % Lines |
# ─────────────────────────────────────────────────────
# authService    |  95.2  |  92.3    |  96.0   |  95.1   |
# gameService    |  89.4  |  85.2    |  90.0   |  88.9   |
# walletService  |  92.1  |  88.5    |  93.0   |  91.8   |
# bonusService   |  87.3  |  84.1    |  88.0   |  86.9   |
# randomizer     |  98.5  |  97.2    |  99.0   |  98.4   |
# validators     |  94.2  |  91.0    |  95.0   |  93.8   |
# ─────────────────────────────────────────────────────
# Total          |  92.8  |  89.7    |  93.5   |  92.5   |
# ─────────────────────────────────────────────────────
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:12
        env:
          POSTGRES_PASSWORD: postgres
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: 16
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run integration tests
        run: npm run test:integration
      
      - name: Upload coverage
        uses: codecov/codecov-action@v2
        with:
          files: ./coverage/coverage-final.json
```

---

## Testing Checklist

### Before Release

- [ ] All unit tests passing (>90% coverage)
- [ ] All integration tests passing
- [ ] E2E tests passing on both platforms
- [ ] Performance benchmarks met
- [ ] Security audit completed
- [ ] Database migrations tested
- [ ] Error handling verified
- [ ] Rate limiting tested
- [ ] Cache invalidation working
- [ ] Rollback procedure documented

---

## Performance Testing

### Load Testing

```bash
# Using Apache JMeter or k6
# Simulate 1000 concurrent users
# Expected: <200ms response time at p95
```

### Database Performance

```sql
EXPLAIN ANALYZE
SELECT * FROM game_results
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 50;
```

---

## Bug Reporting Template

```markdown
## Bug Report

**Title:** [Clear title]

**Environment:**
- Backend Version: 
- Flutter Version:
- OS:

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Result:**

**Actual Result:**

**Error Logs:**
```

**Screenshots/Videos:**
```
