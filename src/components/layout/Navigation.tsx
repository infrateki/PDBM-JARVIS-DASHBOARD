"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  Users,
  FolderLock,
  FileText,
  Megaphone,
  Shield,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Command Center", icon: LayoutDashboard },
  { href: "/pipeline", label: "Pipeline", icon: GitBranch },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/vault", label: "Vault", icon: FolderLock },
  { href: "/briefs", label: "Briefs", icon: FileText },
  { href: "/content", label: "Content", icon: Megaphone },
  { href: "/intel", label: "Intel", icon: Shield },
  { href: "/jarvis", label: "JARVIS", icon: Bot },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed left-0 top-14 bottom-0 w-52 border-r border-gray-200 bg-white z-40 overflow-y-auto">
      <div className="py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-5 py-2.5 text-sm transition-colors",
                isActive
                  ? "text-pdbm-blue bg-blue-50 border-r-2 border-pdbm-blue font-medium"
                  : "text-gray-600 hover:text-pdbm-blue hover:bg-gray-50"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="absolute bottom-4 left-0 right-0 px-5">
        <div className="text-xs text-gray-400 font-mono">
          <div>v0.1.0</div>
          <div>April 7, 2026</div>
        </div>
      </div>
    </nav>
  );
}
