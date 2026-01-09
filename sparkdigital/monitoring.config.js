/**
 * Monitoring and Analytics Configuration
 * 
 * Comprehensive monitoring setup for performance tracking, error reporting,
 * and user analytics in production environment
 * 
 * Feature: sparkdigital-website, Task 13.3: Monitoring Configuration
 */

export default {
  // Performance monitoring
  performance: {
    // Core Web Vitals tracking
    webVitals: {
      enabled: true,
      endpoint: '/api/analytics/web-vitals',
      sampleRate: 0.1, // 10% of users
      
      // Thresholds for alerts
      thresholds: {
        LCP: 2500, // Largest Contentful Paint (ms)
        FID: 100,  // First Input Delay (ms)
        CLS: 0.1,  // Cumulative Layout Shift
        FCP: 1800, // First Contentful Paint (ms)
        TTFB: 600, // Time to First Byte (ms)
      },
      
      // Custom metrics
      customMetrics: [
        'api-response-time',
        'form-submission-time',
        'blog-load-time',
        'search-response-time',
      ],
    },
    
    // Resource timing
    resourceTiming: {
      enabled: true,
      sampleRate: 0.05, // 5% of users
      
      // Track specific resource types
      trackResources: [
        'script',
        'stylesheet',
        'image',
        'font',
        'fetch',
        'xmlhttprequest',
      ],
      
      // Performance budgets
      budgets: {
        'script': 500000,    // 500KB total JS
        'stylesheet': 100000, // 100KB total CSS
        'image': 2000000,    // 2MB total images
        'font': 200000,      // 200KB total fonts
      },
    },
    
    // Navigation timing
    navigationTiming: {
      enabled: true,
      sampleRate: 0.1,
      
      // Track navigation events
      events: [
        'navigationStart',
        'domContentLoadedEventEnd',
        'loadEventEnd',
        'domInteractive',
        'domComplete',
      ],
    },
  },
  
  // Error tracking and reporting
  errorTracking: {
    enabled: true,
    endpoint: '/api/analytics/errors',
    
    // Error filtering
    ignoreErrors: [
      // Browser-specific errors
      'ResizeObserver loop limit exceeded',
      'Non-Error promise rejection captured',
      'Script error.',
      
      // Network errors that are expected
      'NetworkError',
      'Failed to fetch',
      
      // Third-party script errors
      /^Script error\.?$/,
      /^Javascript error: Script error\.? on line 0$/,
    ],
    
    // Error categorization
    categories: {
      javascript: /^(TypeError|ReferenceError|SyntaxError)/,
      network: /^(NetworkError|Failed to fetch)/,
      security: /^(SecurityError|Blocked by CORS)/,
      performance: /^(QuotaExceededError|Memory)/,
    },
    
    // Context collection
    collectContext: {
      userAgent: true,
      url: true,
      timestamp: true,
      userId: false, // Privacy-conscious
      sessionId: true,
      buildVersion: true,
    },
    
    // Rate limiting
    rateLimit: {
      maxErrorsPerMinute: 10,
      maxErrorsPerSession: 50,
    },
  },
  
  // User analytics
  analytics: {
    // Google Analytics 4
    ga4: {
      enabled: true,
      measurementId: process.env.GA_MEASUREMENT_ID,
      
      // Privacy settings
      anonymizeIp: true,
      respectDNT: true, // Respect Do Not Track
      cookieConsent: true,
      
      // Custom events
      customEvents: [
        'contact_form_submit',
        'newsletter_signup',
        'blog_post_read',
        'service_inquiry',
        'case_study_view',
      ],
      
      // Enhanced ecommerce (for lead tracking)
      enhancedEcommerce: {
        enabled: true,
        trackLeads: true,
        leadValue: 100, // Estimated lead value
      },
    },
    
    // Custom analytics
    custom: {
      enabled: true,
      endpoint: '/api/analytics/events',
      
      // User journey tracking
      userJourney: {
        enabled: true,
        trackPageViews: true,
        trackClicks: true,
        trackFormInteractions: true,
        trackScrollDepth: true,
      },
      
      // A/B testing support
      abTesting: {
        enabled: true,
        experiments: [
          'hero_cta_text',
          'contact_form_layout',
          'pricing_display',
        ],
      },
      
      // Conversion tracking
      conversions: {
        contactForm: {
          event: 'contact_form_submit',
          value: 100,
        },
        newsletterSignup: {
          event: 'newsletter_signup',
          value: 25,
        },
        blogEngagement: {
          event: 'blog_post_complete',
          value: 10,
        },
      },
    },
  },
  
  // Real User Monitoring (RUM)
  rum: {
    enabled: true,
    sampleRate: 0.1,
    
    // Session recording (privacy-conscious)
    sessionRecording: {
      enabled: false, // Disabled for privacy
      sampleRate: 0.01,
      maskSensitiveData: true,
    },
    
    // User feedback collection
    feedback: {
      enabled: true,
      triggers: [
        'error_boundary',
        'slow_page_load',
        'form_validation_error',
      ],
    },
    
    // Heatmaps
    heatmaps: {
      enabled: false, // Can be enabled if needed
      pages: [
        '/',
        '/contact',
        '/services',
      ],
    },
  },
  
  // Server-side monitoring
  server: {
    // Application Performance Monitoring
    apm: {
      enabled: true,
      service: 'sparkdigital-website',
      environment: process.env.NODE_ENV || 'development',
      
      // Metrics collection
      metrics: [
        'http_requests_total',
        'http_request_duration',
        'memory_usage',
        'cpu_usage',
        'active_connections',
      ],
      
      // Distributed tracing
      tracing: {
        enabled: true,
        sampleRate: 0.1,
        includeHeaders: false, // Privacy
      },
    },
    
    // Health checks
    healthChecks: {
      enabled: true,
      interval: 30000, // 30 seconds
      
      checks: [
        {
          name: 'database',
          timeout: 5000,
          critical: true,
        },
        {
          name: 'external_apis',
          timeout: 10000,
          critical: false,
        },
        {
          name: 'memory_usage',
          threshold: 0.9, // 90% memory usage
          critical: true,
        },
      ],
    },
    
    // Log aggregation
    logging: {
      level: process.env.LOG_LEVEL || 'info',
      format: 'json',
      
      // Log shipping
      shipping: {
        enabled: true,
        endpoint: process.env.LOG_ENDPOINT,
        batchSize: 100,
        flushInterval: 5000,
      },
      
      // Structured logging
      structured: {
        enabled: true,
        includeContext: true,
        sanitizeData: true,
      },
    },
  },
  
  // Alerting configuration
  alerts: {
    // Performance alerts
    performance: {
      enabled: true,
      
      rules: [
        {
          name: 'high_response_time',
          condition: 'avg(http_request_duration) > 2000',
          severity: 'warning',
          duration: '5m',
        },
        {
          name: 'error_rate_spike',
          condition: 'rate(http_errors_total) > 0.05',
          severity: 'critical',
          duration: '2m',
        },
        {
          name: 'memory_usage_high',
          condition: 'memory_usage > 0.9',
          severity: 'warning',
          duration: '10m',
        },
      ],
    },
    
    // Business metrics alerts
    business: {
      enabled: true,
      
      rules: [
        {
          name: 'contact_form_drop',
          condition: 'rate(contact_form_starts) - rate(contact_form_submits) > 0.7',
          severity: 'warning',
          duration: '1h',
        },
        {
          name: 'newsletter_signup_drop',
          condition: 'rate(newsletter_signups) < 10/day',
          severity: 'info',
          duration: '1d',
        },
      ],
    },
    
    // Notification channels
    notifications: {
      email: {
        enabled: true,
        recipients: [process.env.ALERT_EMAIL],
        severity: ['critical', 'warning'],
      },
      
      slack: {
        enabled: true,
        webhook: process.env.SLACK_WEBHOOK_URL,
        channel: '#alerts',
        severity: ['critical'],
      },
      
      sms: {
        enabled: false,
        numbers: [],
        severity: ['critical'],
      },
    },
  },
  
  // Data retention and privacy
  dataRetention: {
    // Performance data
    performance: '90d',
    
    // Error logs
    errors: '30d',
    
    // User analytics
    analytics: '365d',
    
    // Server logs
    serverLogs: '30d',
    
    // Health check data
    healthChecks: '7d',
  },
  
  // Privacy compliance
  privacy: {
    // GDPR compliance
    gdpr: {
      enabled: true,
      consentRequired: true,
      dataProcessingBasis: 'legitimate_interest',
      retentionPeriod: '2y',
    },
    
    // Data anonymization
    anonymization: {
      enabled: true,
      
      // PII removal
      removePII: true,
      
      // IP address handling
      ipHandling: 'anonymize', // 'anonymize', 'hash', or 'remove'
      
      // User ID handling
      userIdHandling: 'hash',
    },
    
    // Cookie policy
    cookies: {
      essential: ['session', 'csrf'],
      analytics: ['_ga', '_gid'],
      marketing: [],
      
      // Consent management
      consentManagement: {
        enabled: true,
        defaultConsent: false,
        categories: ['essential', 'analytics', 'marketing'],
      },
    },
  },
};