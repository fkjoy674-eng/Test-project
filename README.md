# Casino EDU App - Complete Project

## 🎰 Welcome to Casino Educational App

A comprehensive full-stack casino simulation application built for **educational purposes only** using virtual coins with no real-money gambling.

### ⚠️ Educational Disclaimer

✅ **Educational Use**: Learn full-stack development, game mechanics, and probability
❌ **No Real Money**: All transactions use virtual coins only
❌ **No Gambling**: No real-money deposits, withdrawals, or prizes
✅ **Learning Focus**: Understanding architecture, security, and game development

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- Flutter SDK
- PostgreSQL 12+
- Docker & Docker Compose (optional)

### Option 1: Docker Compose (Recommended)

```bash
# Clone and navigate
git clone <repo>
cd casino-edu-app

# Start all services
docker-compose up -d

# Verify services
# - Backend: http://localhost:3000
# - PostgreSQL: localhost:5432
# - pgAdmin: http://localhost:5050
# - Redis: localhost:6379
```

### Option 2: Local Setup

#### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run migrate
npm run dev
```

#### Frontend
```bash
cd frontend
flutter pub get
flutter run
```

---

## 📁 Project Structure

```
casino-edu-app/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── middleware/     # Express middleware
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── validators/     # Input validation
│   │   ├── routes/         # API routes
│   │   ├── database/       # DB migrations
│   │   ├── utils/          # Helpers
│   │   └── server.js       # Entry point
│   ├── tests/              # Test suites
│   ├── package.json
│   └── README.md
│
├── frontend/                # Flutter Mobile App
│   ├── lib/
│   │   ├── main.dart       # Entry point
│   │   ├── models/         # Data models
│   │   ├── views/          # Screens/Pages
│   │   ├── viewmodels/     # MVVM ViewModels
│   │   ├── services/       # API services
│   │   ├── providers/      # State management
│   │   ├── widgets/        # Reusable widgets
│   │   └── assets/         # Images, fonts, sounds
│   ├── test/               # Widget tests
│   ├── pubspec.yaml
│   └── README.md
│
├── docs/                    # Documentation
│   ├── API.md              # REST API spec
│   ├── DATABASE.md         # Database schema
│   ├── ARCHITECTURE.md     # Design decisions
│   └── TESTING.md          # Testing strategy
│
├── docker-compose.yml       # Docker orchestration
├── README.md                # This file
└── LICENSE
```

---

## 🎮 Features

### Games
- **Coin Flip** - 50/50 probability bet
- **Dice Roll** - Roll 1-6 with variable multiplier
- **Roulette** - European roulette wheel
- **Slot Machine** - 3-reel classic slots
- **Blackjack** - Play against AI dealer

### User Features
- User registration & JWT authentication
- Virtual wallet (1000 starting coins)
- Daily bonus rewards (100 coins)
- Player statistics & history
- Leaderboard (Top 100 players)
- Achievement system (8+ achievements)
- Settings (sound, theme, language)
- Dark theme with modern animations

---

## 📊 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|----------|
| **Frontend** | Flutter/Dart | Cross-platform mobile |
| **Backend** | Node.js/Express | REST API |
| **Database** | PostgreSQL | Data storage |
| **Cache** | Redis | Session/data caching |
| **Auth** | JWT | Token-based auth |
| **Validation** | Joi | Input validation |
| **Security** | Helmet, CORS | Security headers |
| **Testing** | Jest, Flutter Test | Unit/Integration tests |
| **Deployment** | Docker | Containerization |

---

## 🔐 Security Features

✅ JWT authentication with expiration
✅ Password hashing with bcrypt
✅ Input validation with Joi schemas
✅ Rate limiting (100 req/15min)
✅ CORS protection
✅ SQL injection prevention
✅ XSS protection (Helmet)
✅ Secure random number generation
✅ HTTPS ready

---

## 📚 API Documentation

See [`docs/API.md`](docs/API.md) for complete API reference including:
- Authentication endpoints
- Game endpoints with examples
- Wallet management
- Daily bonuses
- Leaderboard
- Achievements
- cURL examples

---

## 💾 Database Schema

See [`docs/DATABASE.md`](docs/DATABASE.md) for schema details including:
- Table definitions
- Relationships
- Indexes & constraints
- Query examples
- Maintenance guidelines

---

## 🏗️ Architecture

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for:
- System design
- Layer separation (MVVM + Clean)
- Data flow diagrams
- Design patterns
- Performance optimization
- Scalability roadmap

---

## 🧪 Testing

See [`docs/TESTING.md`](docs/TESTING.md) for:
- Unit test examples
- Integration tests
- E2E test strategy
- Coverage reports
- CI/CD pipeline
- Performance testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

---

## 🎮 Game Rules

### Coin Flip
- **Bet**: Any amount (min: 10, max: 5000)
- **Odds**: 50/50
- **Payout**: 2x bet on win

### Dice Roll
- **Bet**: Any amount
- **Result**: 1-6
- **Payout**: Result multiplier (1=lose, 2-6=2-6x)

### Roulette
- **Wheel**: 0-36 (European)
- **Number bet**: 36x payout
- **Red/Black**: 2x payout
- **Odd/Even**: 2x payout

### Slot Machine
- **Reels**: 3 × 7 symbols
- **Jackpot**: All 3 match (1000x)
- **Win**: 2 match (2x)
- **Symbols**: 🍒 🍌 🍊 🔔 💎 🎰 🏆

### Blackjack
- **Opponent**: AI dealer
- **Win**: 1.5x bet
- **Lose**: 0x bet

---

## 🏆 Achievements

| Icon | Achievement | Requirement | Points |
|------|-------------|-------------|--------|
| 🎮 | First Bet | Play first game | 10 |
| 💰 | Coin Collector | 10,000 total coins | 50 |
| 🍀 | Lucky Winner | 5-game winning streak | 75 |
| 🎰 | High Roller | Place 1,000 coin bet | 100 |
| 🎴 | Blackjack Master | 10 blackjack wins | 150 |
| 🎲 | Jackpot! | Hit slot machine jackpot | 200 |
| 📅 | Daily Devotee | 7-day bonus claim streak | 50 |
| 🎡 | Roulette Lucky | 5 roulette wins | 75 |

---

## 📱 API Endpoints

### Authentication
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login user
GET    /api/auth/profile           Get user profile
```

