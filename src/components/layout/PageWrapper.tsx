import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
}

export function PageWrapper({ children, className, title, subtitle }: PageWrapperProps) {
  return (
    <main className={cn("max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6", className)}>
      {(title || subtitle) && (
        <div className="mb-4 sm:mb-6">
          {title && (
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </main>
  );
}
