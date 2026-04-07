import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1_000_000_000) {
      return `$${(value / 1_000_000_000).toFixed(1)}B`;
    }
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `$${(value / 1_000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: Date | string, pattern = "MMM d, yyyy"): string {
  return format(new Date(date), pattern);
}

export function formatRelative(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function daysUntil(date: Date | string): number {
  return differenceInDays(new Date(date), new Date());
}

export function tierColor(tier: "T1" | "T2" | "T3"): string {
  switch (tier) {
    case "T1": return "tier-t1";
    case "T2": return "tier-t2";
    case "T3": return "tier-t3";
  }
}

export function tierBgColor(tier: "T1" | "T2" | "T3"): string {
  switch (tier) {
    case "T1": return "bg-red-100 text-red-700";
    case "T2": return "bg-amber-100 text-amber-700";
    case "T3": return "bg-blue-100 text-blue-700";
  }
}

export function stageLabel(stage: number): string {
  const labels: Record<number, string> = {
    1: "RADAR",
    2: "Qualify",
    3: "Contact",
    4: "Proposal",
    5: "Submitted",
    6: "Shortlist",
    7: "Won",
  };
  return labels[stage] ?? `Stage ${stage}`;
}

export function stageColor(stage: number): string {
  const colors: Record<number, string> = {
    1: "#E0E7FF",
    2: "#C7D2FE",
    3: "#A5B4FC",
    4: "#818CF8",
    5: "#6366F1",
    6: "#4F46E5",
    7: "#16A34A",
  };
  return colors[stage] ?? "#E5E7EB";
}

export function priorityColor(priority: "HIGH" | "MEDIUM" | "LOW"): string {
  switch (priority) {
    case "HIGH": return "text-red-600";
    case "MEDIUM": return "text-amber-600";
    case "LOW": return "text-gray-500";
  }
}

export function deadlineUrgency(dueDate: Date | string): "critical" | "warning" | "ok" {
  const days = daysUntil(dueDate);
  if (days < 14) return "critical";
  if (days < 30) return "warning";
  return "ok";
}

export function deadlineClass(dueDate: Date | string): string {
  const urgency = deadlineUrgency(dueDate);
  switch (urgency) {
    case "critical": return "deadline-critical";
    case "warning": return "deadline-warning";
    case "ok": return "deadline-ok";
  }
}

export function scoreLabel(score: number): "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" {
  if (score >= 9) return "CRITICAL";
  if (score >= 7) return "HIGH";
  if (score >= 4) return "MEDIUM";
  return "LOW";
}
