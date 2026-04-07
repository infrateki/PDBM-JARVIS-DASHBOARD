"use client";

import { formatCurrency } from "@/lib/utils";
import {
  getTotalPipelineValue,
  getUpcomingDeadlines,
  DAILY_ACTIONS,
  OPEN_THREADS,
  ACTIVITY_LOG,
} from "@/data/mock";
import { AlertTriangle, Calendar, MessageSquare, Bell } from "lucide-react";

export function TopBar() {
  const totalValue = getTotalPipelineValue();
  const deadlines = getUpcomingDeadlines(10);
  const urgentDeadlines = deadlines.filter((d) => {
    const days = Math.ceil(
      (new Date(d.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return days < 14;
  });
  const followUps = DAILY_ACTIONS.filter((a) => !a.is_done).length;
  const alerts = ACTIVITY_LOG.filter((a) => a.status === "error").length;
  const activeThreads = OPEN_THREADS.filter((t) => t.status === "active" && t.unread_count > 0).length;

  const now = new Date();
  const syncTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

  return (
    <header className="bg-primary text-white border-b border-primary-dark sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-12 sm:h-14">
          {/* Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold tracking-widest uppercase text-blue-200 hidden sm:block">
                PDBM
              </span>
              <span className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
                <span className="hidden sm:inline">COMMAND CENTRAL</span>
                <span className="sm:hidden">CMD CENTRAL</span>
              </span>
            </div>
          </div>

          {/* Metrics */}
          <div className="flex items-center gap-3 sm:gap-6">
            {/* Pipeline Value */}
            <div className="flex flex-col items-end">
              <span className="label-tufte text-blue-300 hidden sm:block">PIPELINE</span>
              <span className="font-data text-base sm:text-lg font-bold text-white">
                {formatCurrency(totalValue, true)}
              </span>
            </div>

            {/* Divider */}
            <div className="h-6 w-px bg-blue-700 hidden sm:block" />

            {/* Quick metrics row */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Deadlines */}
              <button className="flex items-center gap-1 group" title={`${urgentDeadlines.length} urgent deadlines`}>
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                <span className={`font-data text-sm font-semibold ${urgentDeadlines.length > 0 ? "text-amber-300" : "text-blue-200"}`}>
                  {urgentDeadlines.length}
                </span>
              </button>

              {/* Follow-ups */}
              <button className="flex items-center gap-1" title={`${followUps} pending actions`}>
                <MessageSquare className="w-3.5 h-3.5 text-blue-300" />
                <span className="font-data text-sm font-semibold text-blue-200">{followUps}</span>
              </button>

              {/* Alerts */}
              {alerts > 0 && (
                <button className="flex items-center gap-1" title={`${alerts} system alerts`}>
                  <AlertTriangle className="w-3.5 h-3.5 text-red-300" />
                  <span className="font-data text-sm font-semibold text-red-300">{alerts}</span>
                </button>
              )}

              {/* Unread threads */}
              {activeThreads > 0 && (
                <button className="flex items-center gap-1" title={`${activeThreads} unread threads`}>
                  <Bell className="w-3.5 h-3.5 text-white" />
                  <span className="font-data text-sm font-semibold text-white">{activeThreads}</span>
                </button>
              )}
            </div>

            {/* Sync time */}
            <div className="hidden md:flex flex-col items-end">
              <span className="label-tufte text-blue-400">SYNCED</span>
              <span className="font-data text-xs text-blue-300">{syncTime}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
