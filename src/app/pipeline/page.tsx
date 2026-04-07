"use client";

import { useState, useMemo } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import {
  OPPORTUNITIES,
  type Opportunity,
  type Stage,
  type Tier,
  type Region,
} from "@/data/mock";
import {
  formatCurrency,
  formatDate,
  daysUntil,
  tierBgColor,
  stageLabel,
} from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LayoutGrid, List, Map, ChevronUp, ChevronDown, MapPin } from "lucide-react";
import Link from "next/link";

const STAGES: Stage[] = [1, 2, 3, 4, 5, 6, 7];

const STAGE_COLORS: Record<number, string> = {
  1: "border-l-indigo-300 bg-indigo-50/50",
  2: "border-l-blue-300 bg-blue-50/50",
  3: "border-l-violet-300 bg-violet-50/50",
  4: "border-l-amber-300 bg-amber-50/50",
  5: "border-l-orange-300 bg-orange-50/50",
  6: "border-l-red-300 bg-red-50/50",
  7: "border-l-green-300 bg-green-50/50",
};

// ─── OPPORTUNITY CARD (Kanban) ────────────────────────────────────────────────

function OppCard({ opp }: { opp: Opportunity }) {
  const days = daysUntil(opp.due_date);
  const dueDateClass =
    days < 7
      ? "text-red-600 font-semibold"
      : days < 14
      ? "text-amber-600"
      : "text-gray-500";

  return (
    <Link href="/briefs">
      <div className={`border border-l-4 ${STAGE_COLORS[opp.stage]} rounded p-2.5 mb-2 cursor-pointer hover:shadow-sm transition-shadow`}>
        <div className="flex items-start justify-between gap-1 mb-1">
          <span className="font-data font-bold text-base text-primary">{opp.airport_code}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${tierBgColor(opp.tier)}`}>
            {opp.tier}
          </span>
        </div>
        <p className="text-xs text-gray-700 font-medium line-clamp-2 mb-1.5">
          {opp.name.replace(/BIM.*/, "").trim()}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-data text-sm font-bold text-primary">
            {formatCurrency(opp.value_usd, true)}
          </span>
          <span className={`font-data text-xs ${dueDateClass}`}>
            {days < 0 ? "Overdue" : `${days}d`}
          </span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-400">{opp.company.split(" ")[0]}</span>
          <span className="text-xs text-gray-400 font-data">BIM {opp.bim_score}/10</span>
        </div>
      </div>
    </Link>
  );
}

// ─── KANBAN VIEW ─────────────────────────────────────────────────────────────

function KanbanView({ opps }: { opps: Opportunity[] }) {
  return (
    <div className="overflow-x-auto pb-4 -mx-3 px-3 sm:-mx-0 sm:px-0">
      <div className="flex gap-3 min-w-max sm:min-w-0 sm:grid sm:grid-cols-7">
        {STAGES.map((stage) => {
          const stageOpps = opps.filter((o) => o.stage === stage);
          const stageValue = stageOpps.reduce((s, o) => s + o.value_usd, 0);

          return (
            <div key={stage} className="w-44 sm:w-auto flex-shrink-0">
              {/* Column Header */}
              <div className="mb-2 pb-1.5 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">{stageLabel(stage)}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-1.5 py-0.5 font-data">
                    {stageOpps.length}
                  </span>
                </div>
                <div className="font-data text-xs text-primary font-medium mt-0.5">
                  {formatCurrency(stageValue, true)}
                </div>
              </div>

              {/* Cards */}
              <div className="min-h-[120px]">
                {stageOpps.map((opp) => (
                  <OppCard key={opp.id} opp={opp} />
                ))}
                {stageOpps.length === 0 && (
                  <div className="border border-dashed border-gray-200 rounded p-3 text-center">
                    <span className="text-xs text-gray-300">Empty</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── LIST VIEW ───────────────────────────────────────────────────────────────

type SortField = "value_usd" | "bim_score" | "due_date" | "airport_code" | "stage";
type SortDir = "asc" | "desc";

function ListView({ opps }: { opps: Opportunity[] }) {
  const [sortField, setSortField] = useState<SortField>("value_usd");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  const sorted = useMemo(() => {
    return [...opps].sort((a, b) => {
      let av: number | string;
      let bv: number | string;
      switch (sortField) {
        case "value_usd": av = a.value_usd; bv = b.value_usd; break;
        case "bim_score": av = a.bim_score; bv = b.bim_score; break;
        case "due_date": av = new Date(a.due_date).getTime(); bv = new Date(b.due_date).getTime(); break;
        case "airport_code": av = a.airport_code; bv = b.airport_code; break;
        case "stage": av = a.stage; bv = b.stage; break;
        default: av = a.value_usd; bv = b.value_usd;
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [opps, sortField, sortDir]);

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 text-gray-300" />;
    return sortDir === "asc"
      ? <ChevronUp className="w-3 h-3 text-primary" />
      : <ChevronDown className="w-3 h-3 text-primary" />;
  }

  function ThButton({ field, children }: { field: SortField; children: React.ReactNode }) {
    return (
      <button
        className="flex items-center gap-0.5 text-gray-500 hover:text-gray-800 font-medium uppercase tracking-wide text-xs"
        onClick={() => toggleSort(field)}
      >
        {children}
        <SortIcon field={field} />
      </button>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-gray-200">
            <th className="px-3 py-2 text-left">
              <ThButton field="airport_code">Airport</ThButton>
            </th>
            <th className="px-3 py-2 text-left">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Opportunity</span>
            </th>
            <th className="px-3 py-2 text-right">
              <ThButton field="value_usd">Value</ThButton>
            </th>
            <th className="px-3 py-2 text-center hidden sm:table-cell">Tier</th>
            <th className="px-3 py-2 text-left hidden md:table-cell">
              <ThButton field="stage">Stage</ThButton>
            </th>
            <th className="px-3 py-2 text-center hidden lg:table-cell">
              <ThButton field="bim_score">BIM</ThButton>
            </th>
            <th className="px-3 py-2 text-right hidden sm:table-cell">
              <ThButton field="due_date">Due</ThButton>
            </th>
            <th className="px-3 py-2 text-left hidden xl:table-cell">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Outreach</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((opp, idx) => {
            const days = daysUntil(opp.due_date);
            const dueDateClass =
              days < 14 ? "text-red-600 font-semibold" : days < 30 ? "text-amber-600" : "text-gray-600";

            return (
              <tr
                key={opp.id}
                className={`border-b border-gray-100 hover:bg-blue-50 transition-colors cursor-pointer ${
                  idx % 2 === 1 ? "bg-gray-50/50" : ""
                }`}
              >
                <td className="px-3 py-2">
                  <span className="font-data font-bold text-primary">{opp.airport_code}</span>
                </td>
                <td className="px-3 py-2 max-w-[200px]">
                  <span className="text-gray-900 text-xs truncate block">{opp.name.replace(/BIM.*/, "").trim()}</span>
                  <span className="text-gray-400 text-xs">{opp.solicitation}</span>
                </td>
                <td className="px-3 py-2 text-right font-data font-semibold text-gray-900 whitespace-nowrap">
                  {formatCurrency(opp.value_usd, true)}
                </td>
                <td className="px-3 py-2 text-center hidden sm:table-cell">
                  <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${tierBgColor(opp.tier)}`}>
                    {opp.tier}
                  </span>
                </td>
                <td className="px-3 py-2 hidden md:table-cell">
                  <span className="text-xs text-gray-600">{stageLabel(opp.stage)}</span>
                </td>
                <td className="px-3 py-2 text-center hidden lg:table-cell">
                  <span className="font-data text-xs text-gray-700">{opp.bim_score}</span>
                </td>
                <td className={`px-3 py-2 text-right font-data text-xs hidden sm:table-cell ${dueDateClass}`}>
                  {formatDate(opp.due_date, "MMM d")}
                </td>
                <td className="px-3 py-2 hidden xl:table-cell">
                  <span className="text-xs text-gray-500">{opp.outreach_status}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── MAP VIEW (PLACEHOLDER) ───────────────────────────────────────────────────

function MapView({ opps }: { opps: Opportunity[] }) {
  const byAirport = opps.reduce<Record<string, { count: number; value: number; tier: Tier; region: Region }>>(
    (acc, opp) => {
      if (!acc[opp.airport_code]) {
        acc[opp.airport_code] = { count: 0, value: 0, tier: opp.tier, region: opp.region };
      }
      acc[opp.airport_code].count++;
      acc[opp.airport_code].value += opp.value_usd;
      if (opp.tier < acc[opp.airport_code].tier) acc[opp.airport_code].tier = opp.tier;
      return acc;
    },
    {}
  );

  const airports = Object.entries(byAirport).sort((a, b) => b[1].value - a[1].value);

  return (
    <div className="border border-gray-200 rounded-md">
      {/* Map placeholder */}
      <div className="h-48 sm:h-64 bg-gray-50 flex items-center justify-center border-b border-gray-200 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {/* Simple grid lines */}
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute border-t border-gray-400" style={{ top: `${(i + 1) * 12.5}%`, width: "100%" }} />
          ))}
          {[...Array(12)].map((_, i) => (
            <div key={i} className="absolute border-l border-gray-400" style={{ left: `${(i + 1) * 8.33}%`, height: "100%" }} />
          ))}
        </div>
        <div className="text-center z-10">
          <MapPin className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400 font-medium">Interactive Map</p>
          <p className="text-xs text-gray-300">Mapbox integration coming soon</p>
        </div>
      </div>

      {/* Airport grid */}
      <div className="p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Opportunities by Airport ({airports.length} airports)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {airports.map(([code, data]) => (
            <div key={code} className="border border-gray-100 rounded p-2 text-center hover:border-primary/30 transition-colors">
              <div className="font-data font-bold text-primary text-base">{code}</div>
              <div className="font-data text-xs font-semibold text-gray-900">
                {formatCurrency(data.value, true)}
              </div>
              <div className="text-xs text-gray-400">{data.count} opp{data.count > 1 ? "s" : ""}</div>
              <span className={`text-xs px-1 py-0.5 rounded font-semibold mt-1 inline-block ${tierBgColor(data.tier)}`}>
                {data.tier}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────

