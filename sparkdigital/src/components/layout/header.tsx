import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import { SkipLink } from "~/lib/accessibility";
import { getResponsiveContainer, useResponsive } from "~/lib/responsive";
import { cn } from "~/lib/utils";
import { Navigation } from "./navigation";

export interface CTAButtonProps {
  label: string;
  href: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export interface HeaderProps {
  navigation: NavigationItem[];
  logo: string;
  ctaButton?: CTAButtonProps;
  className?: string;
}

export interface NavigationItem {
  label: string;
  href: string;
  isActive?: boolean;
  children?: NavigationItem[];
}

export function Header({ navigation, logo, ctaButton, className }: HeaderProps) {
  const { isMobile } = useResponsive();

  return (
    <>
      <SkipLink />
      <header
        className={cn(
          "border-border/60 bg-background/80 sticky top-0 z-20 border-b backdrop-blur",
          className,
        )}
        role="banner"
      >
        <div
          className={cn(
            getResponsiveContainer("xl"),
            "flex items-center justify-between py-3 sm:py-4",
          )}
        >
          {/* Logo Section */}
          <Link
            to="/"
            className={cn(
              "flex items-center gap-2 transition-opacity hover:opacity-90",
              "focus:ring-primary rounded-md focus:ring-2 focus:ring-offset-2 focus:outline-none",
              "min-h-[44px]", // Touch-friendly minimum size
            )}
            aria-label={`${logo} - Home`}
          >
            <div
              className={cn(
                "from-primary via-primary/70 to-accent rounded-lg bg-gradient-to-br shadow-sm",
                "h-8 w-8 sm:h-9 sm:w-9", // Responsive logo size
              )}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div
                className={cn(
                  "truncate font-semibold",
                  "text-base sm:text-lg", // Responsive text size
                )}
              >
                {logo}
              </div>
              <p
                className={cn(
                  "text-muted-foreground truncate",
                  "text-xs sm:text-xs", // Consistent small text
                )}
              >
                AI-driven digital marketing
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <Navigation items={navigation} />

          {/* Actions Section */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {ctaButton && (
              <Button
                render={<Link to={ctaButton.href} />}
                nativeButton={false}
                size={isMobile ? "sm" : ctaButton.size || "sm"}
                variant={ctaButton.variant || "default"}
                aria-label={`${ctaButton.label} - Opens contact page`}
                className={cn(
                  "min-h-[44px] min-w-[44px]", // Touch-friendly size
                  isMobile && "px-3", // Adjust padding on mobile
                )}
              >
                <span className={isMobile ? "sr-only sm:not-sr-only" : ""}>
                  {ctaButton.label}
                </span>
                {isMobile && <span className="sm:hidden">Contact</span>}
              </Button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
