"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import {
  DAILY_ACTIONS,
  OPEN_THREADS,
  ACTIVITY_LOG,
  OPPORTUNITIES,
  getPipelineSnapshot,
  getTotalPipelineValue,
  getUpcomingDeadlines,
  type DailyAction,
} from "@/data/mock";
import {
  formatCurrency,
  formatDate,
  formatRelative,
  daysUntil,
  tierBgColor,
  stageLabel,
  stageColor,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Copy,
  Check,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

// ─── TODAY'S ACTIONS ─────────────────────────────────────────────────────────

function ActionCard({ action }: { action: DailyAction }) {
  const [isDone, setIsDone] = useState(action.is_done);
  const [copied, setCopied] = useState(false);
  const [snoozed, setSnoozed] = useState(false);

  function handleCopy() {
    if (action.message_snippet) {
      navigator.clipboard.writeText(action.message_snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const actionColors: Record<string, string> = {
    Outreach: "bg-blue-100 text-blue-700",
    "Follow-up": "bg-amber-100 text-amber-700",
    Research: "bg-purple-100 text-purple-700",
    Review: "bg-green-100 text-green-700",
    Deadline: "bg-red-100 text-red-700",
  };

  if (isDone || snoozed) return null;

  return (
    <div className="border border-gray-200 rounded-md p-3 sm:p-4 bg-white hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-data text-sm font-bold text-primary">{action.airport_code}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${tierBgColor(action.tier)}`}>
            {action.tier}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${actionColors[action.action_type] ?? "bg-gray-100 text-gray-700"}`}>
            {action.action_type}
          </span>
        </div>
        <span className="text-xs text-gray-400 shrink-0 font-data">
          {formatRelative(action.created_at)}
        </span>
      </div>

      <p className="text-sm font-medium text-gray-900 mb-1">{action.title}</p>
      {action.message_snippet && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{action.message_snippet}</p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {action.message_snippet && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs px-2 gap-1"
            onClick={handleCopy}
          >
            {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : "Copy MSG"}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs px-2 gap-1 text-green-700 hover:bg-green-50"
          onClick={() => setIsDone(true)}
        >
          <Check className="w-3 h-3" />
          Done
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs px-2 gap-1"
          onClick={() => setSnoozed(true)}
        >
          <Clock className="w-3 h-3" />
          Snooze
        </Button>
        <Link href={`/briefs`}>
          <Button size="sm" variant="outline" className="h-7 text-xs px-2 gap-1 text-primary hover:bg-blue-50">
            <FileText className="w-3 h-3" />
            Brief
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ─── PIPELINE SNAPSHOT ───────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded px-3 py-2 text-xs shadow-sm">
        <p className="font-semibold text-gray-900">{label}</p>
        <p className="font-data text-primary">{formatCurrency(payload[0].value, true)}</p>
      </div>
    );
  }
  return null;
};

function PipelineSnapshot() {
  const snapshot = getPipelineSnapshot();
  const chartData = snapshot.map((s) => ({
    name: stageLabel(s.stage),
    value: s.value,
    count: s.count,
    stage: s.stage,
    color: stageColor(s.stage),
  }));

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Pipeline Snapshot
          </CardTitle>
          <Link href="/pipeline">
            <Button variant="ghost" size="sm" className="h-6 text-xs text-primary gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="px-2 pb-3">
        {/* Stage cards */}
        <div className="grid grid-cols-7 gap-1 mb-3">
          {snapshot.map((s) => (
            <Link key={s.stage} href={`/pipeline?stage=${s.stage}`}>
              <div className="flex flex-col items-center p-1.5 rounded border border-gray-100 hover:border-primary/30 transition-colors cursor-pointer group">
                <span className="font-data text-sm font-bold text-gray-900 group-hover:text-primary">
                  {s.count}
                </span>
                <span className="text-xs text-gray-400 truncate w-full text-center hidden sm:block">
                  {stageLabel(s.stage)}
                </span>
                <span className="text-xs text-gray-400 sm:hidden">{s.stage}</span>
                <span className="font-data text-xs text-primary font-medium hidden sm:block">
                  {formatCurrency(s.value, true)}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Bar chart */}
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 4, bottom: 0, left: 4 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: "#6B7280" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── DEADLINE TICKER ─────────────────────────────────────────────────────────

function DeadlineTicker() {
  const deadlines = getUpcomingDeadlines(10);

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Deadline Ticker
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-1.5 text-left font-medium text-gray-400 uppercase tracking-wide">Due</th>
                <th className="px-4 py-1.5 text-left font-medium text-gray-400 uppercase tracking-wide">Opportunity</th>
                <th className="px-4 py-1.5 text-left font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Action</th>
                <th className="px-4 py-1.5 text-right font-medium text-gray-400 uppercase tracking-wide">Days</th>
              </tr>
            </thead>
            <tbody>
              {deadlines.map((opp) => {
                const days = daysUntil(opp.due_date);
                const urgencyClass =
                  days < 14
                    ? "text-red-600 font-semibold"
                    : days < 30
                    ? "text-amber-600 font-medium"
                    : "text-gray-600";

                return (
                  <tr key={opp.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className={`px-4 py-2 font-data ${urgencyClass}`}>
                      {formatDate(opp.due_date, "MMM d")}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-data font-bold text-primary">{opp.airport_code}</span>
                        <span className="text-gray-700 truncate max-w-[120px] sm:max-w-none">
                          {opp.name.replace(/BIM.*/, "").trim()}
                        </span>
                        <span className={`text-xs px-1 py-0.5 rounded text-center ${tierBgColor(opp.tier)}`}>
                          {opp.tier}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-500 hidden sm:table-cell">
                      Proposal due
                    </td>
                    <td className={`px-4 py-2 text-right font-data font-bold ${urgencyClass}`}>
                      {days}d
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── ACTIVITY LOG ────────────────────────────────────────────────────────────

function ActivityLogSection() {
  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Activity Log
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-2">
        {ACTIVITY_LOG.slice(0, 10).map((entry) => (
          <div key={entry.id} className="flex items-start gap-2.5 py-1.5 border-b border-gray-50 last:border-0">
            <div className="mt-0.5 shrink-0">
              {entry.status === "success" && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
              {entry.status === "pending" && <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />}
              {entry.status === "error" && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-800 line-clamp-1">{entry.action}</p>
              {entry.details && (
                <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{entry.details}</p>
              )}
            </div>
            <div className="shrink-0 text-right">
              <span className="text-xs text-gray-400 font-data">
                {formatRelative(entry.timestamp).replace(" ago", "")}
              </span>
              <div className="text-xs text-gray-300">{entry.actor}</div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ─── OPEN THREADS ────────────────────────────────────────────────────────────

function OpenThreadsSection() {
  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Open Threads
          </CardTitle>
          <Link href="/jarvis">
            <Button variant="ghost" size="sm" className="h-6 text-xs text-primary gap-1">
              New <ChevronRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-1">
        {OPEN_THREADS.map((thread) => (
          <div
            key={thread.id}
            className={`flex items-center gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer transition-colors ${
              thread.status === "snoozed" ? "opacity-60" : ""
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">{thread.title}</p>
              <p className="text-xs text-gray-400 truncate">{thread.last_message}</p>
            </div>
            <div className="flex flex-col items-end gap-0.5 shrink-0">
              {thread.unread_count > 0 && (
                <span className="bg-primary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {thread.unread_count}
                </span>
              )}
              <span className="text-xs text-gray-400 font-data">
                {formatRelative(thread.last_message_at).replace(" ago", "")}
              </span>
              {thread.status === "snoozed" && (
                <span className="text-xs text-amber-500">Snoozed</span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ─── METRICS BAR ─────────────────────────────────────────────────────────────

function MetricsBar() {
  const totalValue = getTotalPipelineValue();
  const totalDeals = OPPORTUNITIES.length;
  const wonDeals = OPPORTUNITIES.filter((o) => o.stage === 7).length;
  const t1Count = OPPORTUNITIES.filter((o) => o.tier === "T1").length;

  const metrics = [
    { label: "Total Pipeline", value: formatCurrency(totalValue, true), highlight: true },
    { label: "Active Deals", value: totalDeals.toString() },
    { label: "T1 Priorities", value: t1Count.toString() },
    { label: "Won This Year", value: wonDeals.toString() },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 sm:mb-6">
      {metrics.map((m) => (
        <div
          key={m.label}
          className={`rounded-md border p-3 ${
            m.highlight
              ? "border-primary bg-primary/5"
              : "border-gray-200 bg-white"
          }`}
        >
          <div className="label-tufte text-gray-400">{m.label}</div>
          <div
            className={`font-data text-xl sm:text-2xl font-bold mt-0.5 ${
              m.highlight ? "text-primary" : "text-gray-900"
            }`}
          >
            {m.value}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────

export default function CommandCenterPage() {
  const actions = DAILY_ACTIONS.filter((a) => !a.is_done);

  return (
    <PageWrapper>
      {/* Metrics Bar */}
      <MetricsBar />

      {/* Main Grid */}
      <div className="space-y-4 sm:space-y-6">
        {/* Today's Actions */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Today&apos;s Actions ({actions.length})
            </h2>
          </div>
          {actions.length === 0 ? (
            <div className="border border-dashed border-gray-200 rounded-md p-6 text-center">
              <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No actions for today. You&apos;re all caught up.</p>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {actions.slice(0, 5).map((action) => (
                <ActionCard key={action.id} action={action} />
              ))}
            </div>
          )}
        </div>

        {/* Pipeline Snapshot */}
        <PipelineSnapshot />

        {/* Deadline Ticker */}
        <DeadlineTicker />

        {/* Bottom row: Activity Log + Open Threads */}
        <div className="grid gap-4 sm:grid-cols-2">
          <ActivityLogSection />
          <OpenThreadsSection />
        </div>
      </div>
    </PageWrapper>
  );
}