type View = "kanban" | "list" | "map";

export default function PipelinePage() {
  const [view, setView] = useState<View>("kanban");
  const [filterTier, setFilterTier] = useState<string>("all");
  const [filterStage, setFilterStage] = useState<string>("all");
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [filterBIM, setFilterBIM] = useState<string>("all");

  const filtered = useMemo(() => {
    return OPPORTUNITIES.filter((opp) => {
      if (filterTier !== "all" && opp.tier !== filterTier) return false;
      if (filterStage !== "all" && opp.stage !== parseInt(filterStage)) return false;
      if (filterRegion !== "all" && opp.region !== filterRegion) return false;
      if (filterBIM === "yes" && !opp.bim_required) return false;
      if (filterBIM === "no" && opp.bim_required) return false;
      return true;
    });
  }, [filterTier, filterStage, filterRegion, filterBIM]);

  const totalValue = filtered.reduce((s, o) => s + o.value_usd, 0);

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-900">Pipeline</h1>
          <p className="text-xs text-gray-500 font-data">
            {filtered.length} opportunities · {formatCurrency(totalValue, true)} total
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 border border-gray-200 rounded-md p-0.5 bg-gray-50 self-start sm:self-auto">
          {(["kanban", "list", "map"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                view === v
                  ? "bg-primary text-white"
                  : "text-gray-600 hover:bg-white"
              }`}
            >
              {v === "kanban" && <LayoutGrid className="w-3 h-3" />}
              {v === "list" && <List className="w-3 h-3" />}
              {v === "map" && <Map className="w-3 h-3" />}
              <span className="capitalize">{v}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Select value={filterTier} onValueChange={setFilterTier}>
          <SelectTrigger className="h-7 text-xs w-24">
            <SelectValue placeholder="Tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tiers</SelectItem>
            <SelectItem value="T1">T1</SelectItem>
            <SelectItem value="T2">T2</SelectItem>
            <SelectItem value="T3">T3</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterStage} onValueChange={setFilterStage}>
          <SelectTrigger className="h-7 text-xs w-28">
            <SelectValue placeholder="Stage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {STAGES.map((s) => (
              <SelectItem key={s} value={s.toString()}>
                {stageLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterRegion} onValueChange={setFilterRegion}>
          <SelectTrigger className="h-7 text-xs w-36">
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="North America">North America</SelectItem>
            <SelectItem value="LATAM">LATAM</SelectItem>
            <SelectItem value="Caribbean">Caribbean</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterBIM} onValueChange={setFilterBIM}>
          <SelectTrigger className="h-7 text-xs w-28">
            <SelectValue placeholder="BIM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">BIM: All</SelectItem>
            <SelectItem value="yes">BIM Required</SelectItem>
            <SelectItem value="no">No BIM Req</SelectItem>
          </SelectContent>
        </Select>

        {(filterTier !== "all" || filterStage !== "all" || filterRegion !== "all" || filterBIM !== "all") && (
          <button
            className="text-xs text-gray-400 hover:text-gray-600 underline px-1"
            onClick={() => {
              setFilterTier("all");
              setFilterStage("all");
              setFilterRegion("all");
              setFilterBIM("all");
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Views */}
      {view === "kanban" && <KanbanView opps={filtered} />}
      {view === "list" && <ListView opps={filtered} />}
      {view === "map" && <MapView opps={filtered} />}
    </PageWrapper>
  );
}
