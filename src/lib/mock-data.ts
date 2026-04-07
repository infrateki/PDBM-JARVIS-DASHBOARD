export interface Opportunity {
  id: string;
  name: string;
  airport: string;
  airportCode: string;
  value: number;
  stage: "Discovery" | "Qualified" | "Proposal" | "Negotiation" | "Closed Won" | "Closed Lost";
  probability: number;
  closeDate: string;
  owner: string;
  daysInStage: number;
  nextAction: string;
  lat: number;
  lng: number;
}

export interface Contact {
  id: string;
  name: string;
  title: string;
  organization: string;
  airport: string;
  email: string;
  phone: string;
  lastContact: string;
  sentiment: "positive" | "neutral" | "negative";
}

export interface Activity {
  id: string;
  type: "email" | "call" | "meeting" | "proposal" | "win" | "loss";
  description: string;
  opportunity?: string;
  contact?: string;
  timestamp: string;
  user: string;
}

export const opportunities: Opportunity[] = [
  {
    id: "opp-001",
    name: "MIA Terminal Development Program",
    airport: "Miami International Airport",
    airportCode: "MIA",
    value: 75500000,
    stage: "Proposal",
    probability: 60,
    closeDate: "2026-06-30",
    owner: "Sarah Chen",
    daysInStage: 14,
    nextAction: "Submit revised proposal by April 15",
    lat: 25.7959,
    lng: -80.2870,
  },
  {
    id: "opp-002",
    name: "JFK Terminal 6 Redevelopment",
    airport: "John F. Kennedy International Airport",
    airportCode: "JFK",
    value: 9500000000,
    stage: "Discovery",
    probability: 20,
    closeDate: "2027-12-31",
    owner: "Marcus Williams",
    daysInStage: 7,
    nextAction: "Schedule discovery meeting with Port Authority",
    lat: 40.6413,
    lng: -73.7781,
  },
  {
    id: "opp-003",
    name: "LAX Automated People Mover",
    airport: "Los Angeles International Airport",
    airportCode: "LAX",
    value: 4800000000,
    stage: "Qualified",
    probability: 35,
    closeDate: "2027-03-31",
    owner: "Sarah Chen",
    daysInStage: 22,
    nextAction: "Technical review meeting April 20",
    lat: 33.9425,
    lng: -118.4081,
  },
  {
    id: "opp-004",
    name: "ORD O'Hare Modernization Phase 2",
    airport: "O'Hare International Airport",
    airportCode: "ORD",
    value: 1200000000,
    stage: "Negotiation",
    probability: 75,
    closeDate: "2026-09-30",
    owner: "James Rodriguez",
    daysInStage: 31,
    nextAction: "Contract review call April 10",
    lat: 41.9742,
    lng: -87.9073,
  },
  {
    id: "opp-005",
    name: "DFW Terminal C Expansion",
    airport: "Dallas/Fort Worth International Airport",
    airportCode: "DFW",
    value: 890000000,
    stage: "Proposal",
    probability: 55,
    closeDate: "2026-08-15",
    owner: "Marcus Williams",
    daysInStage: 18,
    nextAction: "Presentation to board April 22",
    lat: 32.8998,
    lng: -97.0403,
  },
  {
    id: "opp-006",
    name: "ATL International Terminal Upgrade",
    airport: "Hartsfield-Jackson Atlanta International",
    airportCode: "ATL",
    value: 650000000,
    stage: "Qualified",
    probability: 40,
    closeDate: "2026-11-30",
    owner: "Sarah Chen",
    daysInStage: 9,
    nextAction: "RFQ response due April 30",
    lat: 33.6407,
    lng: -84.4277,
  },
  {
    id: "opp-007",
    name: "SEA North Satellite Expansion",
    airport: "Seattle-Tacoma International Airport",
    airportCode: "SEA",
    value: 450000000,
    stage: "Discovery",
    probability: 25,
    closeDate: "2027-06-30",
    owner: "James Rodriguez",
    daysInStage: 3,
    nextAction: "Initial scope call April 12",
    lat: 47.4502,
    lng: -122.3088,
  },
  {
    id: "opp-008",
    name: "DEN Great Hall Renovation",
    airport: "Denver International Airport",
    airportCode: "DEN",
    value: 770000000,
    stage: "Closed Won",
    probability: 100,
    closeDate: "2026-04-01",
    owner: "Marcus Williams",
    daysInStage: 0,
    nextAction: "Kickoff meeting April 15",
    lat: 39.8561,
    lng: -104.6737,
  },
  {
    id: "opp-009",
    name: "BOS Terminal E Expansion",
    airport: "Boston Logan International Airport",
    airportCode: "BOS",
    value: 320000000,
    stage: "Proposal",
    probability: 50,
    closeDate: "2026-07-31",
    owner: "Sarah Chen",
    daysInStage: 12,
    nextAction: "Submit technical proposal April 18",
    lat: 42.3656,
    lng: -71.0096,
  },
  {
    id: "opp-010",
    name: "SFO Terminal 3 Modernization",
    airport: "San Francisco International Airport",
    airportCode: "SFO",
    value: 580000000,
    stage: "Qualified",
    probability: 45,
    closeDate: "2026-10-31",
    owner: "James Rodriguez",
    daysInStage: 15,
    nextAction: "Stakeholder meeting April 14",
    lat: 37.6213,
    lng: -122.3790,
  },
  {
    id: "opp-011",
    name: "MCO South Terminal Complex",
    airport: "Orlando International Airport",
    airportCode: "MCO",
    value: 2100000000,
    stage: "Discovery",
    probability: 20,
    closeDate: "2028-06-30",
    owner: "Marcus Williams",
    daysInStage: 5,
    nextAction: "GOAA briefing April 16",
    lat: 28.4312,
    lng: -81.3081,
  },
  {
    id: "opp-012",
    name: "PHL Terminal D-E Connector",
    airport: "Philadelphia International Airport",
    airportCode: "PHL",
    value: 145000000,
    stage: "Negotiation",
    probability: 80,
    closeDate: "2026-05-31",
    owner: "Sarah Chen",
    daysInStage: 28,
    nextAction: "Final contract terms April 9",
    lat: 39.8721,
    lng: -75.2411,
  },
  {
    id: "opp-013",
    name: "IAH United Terminal Renovation",
    airport: "George Bush Intercontinental Airport",
    airportCode: "IAH",
    value: 430000000,
    stage: "Proposal",
    probability: 55,
    closeDate: "2026-09-15",
    owner: "James Rodriguez",
    daysInStage: 20,
    nextAction: "Value engineering session April 17",
    lat: 29.9902,
    lng: -95.3368,
  },
  {
    id: "opp-014",
    name: "MSP Terminal 2 Expansion",
    airport: "Minneapolis-Saint Paul International",
    airportCode: "MSP",
    value: 280000000,
    stage: "Discovery",
    probability: 25,
    closeDate: "2027-09-30",
    owner: "Marcus Williams",
    daysInStage: 8,
    nextAction: "MAC authority introduction April 24",
    lat: 44.8848,
    lng: -93.2223,
  },
  {
    id: "opp-015",
    name: "CLT Concourse A Extension",
    airport: "Charlotte Douglas International Airport",
    airportCode: "CLT",
    value: 195000000,
    stage: "Qualified",
    probability: 40,
    closeDate: "2026-12-31",
    owner: "Sarah Chen",
    daysInStage: 11,
    nextAction: "Technical presentation April 28",
    lat: 35.2144,
    lng: -80.9473,
  },
  {
    id: "opp-016",
    name: "BWI Pier D Renovation",
    airport: "Baltimore/Washington International",
    airportCode: "BWI",
    value: 98000000,
    stage: "Closed Lost",
    probability: 0,
    closeDate: "2026-03-15",
    owner: "James Rodriguez",
    daysInStage: 0,
    nextAction: "Post-mortem analysis",
    lat: 39.1754,
    lng: -76.6683,
  },
  {
    id: "opp-017",
    name: "PDX Airport Future Vision",
    airport: "Portland International Airport",
    airportCode: "PDX",
    value: 2800000000,
    stage: "Discovery",
    probability: 15,
    closeDate: "2029-12-31",
    owner: "Marcus Williams",
    daysInStage: 2,
    nextAction: "Port of Portland meeting April 11",
    lat: 45.5898,
    lng: -122.5951,
  },
  {
    id: "opp-018",
    name: "TPA Main Terminal Modernization",
    airport: "Tampa International Airport",
    airportCode: "TPA",
    value: 340000000,
    stage: "Proposal",
    probability: 50,
    closeDate: "2026-08-31",
    owner: "Sarah Chen",
    daysInStage: 16,
    nextAction: "HIRC presentation April 23",
    lat: 27.9755,
    lng: -82.5332,
  },
  {
    id: "opp-019",
    name: "SAN Terminal 2 West Expansion",
    airport: "San Diego International Airport",
    airportCode: "SAN",
    value: 425000000,
    stage: "Negotiation",
    probability: 70,
    closeDate: "2026-06-30",
    owner: "James Rodriguez",
    daysInStage: 25,
    nextAction: "Scope finalization April 13",
    lat: 32.7338,
    lng: -117.1933,
  },
];

