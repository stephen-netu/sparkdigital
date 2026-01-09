#!/bin/bash

# Production Deployment Script
# 
# Automated deployment with health checks, rollback capability, and monitoring
# 
# Feature: sparkdigital-website, Task 13.3: Production Deployment

set -e  # Exit on any error

# Configuration
ENVIRONMENT=${1:-production}
VERSION=$(date +%Y%m%d-%H%M%S)
DEPLOY_DIR="/var/www/sparkdigital"
BACKUP_DIR="/var/backups/sparkdigital"
LOG_FILE="/var/log/sparkdigital-deploy.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Pre-deployment checks
pre_deployment_checks() {
    log "Starting pre-deployment checks..."
    
    # Check if required directories exist
    if [ ! -d "$DEPLOY_DIR" ]; then
        log "Creating deployment directory: $DEPLOY_DIR"
        sudo mkdir -p "$DEPLOY_DIR"
    fi
    
    if [ ! -d "$BACKUP_DIR" ]; then
        log "Creating backup directory: $BACKUP_DIR"
        sudo mkdir -p "$BACKUP_DIR"
    fi
    
    # Check disk space (require at least 1GB free)
    AVAILABLE_SPACE=$(df "$DEPLOY_DIR" | awk 'NR==2 {print $4}')
    if [ "$AVAILABLE_SPACE" -lt 1048576 ]; then
        error "Insufficient disk space. At least 1GB required."
    fi
    
    # Check if Node.js and npm are available
    if ! command -v node &> /dev/null; then
        error "Node.js is not installed"
    fi
    
    if ! command -v npm &> /dev/null; then
        error "npm is not installed"
    fi
    
    # Verify environment
    if [ "$ENVIRONMENT" != "production" ] && [ "$ENVIRONMENT" != "staging" ]; then
        error "Invalid environment: $ENVIRONMENT. Use 'production' or 'staging'"
    fi
    
    success "Pre-deployment checks passed"
}

# Build application
build_application() {
    log "Building application for $ENVIRONMENT..."
    
    # Install dependencies
    log "Installing dependencies..."
    npm ci --production=false
    
    # Run tests
    log "Running tests..."
    npm run test -- --run
    
    if [ $? -ne 0 ]; then
        error "Tests failed. Deployment aborted."
    fi
    
    # Build for production
    log "Building for production..."
    NODE_ENV=$ENVIRONMENT npm run build
    
    if [ $? -ne 0 ]; then
        error "Build failed. Deployment aborted."
    fi
    
    # Verify build output
    if [ ! -d "dist" ]; then
        error "Build output directory 'dist' not found"
    fi
    
    success "Application built successfully"
}

# Create backup
create_backup() {
    log "Creating backup of current deployment..."
    
    if [ -d "$DEPLOY_DIR/current" ]; then
        BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
        sudo cp -r "$DEPLOY_DIR/current" "$BACKUP_DIR/$BACKUP_NAME"
        
        # Keep only last 5 backups
        cd "$BACKUP_DIR"
        sudo ls -t | tail -n +6 | sudo xargs rm -rf
        
        success "Backup created: $BACKUP_NAME"
    else
        log "No existing deployment to backup"
    fi
}

