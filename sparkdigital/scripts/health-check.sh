#!/bin/sh

# Docker Health Check Script
# 
# Simple health check for Docker container
# 
# Feature: sparkdigital-website, Task 13.3: Docker Health Check

set -e

# Configuration
HEALTH_URL="http://localhost:${PORT:-3000}/health"
TIMEOUT=10

# Perform health check
if command -v curl >/dev/null 2>&1; then
    # Use curl if available
    curl -f -s --max-time $TIMEOUT "$HEALTH_URL" > /dev/null
elif command -v wget >/dev/null 2>&1; then
    # Use wget as fallback
    wget -q -T $TIMEOUT -O /dev/null "$HEALTH_URL"
else
    # Use nc (netcat) as last resort
    nc -z localhost ${PORT:-3000}
fi

exit $?