export const contacts: Contact[] = [
  {
    id: "con-001",
    name: "Diana Reyes",
    title: "Chief Development Officer",
    organization: "Miami-Dade Aviation Department",
    airport: "MIA",
    email: "d.reyes@miami-airport.com",
    phone: "+1-305-876-7000",
    lastContact: "2026-04-03",
    sentiment: "positive",
  },
  {
    id: "con-002",
    name: "Robert Feinstein",
    title: "VP Capital Programs",
    organization: "Port Authority of NY & NJ",
    airport: "JFK",
    email: "rfeinstein@panynj.gov",
    phone: "+1-212-435-7000",
    lastContact: "2026-03-28",
    sentiment: "neutral",
  },
  {
    id: "con-003",
    name: "Patricia Wong",
    title: "Director of Construction",
    organization: "LAWA",
    airport: "LAX",
    email: "pwong@lawa.org",
    phone: "+1-310-646-5252",
    lastContact: "2026-04-01",
    sentiment: "positive",
  },
  {
    id: "con-004",
    name: "Thomas Kowalski",
    title: "Program Director",
    organization: "Chicago Department of Aviation",
    airport: "ORD",
    email: "tkowalski@cityofchicago.org",
    phone: "+1-773-686-2200",
    lastContact: "2026-04-05",
    sentiment: "positive",
  },
  {
    id: "con-005",
    name: "Angela Morrison",
    title: "SVP Facilities",
    organization: "DFW International Airport",
    airport: "DFW",
    email: "amorrison@dfwairport.com",
    phone: "+1-972-973-8888",
    lastContact: "2026-03-25",
    sentiment: "neutral",
  },
  {
    id: "con-006",
    name: "Kevin Baptiste",
    title: "Director Capital Investment",
    organization: "Hartsfield-Jackson Atlanta",
    airport: "ATL",
    email: "kbaptiste@atlanta-airport.com",
    phone: "+1-404-530-6600",
    lastContact: "2026-03-20",
    sentiment: "positive",
  },
  {
    id: "con-007",
    name: "Susan Park",
    title: "Chief of Planning",
    organization: "Port of Seattle",
    airport: "SEA",
    email: "spark@portseattle.org",
    phone: "+1-206-787-5388",
    lastContact: "2026-04-04",
    sentiment: "neutral",
  },
  {
    id: "con-008",
    name: "Michael Torres",
    title: "Executive Director",
    organization: "Denver International Airport",
    airport: "DEN",
    email: "mtorres@flydenver.com",
    phone: "+1-303-342-2000",
    lastContact: "2026-04-06",
    sentiment: "positive",
  },
  {
    id: "con-009",
    name: "Jennifer Walsh",
    title: "Director of Development",
    organization: "Massport",
    airport: "BOS",
    email: "jwalsh@massport.com",
    phone: "+1-617-561-1800",
    lastContact: "2026-03-31",
    sentiment: "positive",
  },
  {
    id: "con-010",
    name: "David Nakamura",
    title: "VP Planning & Development",
    organization: "SFO Airport Commission",
    airport: "SFO",
    email: "dnakamura@flysfo.com",
    phone: "+1-650-821-8211",
    lastContact: "2026-03-22",
    sentiment: "neutral",
  },
  {
    id: "con-011",
    name: "Lisa Okonkwo",
    title: "Deputy Director",
    organization: "Greater Orlando Aviation Authority",
    airport: "MCO",
    email: "lokonkwo@goaa.net",
    phone: "+1-407-825-2001",
    lastContact: "2026-03-18",
    sentiment: "positive",
  },
  {
    id: "con-012",
    name: "Carlos Mendoza",
    title: "Director Capital Programs",
    organization: "Philadelphia Airport",
    airport: "PHL",
    email: "cmendoza@phl.org",
    phone: "+1-215-937-6937",
    lastContact: "2026-04-05",
    sentiment: "positive",
  },
];

