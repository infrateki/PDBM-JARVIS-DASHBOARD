import { PageWrapper } from "@/components/layout/PageWrapper";
import {
  opportunities,
  contacts,
  activities,
  formatCurrency,
  getTotalPipelineValue,
  getWeightedPipelineValue,
  getStageValue,
} from "@/lib/mock-data";
import { Clock, CheckCircle, AlertCircle, Calendar, Mail, Phone, FileText } from "lucide-react";

const stageOrder = ["Discovery", "Qualified", "Proposal", "Negotiation"];

const todayActions = [
  { id: 1, type: "call", label: "Contract review call — ORD O'Hare", time: "10:00 AM", contact: "Thomas Kowalski", urgent: false },
  { id: 2, type: "deadline", label: "Final contract terms — PHL Terminal D-E", time: "EOD", contact: "Carlos Mendoza", urgent: true },
  { id: 3, type: "meeting", label: "Scope finalization — SAN Terminal 2", time: "2:00 PM", contact: "James Rodriguez", urgent: false },
  { id: 4, type: "email", label: "Follow up: LAX APM technical specs", time: "Before noon", contact: "Patricia Wong", urgent: false },
  { id: 5, type: "meeting", label: "PDX Port of Portland introduction", time: "3:30 PM", contact: "Marcus Williams", urgent: false },
];

const openThreads = [
  { id: 1, subject: "MIA revised proposal — scope clarification needed", from: "Diana Reyes", age: "2d", opportunity: "MIA" },
  { id: 2, subject: "JFK T6 — RFQ release timeline update", from: "Robert Feinstein", age: "5d", opportunity: "JFK" },
  { id: 3, subject: "LAX APM — value engineering request", from: "Patricia Wong", age: "1d", opportunity: "LAX" },
  { id: 4, subject: "SAN — bonding requirements document", from: "Procurement Office", age: "3d", opportunity: "SAN" },
];

export default function CommandCenter() {
  const totalPipeline = getTotalPipelineValue();
  const weightedPipeline = getWeightedPipelineValue();
  const activeOpps = opportunities.filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage));
  const wonThisQuarter = opportunities.filter((o) => o.stage === "Closed Won");
  const wonValue = wonThisQuarter.reduce((s, o) => s + o.value, 0);

  const funnelData = stageOrder.map((stage) => ({
    stage,
    count: opportunities.filter((o) => o.stage === stage).length,
    value: getStageValue(stage),
  }));

  const maxFunnelValue = Math.max(...funnelData.map((d) => d.value));

  const upcomingDeadlines = opportunities
    .filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage))
    .sort((a, b) => new Date(a.closeDate).getTime() - new Date(b.closeDate).getTime())
    .slice(0, 6);

  const recentActivities = [...activities].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const activityIcon = (type: string) => {
    switch (type) {
      case "email": return <Mail className="w-3.5 h-3.5" />;
      case "call": return <Phone className="w-3.5 h-3.5" />;
      case "meeting": return <Calendar className="w-3.5 h-3.5" />;
      case "proposal": return <FileText className="w-3.5 h-3.5" />;
      case "win": return <CheckCircle className="w-3.5 h-3.5 text-green-600" />;
      case "loss": return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
      default: return <Clock className="w-3.5 h-3.5" />;
    }
  };

  const daysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date("2026-04-07").getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <PageWrapper
      title="Command Center"
      subtitle="Monday, April 7, 2026"
    >
      {/* Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px border border-gray-200 bg-gray-200 mb-8">
        <div className="bg-white px-6 py-5">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Pipeline</div>
          <div className="text-2xl font-semibold text-pdbm-blue font-mono">{formatCurrency(totalPipeline)}</div>
          <div className="text-xs text-gray-400 mt-1">{activeOpps.length} active opportunities</div>
        </div>
        <div className="bg-white px-6 py-5">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Weighted Value</div>
          <div className="text-2xl font-semibold text-pdbm-blue font-mono">{formatCurrency(weightedPipeline)}</div>
          <div className="text-xs text-gray-400 mt-1">Probability-adjusted</div>
        </div>
        <div className="bg-white px-6 py-5">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Won Q1 2026</div>
          <div className="text-2xl font-semibold text-green-700 font-mono">{formatCurrency(wonValue)}</div>
          <div className="text-xs text-gray-400 mt-1">{wonThisQuarter.length} deal closed</div>
        </div>
        <div className="bg-white px-6 py-5">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Contacts</div>
          <div className="text-2xl font-semibold text-pdbm-blue font-mono">{contacts.length}</div>
          <div className="text-xs text-gray-400 mt-1">Across {activeOpps.length} airports</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Today's Actions */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Today&apos;s Actions
            </h2>
            <div className="border border-gray-200 divide-y divide-gray-100">
              {todayActions.map((action) => (
                <div key={action.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 cursor-pointer">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${action.urgent ? "bg-red-500" : "bg-pdbm-blue"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800">{action.label}</div>
                    <div className="text-xs text-gray-400">{action.contact}</div>
                  </div>
                  <div className={`text-xs font-mono flex-shrink-0 ${action.urgent ? "text-red-500 font-semibold" : "text-gray-500"}`}>
                    {action.time}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Pipeline Snapshot Funnel */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Pipeline Funnel
            </h2>
            <div className="border border-gray-200 p-6 space-y-3">
              {funnelData.map((stage) => {
                const widthPct = maxFunnelValue > 0 ? (stage.value / maxFunnelValue) * 100 : 0;
                return (
                  <div key={stage.stage} className="flex items-center gap-4">
                    <div className="w-24 text-xs text-gray-500 text-right flex-shrink-0">{stage.stage}</div>
                    <div className="flex-1 relative h-8 bg-gray-50">
                      <div
                        className="absolute left-0 top-0 h-full bg-pdbm-blue opacity-80"
                        style={{ width: `${widthPct}%` }}
                      />
                      <div className="absolute inset-0 flex items-center px-3">
                        <span className="text-xs font-mono text-white relative z-10">
                          {formatCurrency(stage.value)}
                        </span>
                      </div>
                    </div>
                    <div className="w-8 text-xs text-gray-400 font-mono flex-shrink-0">{stage.count}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Activity Log */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Recent Activity
            </h2>
            <div className="border border-gray-200 divide-y divide-gray-100">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="mt-0.5 text-gray-400 flex-shrink-0">{activityIcon(activity.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800">{activity.description}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{activity.user}</div>
                  </div>
                  <div className="text-xs text-gray-400 font-mono flex-shrink-0">
                    {new Date(activity.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-8">
          {/* Deadline Ticker */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Upcoming Deadlines
            </h2>
            <div className="border border-gray-200 divide-y divide-gray-100">
              {upcomingDeadlines.map((opp) => {
                const days = daysUntil(opp.closeDate);
                const isUrgent = days <= 30;
                return (
                  <div key={opp.id} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-semibold text-gray-600">{opp.airportCode}</span>
                      <span className={`text-xs font-mono ${isUrgent ? "text-red-500 font-semibold" : "text-gray-400"}`}>
                        {days}d
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 leading-snug">{opp.nextAction}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Open Threads */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Open Threads
            </h2>
            <div className="border border-gray-200 divide-y divide-gray-100">
              {openThreads.map((thread) => (
                <div key={thread.id} className="px-4 py-3 hover:bg-gray-50 cursor-pointer">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-semibold text-pdbm-blue">{thread.opportunity}</span>
                    <span className="text-xs text-gray-400">{thread.age}</span>
                  </div>
                  <div className="text-xs text-gray-700 leading-snug">{thread.subject}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{thread.from}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageWrapper>
  );
}
