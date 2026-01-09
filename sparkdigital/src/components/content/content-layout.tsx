import { cn } from "~/lib/utils";

export interface ContentLayoutProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  spacing?: 'tight' | 'normal' | 'relaxed';
}

export function ContentLayout({ 
  children, 
  className,
  maxWidth = 'lg',
  spacing = 'normal'
}: ContentLayoutProps) {
  const maxWidthClasses = {
    sm: 'max-w-2xl',
    md: 'max-w-3xl',
    lg: 'max-w-4xl',
    xl: 'max-w-5xl',
    '2xl': 'max-w-6xl',
    full: 'max-w-none'
  };

  const spacingClasses = {
    tight: 'space-y-4',
    normal: 'space-y-6',
    relaxed: 'space-y-8'
  };

  return (
    <div className={cn(
      "mx-auto px-4 sm:px-6 lg:px-8",
      maxWidthClasses[maxWidth],
      spacingClasses[spacing],
      className
    )}>
      {children}
    </div>
  );
}

export interface ContentSectionProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  background?: 'default' | 'muted' | 'accent';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export function ContentSection({ 
  children, 
  className,
  title,
  subtitle,
  background = 'default',
  padding = 'md'
}: ContentSectionProps) {
  const backgroundClasses = {
    default: '',
    muted: 'bg-muted/30',
    accent: 'bg-accent/10'
  };

  const paddingClasses = {
    none: '',
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-16',
    xl: 'py-20'
  };

  return (
    <section className={cn(
      backgroundClasses[background],
      paddingClasses[padding],
      className
    )}>
      <ContentLayout>
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && (
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </ContentLayout>
    </section>
  );
}

export interface ContentGridProps {
  children: React.ReactNode;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
}

export function ContentGrid({ 
  children, 
  className,
  columns = 2,
  gap = 'md'
}: ContentGridProps) {
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  };

  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8'
  };

  return (
    <div className={cn(
      "grid",
      columnClasses[columns],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
}

export interface ContentCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  href?: string;
  variant?: 'default' | 'outlined' | 'elevated';
}

export function ContentCard({ 
  children, 
  className,
  title,
  subtitle,
  image,
  imageAlt,
  href,
  variant = 'default'
}: ContentCardProps) {
  const variantClasses = {
    default: 'bg-card border border-border',
    outlined: 'border-2 border-border bg-transparent',
    elevated: 'bg-card shadow-lg border border-border'
  };

  const CardComponent = href ? 'a' : 'div';
  const cardProps = href ? { href } : {};

  return (
    <CardComponent 
      {...cardProps}
      className={cn(
        "rounded-lg overflow-hidden transition-all duration-200",
        variantClasses[variant],
        href && "hover:shadow-md hover:scale-[1.02] cursor-pointer",
        className
      )}
    >
      {image && (
        <div className="aspect-video overflow-hidden">
          <img 
            src={image} 
            alt={imageAlt || title || ''} 
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-6">
        {title && (
          <h3 className="text-xl font-semibold mb-2 line-clamp-2">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-muted-foreground mb-4 line-clamp-3">
            {subtitle}
          </p>
        )}
        <div className="prose prose-sm max-w-none">
          {children}
        </div>
      </div>
    </CardComponent>
  );
}