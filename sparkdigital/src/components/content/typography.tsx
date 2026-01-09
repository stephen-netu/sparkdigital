import { cn } from "~/lib/utils";

export interface TypographyProps {
  children: React.ReactNode;
  className?: string;
}

export function TypographyH1({ children, className }: TypographyProps) {
  return (
    <h1 className={cn(
      "scroll-m-20 text-4xl font-bold tracking-tight lg:text-5xl",
      "mb-6 mt-8 first:mt-0",
      className
    )}>
      {children}
    </h1>
  );
}

export function TypographyH2({ children, className }: TypographyProps) {
  return (
    <h2 className={cn(
      "scroll-m-20 text-3xl font-semibold tracking-tight",
      "mb-4 mt-8 first:mt-0",
      className
    )}>
      {children}
    </h2>
  );
}

export function TypographyH3({ children, className }: TypographyProps) {
  return (
    <h3 className={cn(
      "scroll-m-20 text-2xl font-semibold tracking-tight",
      "mb-3 mt-6 first:mt-0",
      className
    )}>
      {children}
    </h3>
  );
}

export function TypographyH4({ children, className }: TypographyProps) {
  return (
    <h4 className={cn(
      "scroll-m-20 text-xl font-semibold tracking-tight",
      "mb-2 mt-4 first:mt-0",
      className
    )}>
      {children}
    </h4>
  );
}

export function TypographyP({ children, className }: TypographyProps) {
  return (
    <p className={cn(
      "leading-7 mb-4",
      "[&:not(:first-child)]:mt-6",
      className
    )}>
      {children}
    </p>
  );
}

export function TypographyLead({ children, className }: TypographyProps) {
  return (
    <p className={cn(
      "text-xl text-muted-foreground leading-relaxed mb-6",
      className
    )}>
      {children}
    </p>
  );
}

export function TypographyLarge({ children, className }: TypographyProps) {
  return (
    <div className={cn(
      "text-lg font-semibold mb-4",
      className
    )}>
      {children}
    </div>
  );
}

export function TypographySmall({ children, className }: TypographyProps) {
  return (
    <small className={cn(
      "text-sm font-medium leading-none",
      className
    )}>
      {children}
    </small>
  );
}

export function TypographyMuted({ children, className }: TypographyProps) {
  return (
    <p className={cn(
      "text-sm text-muted-foreground mb-2",
      className
    )}>
      {children}
    </p>
  );
}

export function TypographyBlockquote({ children, className }: TypographyProps) {
  return (
    <blockquote className={cn(
      "mt-6 border-l-4 border-primary/20 pl-6 italic text-muted-foreground",
      "bg-muted/30 py-4 rounded-r-lg",
      className
    )}>
      {children}
    </blockquote>
  );
}

export function TypographyCode({ children, className }: TypographyProps) {
  return (
    <code className={cn(
      "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
      className
    )}>
      {children}
    </code>
  );
}

export function TypographyList({ 
  children, 
  className, 
  ordered = false 
}: TypographyProps & { ordered?: boolean }) {
  const Component = ordered ? 'ol' : 'ul';
  
  return (
    <Component className={cn(
      "my-6 ml-6 list-disc [&>li]:mt-2",
      ordered && "list-decimal",
      className
    )}>
      {children}
    </Component>
  );
}

export interface CalloutProps extends TypographyProps {
  type?: 'default' | 'info' | 'warning' | 'error' | 'success';
  title?: string;
}

export function Callout({ 
  children, 
  className, 
  type = 'default',
  title 
}: CalloutProps) {
  const typeStyles = {
    default: "border-border bg-muted/30",
    info: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30",
    warning: "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30",
    error: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
    success: "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
  };

  const iconMap = {
    default: "ℹ️",
    info: "ℹ️",
    warning: "⚠️",
    error: "❌",
    success: "✅"
  };

  return (
    <div className={cn(
      "my-6 rounded-lg border p-4",
      typeStyles[type],
      className
    )}>
      {title && (
        <div className="flex items-center gap-2 mb-2 font-semibold">
          <span>{iconMap[type]}</span>
          {title}
        </div>
      )}
      <div className="text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}