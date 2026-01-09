/**
 * Responsive design utilities for the SparkDigital website
 * Provides breakpoint management, responsive utilities, and mobile-friendly interactions
 */

import { useEffect, useState } from 'react';

/**
 * Standard breakpoints following Tailwind CSS conventions
 */
export const breakpoints = {
  xs: 320,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/**
 * Hook to detect current breakpoint
 */
export function useBreakpoint() {
  const [currentBreakpoint, setCurrentBreakpoint] = useState<Breakpoint>('xs');

  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      
      if (width >= breakpoints['2xl']) {
        setCurrentBreakpoint('2xl');
      } else if (width >= breakpoints.xl) {
        setCurrentBreakpoint('xl');
      } else if (width >= breakpoints.lg) {
        setCurrentBreakpoint('lg');
      } else if (width >= breakpoints.md) {
        setCurrentBreakpoint('md');
      } else if (width >= breakpoints.sm) {
        setCurrentBreakpoint('sm');
      } else {
        setCurrentBreakpoint('xs');
      }
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  return currentBreakpoint;
}

/**
 * Hook to check if current viewport matches a breakpoint condition
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

/**
 * Predefined media queries for common breakpoints
 */
export const mediaQueries = {
  isMobile: '(max-width: 767px)',
  isTablet: '(min-width: 768px) and (max-width: 1023px)',
  isDesktop: '(min-width: 1024px)',
  isSmallScreen: '(max-width: 639px)',
  isMediumScreen: '(min-width: 640px) and (max-width: 1023px)',
  isLargeScreen: '(min-width: 1024px)',
  prefersReducedMotion: '(prefers-reduced-motion: reduce)',
  prefersHighContrast: '(prefers-contrast: high)',
  isDarkMode: '(prefers-color-scheme: dark)',
} as const;

/**
 * Hook for mobile-first responsive behavior
 */
export function useResponsive() {
  const isMobile = useMediaQuery(mediaQueries.isMobile);
  const isTablet = useMediaQuery(mediaQueries.isTablet);
  const isDesktop = useMediaQuery(mediaQueries.isDesktop);
  const isSmallScreen = useMediaQuery(mediaQueries.isSmallScreen);
  const prefersReducedMotion = useMediaQuery(mediaQueries.prefersReducedMotion);

  return {
    isMobile,
    isTablet,
    isDesktop,
    isSmallScreen,
    prefersReducedMotion,
    // Convenience getters
    isMobileOrTablet: isMobile || isTablet,
    isTabletOrDesktop: isTablet || isDesktop,
  };
}

/**
 * Responsive container classes generator
 */
export function getResponsiveContainer(
  size: 'sm' | 'md' | 'lg' | 'xl' | 'full' = 'lg'
): string {
  const baseClasses = 'mx-auto px-4 sm:px-6 lg:px-8';
  
  const maxWidths = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-none',
  };

  return `${baseClasses} ${maxWidths[size]}`;
}

/**
 * Responsive grid classes generator
 */
export function getResponsiveGrid(
  columns: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  }
): string {
  const classes: string[] = ['grid', 'gap-4'];
  
  if (columns.xs) classes.push(`grid-cols-${columns.xs}`);
  if (columns.sm) classes.push(`sm:grid-cols-${columns.sm}`);
  if (columns.md) classes.push(`md:grid-cols-${columns.md}`);
  if (columns.lg) classes.push(`lg:grid-cols-${columns.lg}`);
  if (columns.xl) classes.push(`xl:grid-cols-${columns.xl}`);
  
  return classes.join(' ');
}

/**
 * Responsive spacing classes generator
 */
export function getResponsiveSpacing(
  spacing: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
  },
  property: 'p' | 'm' | 'px' | 'py' | 'mx' | 'my' | 'pt' | 'pb' | 'pl' | 'pr' | 'mt' | 'mb' | 'ml' | 'mr' = 'p'
): string {
  const classes: string[] = [];
  
  if (spacing.xs) classes.push(`${property}-${spacing.xs}`);
  if (spacing.sm) classes.push(`sm:${property}-${spacing.sm}`);
  if (spacing.md) classes.push(`md:${property}-${spacing.md}`);
  if (spacing.lg) classes.push(`lg:${property}-${spacing.lg}`);
  if (spacing.xl) classes.push(`xl:${property}-${spacing.xl}`);
  
  return classes.join(' ');
}

/**
 * Touch-friendly interaction utilities
 */
export const touchFriendly = {
  // Minimum touch target size (44px x 44px)
  minTouchTarget: 'min-h-[44px] min-w-[44px]',
  
  // Touch-friendly button padding
  buttonPadding: 'px-4 py-3 sm:px-3 sm:py-2',
  
  // Touch-friendly spacing
  touchSpacing: 'gap-3 sm:gap-2',
  
  // Hover states only on non-touch devices
  hoverOnly: 'hover:bg-accent/40 @media (hover: hover)',
} as const;

/**
 * Responsive typography utilities
 */
export function getResponsiveText(
  sizes: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
  }
): string {
  const classes: string[] = [];
  
  if (sizes.xs) classes.push(`text-${sizes.xs}`);
  if (sizes.sm) classes.push(`sm:text-${sizes.sm}`);
  if (sizes.md) classes.push(`md:text-${sizes.md}`);
  if (sizes.lg) classes.push(`lg:text-${sizes.lg}`);
  if (sizes.xl) classes.push(`xl:text-${sizes.xl}`);
  
  return classes.join(' ');
}

/**
 * Viewport height utilities for mobile browsers
 */
export const viewportHeight = {
  // Use svh (small viewport height) for mobile compatibility
  fullScreen: 'min-h-svh',
  
  // Dynamic viewport height that adjusts for mobile browsers
  dynamicFull: 'min-h-[100dvh]',
  
  // Safe area for mobile devices with notches
  safeArea: 'min-h-[calc(100vh-env(safe-area-inset-top)-env(safe-area-inset-bottom))]',
} as const;

/**
 * Mobile-specific interaction patterns
 */
export const mobilePatterns = {
  // Swipe-friendly horizontal scroll
  horizontalScroll: 'overflow-x-auto scrollbar-hide snap-x snap-mandatory',
  
  // Mobile-friendly card spacing
  cardSpacing: 'gap-4 sm:gap-6',
  
  // Mobile navigation patterns
  mobileNav: 'fixed inset-x-0 bottom-0 z-50 sm:relative sm:inset-auto',
  
  // Mobile-first flex patterns
  stackOnMobile: 'flex flex-col sm:flex-row',
  
  // Mobile-friendly form layouts
  formLayout: 'space-y-4 sm:space-y-6',
} as const;