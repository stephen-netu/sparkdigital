import { cn } from "~/lib/utils";

export interface ContentRendererProps {
  html: string;
  className?: string;
  contentType?: 'blog' | 'case-study' | 'service' | 'default';
}

export function ContentRenderer({ 
  html, 
  className, 
  contentType = 'default' 
}: ContentRendererProps) {
  const contentClasses = cn(
    "prose",
    contentType !== 'default' && `prose-${contentType}`,
    className
  );

  return (
    <div 
      className={contentClasses}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}