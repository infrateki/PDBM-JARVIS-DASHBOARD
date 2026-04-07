import { cn } from "@/lib/utils";

interface PageWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

export function PageWrapper({ title, subtitle, children, className, actions }: PageWrapperProps) {
  return (
    <main className={cn("ml-52 pt-14 min-h-screen bg-white", className)}>
      <div className="border-b border-gray-200 px-8 py-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-pdbm-blue tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      <div className="px-8 py-6">{children}</div>
    </main>
  );
}