### Games
```
POST   /api/games/coin-flip        Play coin flip
POST   /api/games/dice-roll        Play dice roll
POST   /api/games/roulette         Play roulette
POST   /api/games/slot-machine     Play slot machine
POST   /api/games/blackjack        Play blackjack
GET    /api/games/history          Get game history
```

### Wallet
```
GET    /api/wallet/balance         Get wallet balance
GET    /api/wallet/stats           Get statistics
```

### Bonus
```
POST   /api/bonus/claim            Claim daily bonus
GET    /api/bonus/status           Get bonus status
GET    /api/bonus/history          Get claim history
```

### Leaderboard
```
GET    /api/leaderboard/top        Top players by coins
GET    /api/leaderboard/rank       User's rank
GET    /api/leaderboard/full       Full leaderboard
```

### Achievements
```
GET    /api/achievements           Get user achievements
GET    /api/achievements/points    Get total points
```

---

## 🔧 Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=casino_edu_db
DB_USER=postgres
DB_PASSWORD=password123
DB_SSL=false

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRY=7d

# Game Config
INITIAL_COINS=1000
DAILY_BONUS_COINS=100
MIN_BET=10
MAX_BET=5000

# Security
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:8080
```

---

## 📊 Performance

- Database connection pooling (20 max)
- Query optimization with indexes
- Response gzip compression
- JWT token caching
- Leaderboard cache refresh (5 min)
- Rate limiting (100 req/15 min)
- Average response time: <100ms

---

## 🚀 Deployment

### Docker
```bash
docker-compose up -d --build
```

### Kubernetes
```bash
kubectl apply -f k8s/
```

### Cloud Platforms
- AWS: Elastic Beanstalk + RDS
- GCP: App Engine + Cloud SQL
- Azure: App Service + SQL Database

---

## 📈 Monitoring

### Logs
- Application logs in `logs/` directory
- Database slow queries logged
- Error tracking with stack traces

### Metrics
- Response time tracking
- Error rate monitoring
- User activity analytics
- Game statistics dashboard

---

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m 'feat: add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Create Pull Request
5. Ensure all tests pass and coverage >80%

---

## 📝 Code Standards

- **JavaScript**: ESLint + Prettier
- **Dart**: dartfmt + analysis_options.yaml
- **Comments**: Comprehensive JSDoc/Dart doc
- **Testing**: Jest (backend), Flutter Test (frontend)
- **Documentation**: Markdown in `docs/`

---

## 📄 License

Educational Use Only - All Rights Reserved

This project is designed for learning and educational purposes. Unauthorized use for commercial gambling is strictly prohibited.

---

## 🆘 Support

### Documentation
- Backend: `/backend/README.md`
- Frontend: `/frontend/README.md`
- API: `/docs/API.md`
- Database: `/docs/DATABASE.md`
- Architecture: `/docs/ARCHITECTURE.md`
- Testing: `/docs/TESTING.md`

### Common Issues

**Database connection failed**
```bash
# Verify PostgreSQL is running
sudo systemctl status postgresql

# Check credentials in .env
# Run migrations
npm run migrate
```

**Port already in use**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

**Flutter build fails**
```bash
cd frontend
flutter clean
flutter pub get
flutter run
```

---

## 🎓 Learning Resources

### Backend
- [Express.js Guide](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
- [RESTful API Design](https://restfulapi.net/)

### Frontend
- [Flutter Documentation](https://flutter.dev/docs)
- [MVVM Pattern](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93viewmodel)
- [Provider Package](https://pub.dev/packages/provider)
- [Material Design](https://material.io/design)

### General
- [Security Best Practices](https://owasp.org/)
- [Game Development](https://gamedev.stackexchange.com/)
- [Full-Stack Development](https://www.coursera.org/specializations/full-stack)

---

## 🎉 Acknowledgments

Built for educational purposes to demonstrate:
- Full-stack web application development
- Database design and optimization
- Secure authentication & authorization
- RESTful API architecture
- Mobile app development with Flutter
- Game mechanics and probability
- Clean code practices
- Comprehensive testing strategies

---

**Last Updated**: July 2024
**Version**: 1.0.0
**Status**: ✅ Production Ready
