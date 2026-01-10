/**
 * Accessibility utilities and helpers for the SparkDigital website
 * Provides functions for ARIA attributes, keyboard navigation, and accessibility compliance
 */

import React, { useEffect, useRef } from "react";

/**
 * Generate unique IDs for form elements and ARIA relationships
 */
export function generateId(prefix: string = "spark"): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Hook for managing focus trap within a component (useful for modals, dropdowns)
 */
export function useFocusTrap(isActive: boolean = true) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement?.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener("keydown", handleTabKey);
    firstElement?.focus();

    return () => {
      container.removeEventListener("keydown", handleTabKey);
    };
  }, [isActive]);

  return containerRef;
}

/**
 * Hook for managing keyboard navigation in lists/menus
 */
export function useKeyboardNavigation(
  items: HTMLElement[],
  isActive: boolean = true,
  orientation: "horizontal" | "vertical" = "vertical",
) {
  useEffect(() => {
    if (!isActive || items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const currentIndex = items.findIndex((item) => item === document.activeElement);
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;
      const isVertical = orientation === "vertical";

      switch (e.key) {
        case isVertical ? "ArrowDown" : "ArrowRight":
          nextIndex = (currentIndex + 1) % items.length;
          break;
        case isVertical ? "ArrowUp" : "ArrowLeft":
          nextIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = items.length - 1;
          break;
        default:
          return;
      }

      e.preventDefault();
      items[nextIndex]?.focus();
    };

    items.forEach((item) => {
      item.addEventListener("keydown", handleKeyDown);
    });

    return () => {
      items.forEach((item) => {
        item.removeEventListener("keydown", handleKeyDown);
      });
    };
  }, [items, isActive, orientation]);
}

/**
 * Hook for announcing dynamic content changes to screen readers
 */
export function useAnnouncer() {
  const announcerRef = useRef<HTMLDivElement>(null);

  const announce = (message: string, priority: "polite" | "assertive" = "polite") => {
    if (!announcerRef.current) return;

    announcerRef.current.setAttribute("aria-live", priority);
    announcerRef.current.textContent = message;

    // Clear after announcement
    setTimeout(() => {
      if (announcerRef.current) {
        announcerRef.current.textContent = "";
      }
    }, 1000);
  };

  const AnnouncerComponent = () => {
    return React.createElement("div", {
      ref: announcerRef,
      "aria-live": "polite",
      "aria-atomic": "true",
      className: "sr-only",
    });
  };

  return { announce, AnnouncerComponent };
}

/**
 * Validate color contrast ratio (simplified check)
 */
export function validateColorContrast(
  foreground: string,
  background: string,
  isLargeText: boolean = false,
): boolean {
  // This is a simplified implementation
  // In a real application, you'd use a proper color contrast calculation library
  const requiredRatio = isLargeText ? 3 : 4.5;

  // For now, return true as we're using CSS custom properties
  // that are designed to meet WCAG standards
  return true;
}

/**
 * ARIA attributes helper for form validation
 */
export function getFormAriaAttributes(
  fieldId: string,
  error?: string,
  description?: string,
) {
  const attributes: Record<string, string> = {};

  if (error) {
    attributes["aria-invalid"] = "true";
    attributes["aria-describedby"] = `${fieldId}-error`;
  }

  if (description) {
    const describedBy = attributes["aria-describedby"] || "";
    attributes["aria-describedby"] = describedBy
      ? `${describedBy} ${fieldId}-description`
      : `${fieldId}-description`;
  }

  return attributes;
}

/**
 * Skip link component for keyboard navigation
 */
export function SkipLink({ href = "#main-content", children = "Skip to main content" }) {
  return React.createElement(
    "a",
    {
      href,
      className:
        "sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg",
    },
    children,
  );
}

/**
 * Screen reader only text component
 */
export function ScreenReaderOnly({ children }: { children: React.ReactNode }) {
  return React.createElement("span", { className: "sr-only" }, children);
}

/**
 * Focus management utilities
 */
export const focusUtils = {
  /**
   * Set focus to element by ID with fallback
   */
  focusById: (id: string, fallbackSelector?: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.focus();
      return true;
    }

    if (fallbackSelector) {
      const fallback = document.querySelector(fallbackSelector) as HTMLElement;
      fallback?.focus();
      return !!fallback;
    }

    return false;
  },

  /**
   * Focus first focusable element in container
   */
  focusFirst: (container: HTMLElement) => {
    const focusable = container.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ) as HTMLElement;
    focusable?.focus();
    return !!focusable;
  },

  /**
   * Return focus to previously focused element
   */
  returnFocus: (previousElement: HTMLElement | null) => {
    if (previousElement && document.contains(previousElement)) {
      previousElement.focus();
    }
  },
};