export const activities: Activity[] = [
  {
    id: "act-001",
    type: "win",
    description: "Closed DEN Great Hall Renovation — $770M contract signed",
    opportunity: "opp-008",
    contact: "con-008",
    timestamp: "2026-04-01T14:30:00Z",
    user: "Marcus Williams",
  },
  {
    id: "act-002",
    type: "meeting",
    description: "Q2 strategy review with Diana Reyes — MIA proposal refinement",
    opportunity: "opp-001",
    contact: "con-001",
    timestamp: "2026-04-03T10:00:00Z",
    user: "Sarah Chen",
  },
  {
    id: "act-003",
    type: "email",
    description: "Sent revised scope document to PHL team",
    opportunity: "opp-012",
    contact: "con-012",
    timestamp: "2026-04-04T09:15:00Z",
    user: "Sarah Chen",
  },
  {
    id: "act-004",
    type: "call",
    description: "Contract terms call with ORD — aligned on fee structure",
    opportunity: "opp-004",
    contact: "con-004",
    timestamp: "2026-04-05T15:00:00Z",
    user: "James Rodriguez",
  },
  {
    id: "act-005",
    type: "proposal",
    description: "Submitted technical approach for BOS Terminal E",
    opportunity: "opp-009",
    contact: "con-009",
    timestamp: "2026-04-06T11:00:00Z",
    user: "Sarah Chen",
  },
  {
    id: "act-006",
    type: "loss",
    description: "BWI Pier D Renovation — awarded to competitor",
    opportunity: "opp-016",
    contact: undefined,
    timestamp: "2026-03-15T16:00:00Z",
    user: "James Rodriguez",
  },
  {
    id: "act-007",
    type: "meeting",
    description: "Initial discovery call with SEA North Satellite team",
    opportunity: "opp-007",
    contact: "con-007",
    timestamp: "2026-04-04T14:00:00Z",
    user: "James Rodriguez",
  },
  {
    id: "act-008",
    type: "call",
    description: "Stakeholder alignment call — SFO Terminal 3 scope",
    opportunity: "opp-010",
    contact: "con-010",
    timestamp: "2026-04-05T11:30:00Z",
    user: "James Rodriguez",
  },
];

export function formatCurrency(value: number): string {
  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  return `$${(value / 1_000).toFixed(0)}K`;
}

export function getTotalPipelineValue(): number {
  return opportunities
    .filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage))
    .reduce((sum, o) => sum + o.value, 0);
}

export function getWeightedPipelineValue(): number {
  return opportunities
    .filter((o) => !["Closed Won", "Closed Lost"].includes(o.stage))
    .reduce((sum, o) => sum + o.value * (o.probability / 100), 0);
}

export function getStageCount(stage: string): number {
  return opportunities.filter((o) => o.stage === stage).length;
}

export function getStageValue(stage: string): number {
  return opportunities
    .filter((o) => o.stage === stage)
    .reduce((sum, o) => sum + o.value, 0);
}
