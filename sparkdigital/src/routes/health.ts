/**
 * Health Check Endpoint
 * 
 * Provides system health status for monitoring and deployment verification
 * 
 * Feature: sparkdigital-website, Task 13.3: Health Check Endpoint
 */

import { createFileRoute } from "@tanstack/react-router";

// System health checks
async function checkDatabase(): Promise<{ status: 'healthy' | 'unhealthy'; latency?: number }> {
  try {
    const start = Date.now();
    // In a real implementation, this would check database connectivity
    // For now, we'll simulate a database check
    await new Promise(resolve => setTimeout(resolve, 10));
    const latency = Date.now() - start;
    
    return { status: 'healthy', latency };
  } catch (error) {
    console.error('Database health check failed:', error);
    return { status: 'unhealthy' };
  }
}

async function checkExternalServices(): Promise<{ status: 'healthy' | 'unhealthy'; services: Record<string, any> }> {
  const services: Record<string, any> = {};
  
  try {
    // Check critical external services
    const checks = [
      { name: 'metrics-api', url: '/api/metrics' },
      { name: 'contact-api', url: '/api/contact' },
      { name: 'newsletter-api', url: '/api/newsletter' },
    ];
    
    for (const check of checks) {
      try {
        const start = Date.now();
        const response = await fetch(check.url, { method: 'HEAD' });
        const latency = Date.now() - start;
        
        services[check.name] = {
          status: response.ok ? 'healthy' : 'unhealthy',
          latency,
          statusCode: response.status,
        };
      } catch (error) {
        services[check.name] = {
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }
    
    const allHealthy = Object.values(services).every(service => service.status === 'healthy');
    return { status: allHealthy ? 'healthy' : 'unhealthy', services };
  } catch (error) {
    console.error('External services health check failed:', error);
    return { status: 'unhealthy', services };
  }
}

function getSystemInfo() {
  return {
    timestamp: new Date().toISOString(),
    uptime: process.uptime ? Math.floor(process.uptime()) : 0,
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    memory: process.memoryUsage ? {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      external: Math.round(process.memoryUsage().external / 1024 / 1024),
    } : undefined,
  };
}

export const Route = createFileRoute("/health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const detailed = url.searchParams.get('detailed') === 'true';
          
          // Basic health check
          const systemInfo = getSystemInfo();
          
          if (!detailed) {
            // Simple health check for load balancers
            return new Response(
              JSON.stringify({
                status: 'healthy',
                timestamp: systemInfo.timestamp,
                version: systemInfo.version,
              }),
              {
                status: 200,
                headers: {
                  'Content-Type': 'application/json',
                  'Cache-Control': 'no-cache, no-store, must-revalidate',
                },
              }
            );
          }
          
          // Detailed health check
          const [databaseHealth, servicesHealth] = await Promise.all([
            checkDatabase(),
            checkExternalServices(),
          ]);
          
          const overallStatus = 
            databaseHealth.status === 'healthy' && servicesHealth.status === 'healthy'
              ? 'healthy'
              : 'unhealthy';
          
          const healthData = {
            status: overallStatus,
            timestamp: systemInfo.timestamp,
            version: systemInfo.version,
            environment: systemInfo.environment,
            uptime: systemInfo.uptime,
            memory: systemInfo.memory,
            checks: {
              database: databaseHealth,
              services: servicesHealth,
            },
          };
          
          const statusCode = overallStatus === 'healthy' ? 200 : 503;
          
          return new Response(
            JSON.stringify(healthData, null, 2),
            {
              status: statusCode,
              headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
              },
            }
          );
          
        } catch (error) {
          console.error('Health check failed:', error);
          
          return new Response(
            JSON.stringify({
              status: 'unhealthy',
              timestamp: new Date().toISOString(),
              error: error instanceof Error ? error.message : 'Unknown error',
            }),
            {
              status: 503,
              headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
              },
            }
          );
        }
      },
    },
  },
});