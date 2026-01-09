import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { cn } from "~/lib/utils";
import { useFocusTrap } from "~/lib/accessibility";
import { useResponsive, touchFriendly } from "~/lib/responsive";
import type { NavigationItem } from "./header";

export interface NavigationProps {
  items: NavigationItem[];
  className?: string;
}

export function Navigation({ items, className }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isMobile } = useResponsive();
  const mobileMenuRef = useFocusTrap(mobileMenuOpen);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    if (mobileMenuOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when mobile menu is open
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = '';
      };
    }
  }, [mobileMenuOpen]);

  // Close mobile menu when switching to desktop
  useEffect(() => {
    if (!isMobile && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isMobile, mobileMenuOpen]);

  return (
    <>
      {/* Desktop Navigation */}
      <nav 
        className={cn(
          "hidden items-center gap-4 text-sm font-medium md:flex lg:gap-6",
          className
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {items.map((item) => (
          <NavigationLink key={item.href} item={item} />
        ))}
      </nav>

      {/* Mobile Menu Toggle */}
      <button
        ref={toggleButtonRef}
        className={cn(
          "md:hidden inline-flex items-center justify-center rounded-md border border-border/60",
          "hover:bg-accent/40 transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          touchFriendly.minTouchTarget // Ensure touch-friendly size
        )}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-navigation-menu"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <MobileNavigationMenu 
          ref={mobileMenuRef}
          items={items} 
          onClose={() => setMobileMenuOpen(false)} 
        />
      )}
    </>
  );
}

interface NavigationLinkProps {
  item: NavigationItem;
  mobile?: boolean;
  onClick?: () => void;
}

function NavigationLink({ item, mobile = false, onClick }: NavigationLinkProps) {
  const baseClasses = mobile
    ? cn(
        "block rounded-md text-sm font-medium transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        "hover:bg-accent/40",
        touchFriendly.minTouchTarget, // Touch-friendly size
        touchFriendly.buttonPadding // Touch-friendly padding
      )
    : cn(
        "text-muted-foreground transition-colors hover:text-foreground",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
        "px-2 py-1" // Ensure adequate click target
      );

  return (
    <Link
      to={item.href}
      className={baseClasses}
      onClick={onClick}
      activeProps={{
        className: mobile 
          ? "bg-accent/60 text-foreground" 
          : "text-foreground underline underline-offset-8",
      }}
      aria-current={item.isActive ? "page" : undefined}
    >
      {item.label}
    </Link>
  );
}

interface MobileNavigationMenuProps {
  items: NavigationItem[];
  onClose: () => void;
}

const MobileNavigationMenu = React.forwardRef<HTMLDivElement, MobileNavigationMenuProps>(
  ({ items, onClose }, ref) => {
    return (
      <>
        {/* Backdrop */}
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
        
        {/* Menu */}
        <div 
          ref={ref}
          id="mobile-navigation-menu"
          className={cn(
            "fixed inset-x-0 top-full z-50 md:hidden",
            "border-t border-border/60 bg-background shadow-lg",
            "max-h-[calc(100vh-4rem)] overflow-y-auto" // Prevent menu from being too tall
          )}
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className={cn(
            "flex flex-col px-4 py-6",
            touchFriendly.touchSpacing // Touch-friendly spacing
          )}>
            {items.map((item) => (
              <NavigationLink 
                key={item.href} 
                item={item} 
                mobile 
                onClick={onClose} 
              />
            ))}
          </div>
        </div>
      </>
    );
  }
);