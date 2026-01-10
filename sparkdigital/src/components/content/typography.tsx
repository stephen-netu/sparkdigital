import { cn } from "~/lib/utils";

export interface TypographyProps {
  children: React.ReactNode;
  className?: string;
}

export function TypographyH1({ children, className }: TypographyProps) {
  return (
    <h1
      className={cn(
        "scroll-m-20 text-4xl font-bold tracking-tight lg:text-5xl",
        "mt-8 mb-6 first:mt-0",
        className,
      )}
    >
      {children}
    </h1>
  );
}

export function TypographyH2({ children, className }: TypographyProps) {
  return (
    <h2
      className={cn(
        "scroll-m-20 text-3xl font-semibold tracking-tight",
        "mt-8 mb-4 first:mt-0",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function TypographyH3({ children, className }: TypographyProps) {
  return (
    <h3
      className={cn(
        "scroll-m-20 text-2xl font-semibold tracking-tight",
        "mt-6 mb-3 first:mt-0",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function TypographyH4({ children, className }: TypographyProps) {
  return (
    <h4
      className={cn(
        "scroll-m-20 text-xl font-semibold tracking-tight",
        "mt-4 mb-2 first:mt-0",
        className,
      )}
    >
      {children}
    </h4>
  );
}

export function TypographyP({ children, className }: TypographyProps) {
  return (
    <p className={cn("mb-4 leading-7", "[&:not(:first-child)]:mt-6", className)}>
      {children}
    </p>
  );
}

export function TypographyLead({ children, className }: TypographyProps) {
  return (
    <p className={cn("text-muted-foreground mb-6 text-xl leading-relaxed", className)}>
      {children}
    </p>
  );
}

export function TypographyLarge({ children, className }: TypographyProps) {
  return <div className={cn("mb-4 text-lg font-semibold", className)}>{children}</div>;
}

export function TypographySmall({ children, className }: TypographyProps) {
  return (
    <small className={cn("text-sm leading-none font-medium", className)}>
      {children}
    </small>
  );
}

export function TypographyMuted({ children, className }: TypographyProps) {
  return (
    <p className={cn("text-muted-foreground mb-2 text-sm", className)}>{children}</p>
  );
}

export function TypographyBlockquote({ children, className }: TypographyProps) {
  return (
    <blockquote
      className={cn(
        "border-primary/20 text-muted-foreground mt-6 border-l-4 pl-6 italic",
        "bg-muted/30 rounded-r-lg py-4",
        className,
      )}
    >
      {children}
    </blockquote>
  );
}

export function TypographyCode({ children, className }: TypographyProps) {
  return (
    <code
      className={cn(
        "bg-muted relative rounded px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
        className,
      )}
    >
      {children}
    </code>
  );
}

export function TypographyList({
  children,
  className,
  ordered = false,
}: TypographyProps & { ordered?: boolean }) {
  const Component = ordered ? "ol" : "ul";

  return (
    <Component
      className={cn(
        "my-6 ml-6 list-disc [&>li]:mt-2",
        ordered && "list-decimal",
        className,
      )}
    >
      {children}
    </Component>
  );
}

export interface CalloutProps extends TypographyProps {
  type?: "default" | "info" | "warning" | "error" | "success";
  title?: string;
}

export function Callout({ children, className, type = "default", title }: CalloutProps) {
  const typeStyles = {
    default: "border-border bg-muted/30",
    info: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30",
    warning:
      "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30",
    error: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30",
    success: "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30",
  };

  const iconMap = {
    default: "ℹ️",
    info: "ℹ️",
    warning: "⚠️",
    error: "❌",
    success: "✅",
  };

  return (
    <div className={cn("my-6 rounded-lg border p-4", typeStyles[type], className)}>
      {title && (
        <div className="mb-2 flex items-center gap-2 font-semibold">
          <span>{iconMap[type]}</span>
          {title}
        </div>
      )}
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}
