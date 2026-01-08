import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { navLinks, siteConfig } from "~/config/site";
import { Button } from "~/components/ui/button";
import { ThemeToggle } from "~/components/theme-toggle";
import { cn } from "~/lib/utils";

export function MainLayout({
  children,
  className,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={cn("min-h-svh bg-background text-foreground", className)}>
      <SiteHeader />
      <main className="px-4 pb-16 pt-10 sm:px-8 lg:px-16">{children}</main>
      <SiteFooter />
    </div>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8 lg:px-10">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary via-primary/70 to-accent shadow-sm" />
          <div>
            <div className="text-lg font-semibold">{siteConfig.name}</div>
            <p className="text-xs text-muted-foreground">
              AI-driven digital marketing
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-muted-foreground transition hover:text-foreground"
              activeProps={{
                className: "text-foreground underline underline-offset-8",
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button render={<Link to="/contact" />} nativeButton={false} size="sm">
            Book a clarity call
          </Button>
          <button
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-border/60"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border/60 bg-background">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2 text-sm font-medium hover:bg-accent/40"
                activeProps={{ className: "bg-accent/60 text-foreground" }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-8 lg:px-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="text-lg font-semibold">{siteConfig.name}</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Intelligent growth systems for teams that care about compounding learnings.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Contact</p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              <li>
                <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-foreground">
                  {siteConfig.contactEmail}
                </a>
              </li>
              <li>
                <a href={`tel:${siteConfig.phone}`} className="hover:text-foreground">
                  {siteConfig.phone}
                </a>
              </li>
              <li>{siteConfig.address}</li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">Connect</p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <a href={siteConfig.social.twitter} target="_blank" rel="noreferrer" className="hover:text-foreground">
                Twitter/X
              </a>
              <a href={siteConfig.social.linkedin} target="_blank" rel="noreferrer" className="hover:text-foreground">
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link to="/contact" className="hover:text-foreground">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
