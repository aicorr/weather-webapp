#!/bin/bash
set -e

echo "🌤️  Deploying Weather Dashboard..."

# Configuration
CONTAINER_NAME="weather-dashboard"
IMAGE_NAME="ghcr.io/aicorr/weather-dashboard:latest"
COMPOSE_FILE="docker-compose.prod.yml"

# Check if running as root or with sudo
if [ "$EUID" -eq 0 ]; then
  echo "⚠️  Running as root. Consider using a non-root user with docker group."
fi

# Pull latest image
echo "📦 Pulling latest image..."
docker pull $IMAGE_NAME

# Stop and remove existing container
echo "🛑 Stopping existing container..."
docker compose -f $COMPOSE_FILE down || true

# Start new container
echo "🚀 Starting new container..."
docker compose -f $COMPOSE_FILE up -d

# Wait for health check
echo "⏳ Waiting for health check..."
sleep 10

# Verify deployment
if docker ps | grep -q $CONTAINER_NAME; then
  echo "✅ Deployment successful!"
  echo "🌍 Weather Dashboard is running"
  echo "📊 Health check: curl http://localhost:8247/health"
else
  echo "❌ Deployment failed!"
  echo "📋 Checking logs..."
  docker-compose -f $COMPOSE_FILE logs
  exit 1
fi

# Cleanup old images
echo "🧹 Cleaning up old images..."
docker image prune -f

echo "🎉 Deployment complete!"