# Deploy application
deploy_application() {
    log "Deploying application..."
    
    # Create versioned deployment directory
    DEPLOY_VERSION_DIR="$DEPLOY_DIR/releases/$VERSION"
    sudo mkdir -p "$DEPLOY_VERSION_DIR"
    
    # Copy build output
    sudo cp -r dist/* "$DEPLOY_VERSION_DIR/"
    
    # Copy additional files
    sudo cp package.json "$DEPLOY_VERSION_DIR/"
    sudo cp production.config.js "$DEPLOY_VERSION_DIR/"
    
    # Set permissions
    sudo chown -R www-data:www-data "$DEPLOY_VERSION_DIR"
    sudo chmod -R 755 "$DEPLOY_VERSION_DIR"
    
    # Update symlink to new version
    sudo rm -f "$DEPLOY_DIR/current"
    sudo ln -s "$DEPLOY_VERSION_DIR" "$DEPLOY_DIR/current"
    
    success "Application deployed to $DEPLOY_VERSION_DIR"
}

# Health check
health_check() {
    log "Performing health check..."
    
    # Wait for application to start
    sleep 5
    
    # Check if application is responding
    HEALTH_URL="http://localhost:3000/health"
    
    for i in {1..10}; do
        if curl -f -s "$HEALTH_URL" > /dev/null; then
            success "Health check passed"
            return 0
        fi
        
        log "Health check attempt $i failed, retrying in 5 seconds..."
        sleep 5
    done
    
    error "Health check failed after 10 attempts"
}

# Rollback function
rollback() {
    log "Rolling back deployment..."
    
    # Find previous version
    PREVIOUS_VERSION=$(ls -t "$DEPLOY_DIR/releases" | sed -n '2p')
    
    if [ -z "$PREVIOUS_VERSION" ]; then
        error "No previous version found for rollback"
    fi
    
    # Update symlink to previous version
    sudo rm -f "$DEPLOY_DIR/current"
    sudo ln -s "$DEPLOY_DIR/releases/$PREVIOUS_VERSION" "$DEPLOY_DIR/current"
    
    # Restart services
    restart_services
    
    success "Rolled back to version: $PREVIOUS_VERSION"
}

# Restart services
restart_services() {
    log "Restarting services..."
    
    # Restart web server (nginx)
    if command -v systemctl &> /dev/null; then
        sudo systemctl reload nginx
        success "Nginx reloaded"
    fi
    
    # Restart application server (if using PM2)
    if command -v pm2 &> /dev/null; then
        pm2 restart sparkdigital
        success "Application server restarted"
    fi
}

# Cleanup old releases
cleanup() {
    log "Cleaning up old releases..."
    
    cd "$DEPLOY_DIR/releases"
    
    # Keep only last 5 releases
    sudo ls -t | tail -n +6 | sudo xargs rm -rf
    
    success "Cleanup completed"
}

# Send deployment notification
send_notification() {
    local status=$1
    local message=$2
    
    log "Sending deployment notification..."
    
    # Send to Slack (if webhook URL is configured)
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"SparkDigital Deployment $status: $message\"}" \
            "$SLACK_WEBHOOK_URL"
    fi
    
    # Send email notification (if configured)
    if [ -n "$NOTIFICATION_EMAIL" ]; then
        echo "$message" | mail -s "SparkDigital Deployment $status" "$NOTIFICATION_EMAIL"
    fi
}

# Main deployment process
main() {
    log "Starting deployment process for environment: $ENVIRONMENT"
    
    # Trap errors and rollback if needed
    trap 'error "Deployment failed. Initiating rollback..."; rollback; send_notification "FAILED" "Deployment failed and rolled back"; exit 1' ERR
    
    # Run deployment steps
    pre_deployment_checks
    build_application
    create_backup
    deploy_application
    restart_services
    health_check
    cleanup
    
    success "Deployment completed successfully!"
    send_notification "SUCCESS" "Deployment completed successfully for version $VERSION"
    
    log "Deployment summary:"
    log "  Environment: $ENVIRONMENT"
    log "  Version: $VERSION"
    log "  Deploy Directory: $DEPLOY_DIR/current"
    log "  Backup Directory: $BACKUP_DIR"
}

# Script usage
usage() {
    echo "Usage: $0 [environment]"
    echo "  environment: production (default) or staging"
    echo ""
    echo "Examples:"
    echo "  $0                    # Deploy to production"
    echo "  $0 production         # Deploy to production"
    echo "  $0 staging           # Deploy to staging"
    echo ""
    echo "Environment variables:"
    echo "  SLACK_WEBHOOK_URL    # Slack notification webhook"
    echo "  NOTIFICATION_EMAIL   # Email for notifications"
}

# Handle script arguments
case "${1:-}" in
    -h|--help)
        usage
        exit 0
        ;;
    rollback)
        rollback
        exit 0
        ;;
    *)
        main
        ;;
esac