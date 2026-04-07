"use client";

import { useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { opportunities, formatCurrency, type Opportunity } from "@/lib/mock-data";
import { LayoutGrid, List, Map } from "lucide-react";
import { cn } from "@/lib/utils";

const stages = ["Discovery", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
const stageColors: Record<string, string> = {
  Discovery: "bg-gray-100 text-gray-700",
  Qualified: "bg-blue-50 text-blue-700",
  Proposal: "bg-pdbm-blue text-white",
  Negotiation: "bg-amber-50 text-amber-700",
  "Closed Won": "bg-green-50 text-green-700",
  "Closed Lost": "bg-red-50 text-red-500",
};

type ViewMode = "kanban" | "list" | "map";

export default function PipelinePage() {
  const [view, setView] = useState<ViewMode>("list");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");

  const owners = Array.from(new Set(opportunities.map((o) => o.owner)));

  const filtered = opportunities.filter((o) => {
    if (stageFilter !== "all" && o.stage !== stageFilter) return false;
    if (ownerFilter !== "all" && o.owner !== ownerFilter) return false;
    return true;
  });

  return (
    <PageWrapper
      title="Pipeline"
      subtitle={`${filtered.length} opportunities · ${formatCurrency(filtered.reduce((s, o) => s + o.value, 0))} total`}
      actions={
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex border border-gray-200">
            {(["list", "kanban", "map"] as ViewMode[]).map((v) => {
              const Icon = v === "list" ? List : v === "kanban" ? LayoutGrid : Map;
              return (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    "px-3 py-1.5 text-xs capitalize flex items-center gap-1.5",
                    view === v ? "bg-pdbm-blue text-white" : "text-gray-500 hover:bg-gray-50"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {v}
                </button>
              );
            })}
          </div>
          {/* Stage filter */}
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="text-xs border border-gray-200 px-3 py-1.5 text-gray-600 bg-white outline-none"
          >
            <option value="all">All Stages</option>
            {stages.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {/* Owner filter */}
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="text-xs border border-gray-200 px-3 py-1.5 text-gray-600 bg-white outline-none"
          >
            <option value="all">All Owners</option>
            {owners.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      }
    >
      {view === "list" && <ListView opportunities={filtered} />}
      {view === "kanban" && <KanbanView opportunities={filtered} />}
      {view === "map" && <MapView opportunities={filtered} />}
    </PageWrapper>
  );
}

function ListView({ opportunities }: { opportunities: Opportunity[] }) {
  return (
    <div>
      <div className="grid grid-cols-12 text-xs text-gray-400 uppercase tracking-wide border-b border-gray-200 pb-2 mb-0">
        <div className="col-span-4 pl-2">Opportunity</div>
        <div className="col-span-2">Stage</div>
        <div className="col-span-2 text-right">Value</div>
        <div className="col-span-1 text-right">Prob.</div>
        <div className="col-span-2 text-right">Close Date</div>
        <div className="col-span-1 text-right pr-2">Owner</div>
      </div>
      <div className="divide-y divide-gray-100">
        {opportunities.map((opp) => (
          <div
            key={opp.id}
            className="grid grid-cols-12 py-3 text-sm hover:bg-gray-50 cursor-pointer items-center"
          >
            <div className="col-span-4 pl-2">
              <div className="font-medium text-gray-800">{opp.airportCode} — {opp.name.split(" ").slice(1).join(" ")}</div>
              <div className="text-xs text-gray-400">{opp.airport}</div>
            </div>
            <div className="col-span-2">
              <span className={cn("text-xs px-2 py-0.5 rounded-sm font-medium", stageColors[opp.stage])}>
                {opp.stage}
              </span>
            </div>
            <div className="col-span-2 text-right font-mono text-gray-800">{formatCurrency(opp.value)}</div>
            <div className="col-span-1 text-right font-mono text-gray-500">{opp.probability}%</div>
            <div className="col-span-2 text-right font-mono text-xs text-gray-500">
              {new Date(opp.closeDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </div>
            <div className="col-span-1 text-right pr-2 text-xs text-gray-500">
              {opp.owner.split(" ")[0]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KanbanView({ opportunities }: { opportunities: Opportunity[] }) {
  const activeStages = ["Discovery", "Qualified", "Proposal", "Negotiation"];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {activeStages.map((stage) => {
        const stageOpps = opportunities.filter((o) => o.stage === stage);
        const stageTotal = stageOpps.reduce((s, o) => s + o.value, 0);
        return (
          <div key={stage} className="flex-shrink-0 w-72">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{stage}</span>
                <span className="ml-2 text-xs text-gray-400">{stageOpps.length}</span>
              </div>
              <span className="text-xs font-mono text-gray-500">{formatCurrency(stageTotal)}</span>
            </div>
            <div className="space-y-2">
              {stageOpps.map((opp) => (
                <div key={opp.id} className="border border-gray-200 p-3 hover:border-pdbm-blue cursor-pointer bg-white">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-pdbm-blue">{opp.airportCode}</span>
                    <span className="text-xs font-mono text-gray-500">{opp.probability}%</span>
                  </div>
                  <div className="text-xs text-gray-700 leading-snug mb-2">{opp.name.split(" ").slice(1).join(" ")}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-gray-800">{formatCurrency(opp.value)}</span>
                    <span className="text-xs text-gray-400">{opp.daysInStage}d</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-400 truncate">{opp.nextAction}</div>
                </div>
              ))}
              {stageOpps.length === 0 && (
                <div className="border border-dashed border-gray-200 p-6 text-center text-xs text-gray-300">
                  No opportunities
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MapView({ opportunities }: { opportunities: Opportunity[] }) {
  return (
    <div>
      <div className="border border-gray-200 bg-gray-50 h-96 flex items-center justify-center mb-6 relative overflow-hidden">
        <div className="relative w-full h-full">
          <svg viewBox="0 0 960 600" className="w-full h-full opacity-20">
            <path d="M 150 120 L 800 120 L 850 200 L 850 450 L 800 500 L 150 500 L 100 450 L 100 200 Z" fill="#1B3A6B" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="grid grid-cols-3 gap-6 p-8">
              {opportunities
                .filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage))
                .slice(0, 12)
                .map((opp) => (
                  <div key={opp.id} className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-2">
                    <div className="w-2 h-2 rounded-full bg-pdbm-blue flex-shrink-0" />
                    <div>
                      <div className="text-xs font-mono font-bold text-pdbm-blue">{opp.airportCode}</div>
                      <div className="text-xs text-gray-500 font-mono">{formatCurrency(opp.value)}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 right-4 text-xs text-gray-400">
          Map view — interactive map requires Mapbox integration
        </div>
      </div>
      <div className="text-xs text-gray-500">
        Showing {opportunities.filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage)).length} active opportunities
      </div>
    </div>
  );
}
