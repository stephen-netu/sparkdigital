/**
 * Production Configuration
 * 
 * Optimized build settings for production deployment
 * Includes performance optimizations, caching strategies, and monitoring
 * 
 * Feature: sparkdigital-website, Task 13.3: Production Configuration
 */

export default {
  // Build optimizations
  build: {
    // Enable minification and compression
    minify: true,
    sourcemap: false,
    
    // Bundle splitting for optimal loading
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-tanstack': ['@tanstack/react-query', '@tanstack/react-router'],
          'vendor-ui': ['framer-motion', 'lucide-react'],
          
          // Feature chunks
          'blog': ['~/routes/blog/index.tsx', '~/routes/blog/$slug.tsx'],
          'forms': ['~/routes/contact.tsx', '~/components/newsletter-form.tsx'],
        },
        
        // Optimize chunk names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    
    // Asset optimization
    assetsInlineLimit: 4096, // 4KB inline limit
    cssCodeSplit: true,
    
    // Target modern browsers for smaller bundles
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
  },
  
  // Performance optimizations
  performance: {
    // Bundle size limits
    maxAssetSize: 500000, // 500KB
    maxEntrypointSize: 500000, // 500KB
    
    // Preload critical resources
    preload: [
      '/fonts/inter-var.woff2',
      '/api/metrics',
    ],
    
    // Prefetch non-critical resources
    prefetch: [
      '/blog',
      '/services',
      '/about',
    ],
  },
  
  // Caching strategies
  caching: {
    // Static assets - long-term caching
    staticAssets: {
      maxAge: 31536000, // 1 year
      immutable: true,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Vary': 'Accept-Encoding',
      },
    },
    
    // HTML pages - short-term caching with revalidation
    pages: {
      maxAge: 3600, // 1 hour
      staleWhileRevalidate: 86400, // 24 hours
      headers: {
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'Vary': 'Accept-Encoding',
      },
    },
    
    // API responses - medium-term caching
    api: {
      maxAge: 300, // 5 minutes
      staleWhileRevalidate: 3600, // 1 hour
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        'Vary': 'Accept-Encoding',
      },
    },
  },
  
  // CDN configuration
  cdn: {
    // Asset domains
    domains: {
      static: 'https://cdn.sparkdigital.ai',
      images: 'https://images.sparkdigital.ai',
      fonts: 'https://fonts.sparkdigital.ai',
    },
    
    // Optimization settings
    imageOptimization: {
      formats: ['webp', 'avif', 'jpg'],
      quality: 85,
      progressive: true,
      responsive: true,
    },
    
    // Compression
    compression: {
      gzip: true,
      brotli: true,
      level: 6,
    },
  },
  
  // Security headers
  security: {
    headers: {
      // Content Security Policy
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self' https://api.sparkdigital.ai",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; '),
      
      // Security headers
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      
      // HSTS
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    },
  },
  
  // Monitoring and analytics
  monitoring: {
    // Performance monitoring
    webVitals: {
      enabled: true,
      endpoint: '/api/analytics/web-vitals',
      sampleRate: 0.1, // 10% sampling
    },
    
    // Error tracking
    errorTracking: {
      enabled: true,
      endpoint: '/api/analytics/errors',
      ignoreErrors: [
        'ResizeObserver loop limit exceeded',
        'Non-Error promise rejection captured',
      ],
    },
    
    // User analytics
    analytics: {
      enabled: true,
      trackingId: process.env.GA_TRACKING_ID,
      anonymizeIp: true,
      respectDNT: true,
    },
  },
  
  // Environment-specific settings
  environments: {
    production: {
      apiUrl: 'https://api.sparkdigital.ai',
      cdnUrl: 'https://cdn.sparkdigital.ai',
      logLevel: 'error',
      debugMode: false,
    },
    
    staging: {
      apiUrl: 'https://staging-api.sparkdigital.ai',
      cdnUrl: 'https://staging-cdn.sparkdigital.ai',
      logLevel: 'warn',
      debugMode: true,
    },
    
    development: {
      apiUrl: 'http://localhost:3000',
      cdnUrl: 'http://localhost:3000',
      logLevel: 'debug',
      debugMode: true,
    },
  },
  
  // SEO optimizations
  seo: {
    // Sitemap generation
    sitemap: {
      enabled: true,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: true,
    },
    
    // Robots.txt
    robots: {
      enabled: true,
      rules: [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin/',
        'Sitemap: https://sparkdigital.ai/sitemap.xml',
      ],
    },
    
    // Meta tag optimization
    metaTags: {
      defaultImage: '/og-default.jpg',
      twitterSite: '@sparkdigital',
      fbAppId: process.env.FB_APP_ID,
    },
  },
  
  // Deployment settings
  deployment: {
    // Build commands
    buildCommand: 'npm run build',
    outputDir: 'dist',
    
    // Environment variables
    env: {
      NODE_ENV: 'production',
      VITE_API_URL: 'https://api.sparkdigital.ai',
      VITE_CDN_URL: 'https://cdn.sparkdigital.ai',
    },
    
    // Health checks
    healthCheck: {
      path: '/health',
      timeout: 30000,
      retries: 3,
    },
    
    // Rollback strategy
    rollback: {
      enabled: true,
      keepVersions: 5,
      autoRollback: true,
      healthCheckFails: 3,
    },
  },
}