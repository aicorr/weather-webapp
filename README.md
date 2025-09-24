# Weather Dashboard 🌤️

A modern, containerized weather dashboard built with Node.js and Express, featuring real-time weather data and a complete DevOps pipeline.

## 🚀 Features

- **Real-time Weather Data** - Current conditions and 5-day forecasts
- **City Search** - Search weather by city name worldwide  
- **Temperature Units** - Toggle between Celsius and Fahrenheit
- **Responsive Design** - Works on desktop and mobile
- **Rate Limited API** - Prevents abuse and manages API quotas
- **Health Monitoring** - Built-in health checks and logging

## 🏗️ Architecture

```
Internet → Caddy (SSL/Reverse Proxy) → Weather App Container → OpenWeather API
```

## 🛠️ Technology Stack

- **Backend**: Node.js 18+ with Express.js
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **API**: OpenWeatherMap API
- **Containerization**: Docker
- **CI/CD**: GitHub Actions
- **Registry**: GitHub Container Registry (GHCR)
- **Reverse Proxy**: Caddy Server

## 📋 Prerequisites

- Docker & Docker Compose
- OpenWeatherMap API key (free at openweathermap.org)
- Domain with DNS access (for production)

## 🔧 Local Development

1. **Clone and setup:**
```bash
git clone https://github.com/aicorr/weather-dashboard.git
cd weather-dashboard
cp .env.example .env
```

2. **Get OpenWeather API key:**
   - Sign up at [openweathermap.org](https://openweathermap.org/api)
   - Add your key to `.env` file

3. **Install dependencies:**
```bash
npm install
```

4. **Run locally:**
```bash
npm run dev
# or with Docker
docker-compose up --build
```

Visit `http://localhost:3000`

## 🐳 Production Deployment

### 1. Server Setup

**Pull and run the latest image:**
```bash
# Create docker-compose.yml with GHCR image
docker-compose pull
docker-compose up -d
```

### 2. Caddy Configuration

**Add to your Caddyfile:**
```
weather.yourdomain.com {
    reverse_proxy weather-dashboard:3000
    encode gzip
}
```

**Reload Caddy:**
```bash
sudo systemctl reload caddy
```

### 3. Environment Variables

```bash
# Set on your server
export OPENWEATHER_API_KEY="your-api-key"
```

## 🔄 CI/CD Pipeline

The GitHub Actions workflow automatically:

1. **Tests** - Runs on every push/PR
2. **Builds** - Creates optimized Docker image
3. **Pushes** - Uploads to GitHub Container Registry
4. **Deploys** - Triggers production deployment

### Pipeline Triggers:
- **Push to main** → Full pipeline (test, build, deploy)
- **Pull request** → Test only
- **Manual trigger** → Available via GitHub UI

### Required Secrets:
```bash
OPENWEATHER_API_KEY    # Your OpenWeather API key
WEBHOOK_URL            # Deployment webhook endpoint
WEBHOOK_TOKEN          # Webhook authentication token
```

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Main dashboard interface |
| `GET` | `/api/weather/:city` | Get weather data for city |
| `GET` | `/api/forecast/:city` | Get 5-day forecast |
| `GET` | `/health` | Health check endpoint |
| `GET` | `/api/info` | Application information |

## 🔍 Monitoring

**Health Check:**
```bash
curl https://weather.yourdomain.com/health
```

**Docker Health Status:**
```bash
docker-compose ps
```

**Logs:**
```bash
docker-compose logs -f weather-app
```

## 🚀 Deployment Strategy

### Automated Deployment:
1. Push to `main` branch
2. GitHub Actions builds and pushes to GHCR
3. Webhook triggers server to pull latest image
4. Zero-downtime deployment with health checks

### Manual Deployment:
```bash
./deploy.sh
```

## 🔐 Security Features

- **Rate Limiting** - Prevents API abuse
- **Input Validation** - Sanitizes user input
- **Environment Variables** - Secure configuration
- **Non-root Container** - Security best practice
- **HTTPS Enforcement** - Via Caddy reverse proxy
- **Security Headers** - XSS, CSRF protection

## 🏷️ Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Runtime environment |
| `PORT` | `8247` | Application port |
| `OPENWEATHER_API_KEY` | - | Required API key |
| `LOG_LEVEL` | `info` | Logging verbosity |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Requests per window |

## 🧪 Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run lint          # Code linting
npm run lint:fix      # Fix linting issues
```

## 📈 Performance

- **Multi-stage Docker builds** - Smaller production images
- **Alpine Linux base** - Minimal attack surface
- **Gzip compression** - Via Caddy
- **API response caching** - Reduces external API calls
- **Rate limiting** - Protects against abuse

## 🔧 Troubleshooting

**Common Issues:**

1. **API Key Invalid:**
   ```bash
   # Check environment variable
   docker-compose exec weather-app printenv OPENWEATHER_API_KEY
   ```

2. **Container Won't Start:**
   ```bash
   # Check logs
   docker-compose logs weather-app
   ```

3. **Network Issues:**
   ```bash
   # Verify Caddy network
   docker network ls
   ```

## 🚦 Development Scripts

```bash
npm start           # Production server
npm run dev         # Development with nodemon  
npm test            # Test suite
npm run lint        # ESLint checks
npm run build       # Docker build
```
