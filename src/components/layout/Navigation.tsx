"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Command Center", short: "CMD" },
  { href: "/pipeline", label: "Pipeline", short: "PIPE" },
  { href: "/contacts", label: "Contacts", short: "CXS" },
  { href: "/vault", label: "CDE Vault", short: "VAULT" },
  { href: "/briefs", label: "Briefs", short: "BRIEFS" },
  { href: "/content", label: "Content", short: "CONTENT" },
  { href: "/intel", label: "Intel", short: "INTEL" },
  { href: "/jarvis", label: "Jarvis", short: "AI" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-12 sm:top-14 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex overflow-x-auto scrollbar-hide gap-0">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex-shrink-0 px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors duration-100 whitespace-nowrap",
                  isActive
                    ? "border-primary text-primary font-semibold"
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                )}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.short}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
