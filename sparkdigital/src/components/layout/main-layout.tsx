import { Link } from "@tanstack/react-router";
import { navLinks, siteConfig } from "~/config/site";
import { Header } from "./header";
import { cn } from "~/lib/utils";
import { getResponsiveContainer, viewportHeight, getResponsiveSpacing } from "~/lib/responsive";

export function MainLayout({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={cn(viewportHeight.fullScreen, "bg-background text-foreground", className)}>
      <Header 
        navigation={navLinks}
        logo={siteConfig.name}
        ctaButton={{
          label: "Book a clarity call",
          href: "/contact",
          size: "sm"
        }}
      />
      <main 
        id="main-content"
        className={cn(
          getResponsiveSpacing({
            xs: '4',
            sm: '6',
            lg: '8'
          }, 'px'),
          getResponsiveSpacing({
            xs: '8',
            sm: '10',
            lg: '16'
          }, 'pt'),
          "pb-16"
        )}
        role="main"
        tabIndex={-1}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

function SiteFooter() {
  return (
    <footer 
      className="border-t border-border/60 bg-background"
      role="contentinfo"
    >
      <div className={cn(
        getResponsiveContainer('xl'),
        "flex flex-col gap-6 py-10"
      )}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3">
            <div className="text-lg font-semibold">{siteConfig.name}</div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Intelligent growth systems for teams that care about compounding learnings.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Contact</h3>
            <address className="space-y-2 text-sm text-muted-foreground not-italic">
              <div>
                <a 
                  href={`mailto:${siteConfig.contactEmail}`} 
                  className={cn(
                    "hover:text-foreground transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                    "inline-block py-1" // Ensure adequate touch target
                  )}
                  aria-label={`Email us at ${siteConfig.contactEmail}`}
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
              <div>
                <a 
                  href={`tel:${siteConfig.phone}`} 
                  className={cn(
                    "hover:text-foreground transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                    "inline-block py-1" // Ensure adequate touch target
                  )}
                  aria-label={`Call us at ${siteConfig.phone}`}
                >
                  {siteConfig.phone}
                </a>
              </div>
              <div className="py-1">{siteConfig.address}</div>
            </address>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Connect</h3>
            <nav 
              className="flex flex-wrap gap-4 text-sm text-muted-foreground"
              aria-label="Social media links"
            >
              <a 
                href={siteConfig.social.twitter} 
                target="_blank" 
                rel="noreferrer" 
                className={cn(
                  "hover:text-foreground transition-colors",
                  "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                  "inline-block py-1 px-1" // Ensure adequate touch target
                )}
                aria-label="Follow us on Twitter (opens in new tab)"
              >
                Twitter/X
              </a>
              <a 
                href={siteConfig.social.linkedin} 
                target="_blank" 
                rel="noreferrer" 
                className={cn(
                  "hover:text-foreground transition-colors",
                  "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                  "inline-block py-1 px-1" // Ensure adequate touch target
                )}
                aria-label="Connect with us on LinkedIn (opens in new tab)"
              >
                LinkedIn
              </a>
            </nav>
          </div>
        </div>

        <div className={cn(
          "flex flex-col items-start justify-between gap-4 border-t border-border/60 pt-6",
          "text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-3"
        )}>
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <nav className="flex gap-4" aria-label="Footer links">
            <Link 
              to="/privacy" 
              className={cn(
                "hover:text-foreground transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                "py-1" // Ensure adequate touch target
              )}
            >
              Privacy
            </Link>
            <Link 
              to="/contact" 
              className={cn(
                "hover:text-foreground transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm",
                "py-1" // Ensure adequate touch target
              )}
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
