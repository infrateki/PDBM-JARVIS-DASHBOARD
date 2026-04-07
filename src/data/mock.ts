export type Tier = "T1" | "T2" | "T3";
export type Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Priority = "HIGH" | "MEDIUM" | "LOW";
export type Region = "North America" | "LATAM" | "Caribbean" | "Europe" | "Asia-Pacific";

export interface Opportunity {
  id: string;
  name: string;
  solicitation: string;
  airport_code: string;
  company: string;
  value_usd: number;
  stage: Stage;
  tier: Tier;
  bim_score: number;
  due_date: string;
  region: Region;
  description: string;
  priority: Priority;
  bim_required: boolean;
  outreach_status: "Not Started" | "In Progress" | "Responded" | "No Response";
  contact_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  name: string;
  title: string;
  company: string;
  airports: string[];
  tier: Tier;
  temperature: "Hot" | "Warm" | "Cold";
  email?: string;
  linkedin?: string;
  phone?: string;
  outreach_status: "Active" | "Snoozed" | "Done" | "Pending";
  last_contact?: string;
  notes?: string;
}

export interface ActivityEntry {
  id: string;
  action: string;
  actor: "Jarvis" | "Jorge" | "Gonzalo" | "System";
  timestamp: string;
  status: "success" | "pending" | "error";
  details?: string;
}

export interface OpenThread {
  id: string;
  title: string;
  opportunity_id?: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  status: "active" | "snoozed";
  snoozed_until?: string;
}

export interface DailyAction {
  id: string;
  opportunity_id: string;
  opportunity_name: string;
  airport_code: string;
  tier: Tier;
  action_type: "Outreach" | "Follow-up" | "Research" | "Review" | "Deadline";
  title: string;
  message_snippet?: string;
  priority: Priority;
  created_at: string;
  is_done: boolean;
}

// ─── OPPORTUNITIES ──────────────────────────────────────────────────────────

const now = new Date();
const d = (days: number) => {
  const dt = new Date(now);
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().split("T")[0];
};

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp_001",
    name: "MIA Cargo Area 4 BIM Services",
    solicitation: "CA004A",
    airport_code: "MIA",
    company: "Miami-Dade Aviation",
    value_usd: 75_500_000,
    stage: 4,
    tier: "T1",
    bim_score: 9.5,
    due_date: d(8),
    region: "North America",
    description: "BIM coordination and Revit modeling for MIA Cargo Area 4 expansion. Full CDE setup, clash detection, LOD 400.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    contact_id: "con_001",
    created_at: d(-45),
    updated_at: d(-2),
  },
  {
    id: "opp_002",
    name: "JFK Terminal 1 Redevelopment BIM",
    solicitation: "T1-RFP-2026",
    airport_code: "JFK",
    company: "JFKIAT",
    value_usd: 9_500_000_000,
    stage: 2,
    tier: "T1",
    bim_score: 10,
    due_date: d(45),
    region: "North America",
    description: "Full BIM services for $9.5B JFK Terminal 1 Redevelopment. Federated model, coordination, IFC delivery.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    contact_id: "con_002",
    created_at: d(-30),
    updated_at: d(-1),
  },
  {
    id: "opp_003",
    name: "ORD Terminal Area Plan BIM",
    solicitation: "TAP-2026-BIM",
    airport_code: "ORD",
    company: "City of Chicago / CDA",
    value_usd: 8_500_000_000,
    stage: 1,
    tier: "T1",
    bim_score: 9.8,
    due_date: d(60),
    region: "North America",
    description: "O'Hare Terminal Area Plan — BIM coordination services for multi-terminal expansion. Revit, Navisworks, full CDE.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-15),
    updated_at: d(-3),
  },
  {
    id: "opp_004",
    name: "GIG Terminal 3 BIM Coordination",
    solicitation: "GIG-T3-BIM",
    airport_code: "GIG",
    company: "Infraero / RIOgaleão",
    value_usd: 450_000_000,
    stage: 3,
    tier: "T1",
    bim_score: 8.5,
    due_date: d(22),
    region: "LATAM",
    description: "BIM coordination for GIG Terminal 3 expansion. MEP coordination, clash detection, IFC handover.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    contact_id: "con_003",
    created_at: d(-20),
    updated_at: d(-5),
  },
  {
    id: "opp_005",
    name: "AEP Ezeiza Modernization BIM",
    solicitation: "AEP-MOD-2026",
    airport_code: "AEP",
    company: "Aeropuertos Argentina 2000",
    value_usd: 320_000_000,
    stage: 2,
    tier: "T1",
    bim_score: 7.5,
    due_date: d(35),
    region: "LATAM",
    description: "BIM services for Ezeiza International modernization. Revit modeling, coordination, CDE implementation.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-25),
    updated_at: d(-8),
  },
  {
    id: "opp_006",
    name: "LAX TBIT BIM Subcontract",
    solicitation: "TBIT-SUB-2026",
    airport_code: "LAX",
    company: "AECOM",
    value_usd: 24_500_000,
    stage: 5,
    tier: "T2",
    bim_score: 8.0,
    due_date: d(12),
    region: "North America",
    description: "BIM subcontract for LAX Tom Bradley International Terminal renovation. MEP coordination, clash detection.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "Responded",
    contact_id: "con_004",
    created_at: d(-60),
    updated_at: d(-1),
  },
  {
    id: "opp_007",
    name: "DFW Terminal E Expansion",
    solicitation: "DFW-TE-RFQ",
    airport_code: "DFW",
    company: "DFW International Airport",
    value_usd: 185_000_000,
    stage: 3,
    tier: "T2",
    bim_score: 7.0,
    due_date: d(28),
    region: "North America",
    description: "MEP design and BIM coordination for DFW Terminal E expansion. Revit modeling and coordination required.",
    priority: "MEDIUM",
    bim_required: true,
    outreach_status: "In Progress",
    created_at: d(-18),
    updated_at: d(-4),
  },
  {
    id: "opp_008",
    name: "SJU Terminal B Rehabilitation",
    solicitation: "SJU-TB-2026",
    airport_code: "SJU",
    company: "Puerto Rico Ports Authority",
    value_usd: 95_000_000,
    stage: 4,
    tier: "T2",
    bim_score: 7.5,
    due_date: d(19),
    region: "Caribbean",
    description: "BIM modeling and coordination for SJU Terminal B rehabilitation. Full Revit model delivery required.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    contact_id: "con_005",
    created_at: d(-35),
    updated_at: d(-3),
  },
  {
    id: "opp_009",
    name: "MIA Concourse H BIM",
    solicitation: "CH-BIM-2026",
    airport_code: "MIA",
    company: "Miami-Dade Aviation / Turner",
    value_usd: 42_000_000,
    stage: 3,
    tier: "T2",
    bim_score: 8.5,
    due_date: d(31),
    region: "North America",
    description: "BIM coordination for MIA Concourse H expansion. Existing client relationship with Turner.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    created_at: d(-22),
    updated_at: d(-2),
  },
  {
    id: "opp_010",
    name: "HNL Mauka Concourse BIM",
    solicitation: "HNL-MC-RFP",
    airport_code: "HNL",
    company: "Hawaii DOT Airports",
    value_usd: 67_000_000,
    stage: 2,
    tier: "T2",
    bim_score: 7.0,
    due_date: d(50),
    region: "North America",
    description: "BIM services for Honolulu Mauka Concourse project. MEP coordination, Revit modeling.",
    priority: "MEDIUM",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-10),
    updated_at: d(-7),
  },
  {
    id: "opp_011",
    name: "BOG El Dorado Terminal BIM",
    solicitation: "BOG-T1-BIM",
    airport_code: "BOG",
    company: "OPAIN S.A.",
    value_usd: 180_000_000,
    stage: 2,
    tier: "T1",
    bim_score: 7.5,
    due_date: d(40),
    region: "LATAM",
    description: "BIM coordination and modeling for El Dorado International Terminal expansion.",
    priority: "MEDIUM",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-12),
    updated_at: d(-6),
  },
  {
    id: "opp_012",
    name: "SEA North Satellite BIM Sub",
    solicitation: "SEA-NS-SUB",
    airport_code: "SEA",
    company: "Skanska USA",
    value_usd: 18_500_000,
    stage: 6,
    tier: "T2",
    bim_score: 9.0,
    due_date: d(5),
    region: "North America",
    description: "BIM subcontract for SEA North Satellite project. Existing client Skanska. Revit and Navisworks required.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "Responded",
    contact_id: "con_006",
    created_at: d(-90),
    updated_at: d(-1),
  },
  {
    id: "opp_013",
    name: "LIM Jorge Chavez BIM Services",
    solicitation: "LIM-T2-BIM",
    airport_code: "LIM",
    company: "Lima Airport Partners",
    value_usd: 250_000_000,
    stage: 1,
    tier: "T2",
    bim_score: 6.5,
    due_date: d(75),
    region: "LATAM",
    description: "BIM services for Jorge Chavez International Airport terminal expansion phase 2.",
    priority: "MEDIUM",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-5),
    updated_at: d(-5),
  },
  {
    id: "opp_014",
    name: "EWR Terminal A Modernization",
    solicitation: "EWR-TA-MOD",
    airport_code: "EWR",
    company: "Port Authority NY/NJ",
    value_usd: 130_000_000,
    stage: 3,
    tier: "T3",
    bim_score: 5.5,
    due_date: d(42),
    region: "North America",
    description: "MEP coordination and engineering design for EWR Terminal A modernization.",
    priority: "MEDIUM",
    bim_required: false,
    outreach_status: "In Progress",
    created_at: d(-28),
    updated_at: d(-5),
  },
  {
    id: "opp_015",
    name: "GYE Guayaquil Airport BIM",
    solicitation: "GYE-BIM-2026",
    airport_code: "GYE",
    company: "TAGSA",
    value_usd: 85_000_000,
    stage: 2,
    tier: "T3",
    bim_score: 6.0,
    due_date: d(55),
    region: "LATAM",
    description: "BIM coordination for Guayaquil José Joaquín de Olmedo expansion.",
    priority: "MEDIUM",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-8),
    updated_at: d(-8),
  },
  {
    id: "opp_016",
    name: "DEN South Terminal Connector BIM",
    solicitation: "DEN-STC-BIM",
    airport_code: "DEN",
    company: "Denver International Airport",
    value_usd: 215_000_000,
    stage: 4,
    tier: "T2",
    bim_score: 8.0,
    due_date: d(16),
    region: "North America",
    description: "BIM coordination for DEN South Terminal Connector project. Revit, Navisworks, CDE required.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "In Progress",
    contact_id: "con_007",
    created_at: d(-40),
    updated_at: d(-2),
  },
  {
    id: "opp_017",
    name: "IAD Main Terminal BIM Assessment",
    solicitation: "IAD-MT-BIM",
    airport_code: "IAD",
    company: "Metropolitan Washington Airports",
    value_usd: 48_000_000,
    stage: 3,
    tier: "T3",
    bim_score: 5.0,
    due_date: d(38),
    region: "North America",
    description: "BIM assessment and modeling services for IAD Main Terminal renovation planning.",
    priority: "LOW",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-15),
    updated_at: d(-10),
  },
  {
    id: "opp_018",
    name: "UIO Quito Airport Expansion BIM",
    solicitation: "UIO-EXP-BIM",
    airport_code: "UIO",
    company: "Quiport",
    value_usd: 110_000_000,
    stage: 1,
    tier: "T3",
    bim_score: 5.5,
    due_date: d(80),
    region: "LATAM",
    description: "BIM services for Quito Mariscal Sucre International Airport expansion.",
    priority: "LOW",
    bim_required: true,
    outreach_status: "Not Started",
    created_at: d(-3),
    updated_at: d(-3),
  },
  {
    id: "opp_019",
    name: "MIA North Terminal BIM Sub",
    solicitation: "NT-BIM-SUB",
    airport_code: "MIA",
    company: "Jacobs Engineering",
    value_usd: 12_500_000,
    stage: 7,
    tier: "T2",
    bim_score: 9.0,
    due_date: d(-30),
    region: "North America",
    description: "WON — BIM subcontract for MIA North Terminal renovation. Existing client Jacobs.",
    priority: "HIGH",
    bim_required: true,
    outreach_status: "Responded",
    contact_id: "con_008",
    created_at: d(-120),
    updated_at: d(-30),
  },
];

// ─── CONTACTS ───────────────────────────────────────────────────────────────

export const CONTACTS: Contact[] = [
  {
    id: "con_001",
    name: "Sarah Hammitt Colas",
    title: "VP Business Development",
    company: "Arcadis",
    airports: ["MIA", "LAX"],
    tier: "T1",
    temperature: "Hot",
    email: "s.hammitt@arcadis.com",
    linkedin: "sarahhammittcolas",
    outreach_status: "Active",
    last_contact: d(-3),
    notes: "Key contact for MIA CA004A. Very responsive. Met at ACI-NA conference.",
  },
  {
    id: "con_002",
    name: "Larry Schneider",
    title: "Director of Aviation Programs",
    company: "HNTB",
    airports: ["JFK", "EWR", "LGA"],
    tier: "T1",
    temperature: "Warm",
    email: "lschneider@hntb.com",
    linkedin: "larryschneiderhntb",
    outreach_status: "Active",
    last_contact: d(-7),
    notes: "HNTB leads on JFK T1. Need to follow up re: BIM sub opportunity.",
  },
  {
    id: "con_003",
    name: "Carlos Mendoza",
    title: "Technical Director",
    company: "RIOgaleão",
    airports: ["GIG", "SDU"],
    tier: "T1",
    temperature: "Warm",
    linkedin: "carlosmendozagig",
    outreach_status: "Active",
    last_contact: d(-10),
    notes: "Portuguese speaker. Prefers WhatsApp. Key for GIG T3.",
  },
  {
    id: "con_004",
    name: "Brent Mutti",
    title: "Senior Project Manager",
    company: "Kimley-Horn",
    airports: ["LAX", "BUR", "LGB"],
    tier: "T2",
    temperature: "Hot",
    email: "bmutti@kimley-horn.com",
    linkedin: "brentmutti",
    outreach_status: "Active",
    last_contact: d(-2),
    notes: "LAX TBIT lead PM. Very receptive to BIM sub conversation.",
  },
  {
    id: "con_005",
    name: "Tom Richards",
    title: "Aviation Market Leader",
    company: "STV Group",
    airports: ["SJU", "BQN"],
    tier: "T2",
    temperature: "Warm",
    email: "trichards@stvinc.com",
    linkedin: "tomrichardsstv",
    outreach_status: "Active",
    last_contact: d(-5),
    notes: "STV is prime on SJU Terminal B. Expressed interest in BIM sub.",
  },
  {
    id: "con_006",
    name: "Jennifer Walsh",
    title: "BIM Manager",
    company: "Skanska USA Building",
    airports: ["SEA", "PDX"],
    tier: "T2",
    temperature: "Hot",
    email: "jennifer.walsh@skanska.com",
    linkedin: "jenniferwalshskanska",
    outreach_status: "Active",
    last_contact: d(-1),
    notes: "Direct BIM relationship. SEA North Satellite shortlisted.",
  },
  {
    id: "con_007",
    name: "Marcus Thompson",
    title: "Aviation Director",
    company: "HDR Engineering",
    airports: ["DEN", "DFW"],
    tier: "T2",
    temperature: "Warm",
    email: "m.thompson@hdrinc.com",
    linkedin: "marcusthompsonhdr",
    outreach_status: "Active",
    last_contact: d(-6),
    notes: "HDR prime on DEN South Terminal Connector. Key decision maker.",
  },
  {
    id: "con_008",
    name: "Patricia Okafor",
    title: "Project Director",
    company: "Jacobs Engineering",
    airports: ["MIA", "FLL"],
    tier: "T2",
    temperature: "Hot",
    email: "p.okafor@jacobs.com",
    linkedin: "patriciaokafor",
    outreach_status: "Done",
    last_contact: d(-30),
    notes: "Won MIA North Terminal sub. Building relationship for future work.",
  },
  {
    id: "con_009",
    name: "Roberto Suárez",
    title: "CEO",
    company: "OPAIN S.A.",
    airports: ["BOG"],
    tier: "T1",
    temperature: "Cold",
    linkedin: "robertosuarezopain",
    outreach_status: "Pending",
    notes: "Concession holder BOG. Need Spanish outreach. Key LATAM target.",
  },
  {
    id: "con_010",
    name: "David Kim",
    title: "BIM Coordinator",
    company: "AECOM",
    airports: ["LAX", "SFO", "OAK"],
    tier: "T2",
    temperature: "Warm",
    email: "david.kim@aecom.com",
    linkedin: "davidkimaecom",
    outreach_status: "Active",
    last_contact: d(-4),
    notes: "LAX account. AECOM has significant portfolio. Multiple sub opps.",
  },
  {
    id: "con_011",
    name: "Gonzalo Fernández",
    title: "Aviation Practice Lead",
    company: "WSP",
    airports: ["MIA", "GIG", "AEP"],
    tier: "T1",
    temperature: "Warm",
    email: "gonzalo.fernandez@wsp.com",
    linkedin: "gonzalofernandezwsp",
    outreach_status: "Active",
    last_contact: d(-8),
    notes: "WSP LATAM aviation. Bilingual. Key for LATAM pipeline.",
  },
  {
    id: "con_012",
    name: "Christine Park",
    title: "Senior PM",
    company: "Turner Construction",
    airports: ["MIA", "JFK", "ORD"],
    tier: "T1",
    temperature: "Hot",
    email: "c.park@tcco.com",
    linkedin: "christineparkcm",
    outreach_status: "Active",
    last_contact: d(-2),
    notes: "Turner on MIA Concourse H. Existing relationship. High value.",
  },
];

// ─── ACTIVITY LOG ────────────────────────────────────────────────────────────

export const ACTIVITY_LOG: ActivityEntry[] = [
  {
    id: "act_001",
    action: "Moved MIA CA004A → Stage 4: Proposal",
    actor: "Jorge",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "Stage updated after client call confirming proposal request",
  },
  {
    id: "act_002",
    action: "Generated 3 LinkedIn outreach messages for JFK T1",
    actor: "Jarvis",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "Messages generated for Larry Schneider (HNTB), Tom Richards (STV), Jennifer Walsh (Skanska)",
  },
  {
    id: "act_003",
    action: "BIM score calculated for BOG El Dorado: 7.5/10",
    actor: "Jarvis",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "T1 keywords: BIM (+3), Revit (+3). Aviation: BOG (+1). Target airport bonus (+2)",
  },
  {
    id: "act_004",
    action: "SEA North Satellite advanced to Shortlist (Stage 6)",
    actor: "System",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "GHL sync triggered stage update from Proposal to Shortlist",
  },
  {
    id: "act_005",
    action: "Portal scan: 4 new opportunities found on SAM.gov",
    actor: "Jarvis",
    timestamp: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
    status: "pending",
    details: "Scanning aviation + BIM keywords. 4 matches pending Jorge review",
  },
  {
    id: "act_006",
    action: "Contact added: Jennifer Walsh (Skanska SEA)",
    actor: "Jorge",
    timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "Added from LinkedIn connection. Linked to SEA North Satellite",
  },
  {
    id: "act_007",
    action: "GHL sync completed: 19 opportunities synced",
    actor: "System",
    timestamp: new Date(Date.now() - 52 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "15-minute sync cycle. 2 stage updates applied from GHL",
  },
  {
    id: "act_008",
    action: "Weekly Intel Digest generated (Week of Apr 7)",
    actor: "Jarvis",
    timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "Pipeline: $38.6B total. 3 T1 moves this week. 2 new T1 opps added.",
  },
  {
    id: "act_009",
    action: "Error: GHL API rate limit hit during sync",
    actor: "System",
    timestamp: new Date(Date.now() - 76 * 60 * 60 * 1000).toISOString(),
    status: "error",
    details: "Rate limit exceeded. Retry scheduled in 15 minutes. 3 records pending sync.",
  },
  {
    id: "act_010",
    action: "Proposal template generated for LAX TBIT",
    actor: "Jarvis",
    timestamp: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    status: "success",
    details: "SOQ intro + compliance matrix generated. Ready for Jorge review.",
  },
];

// ─── OPEN THREADS ────────────────────────────────────────────────────────────

export const OPEN_THREADS: OpenThread[] = [
  {
    id: "thr_001",
    title: "GC BIM Sub – MIA CA004A",
    opportunity_id: "opp_001",
    last_message: "Sarah confirmed they need a BIM sub by Apr 15. Rate TBD. Waiting on scope.",
    last_message_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    unread_count: 2,
    status: "active",
  },
  {
    id: "thr_002",
    title: "JFK T1 – Teaming Strategy",
    opportunity_id: "opp_002",
    last_message: "HNTB confirmed as prime. Need to position as BIM-only sub. Larry meeting set.",
    last_message_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    status: "active",
  },
  {
    id: "thr_003",
    title: "SEA North Satellite – Shortlist Next Steps",
    opportunity_id: "opp_012",
    last_message: "Jennifer says decision by April 12. Need final pricing by April 10.",
    last_message_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    unread_count: 1,
    status: "active",
  },
  {
    id: "thr_004",
    title: "GIG T3 – Portuguese Outreach",
    opportunity_id: "opp_004",
    last_message: "Carlos responded! Interested in meeting. Proposing video call next week.",
    last_message_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    status: "active",
  },
  {
    id: "thr_005",
    title: "LATAM Pipeline Review – Q2",
    last_message: "Gonzalo reviewing BOG, AEP, GYE opportunities for LATAM strategy.",
    last_message_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    status: "snoozed",
    snoozed_until: d(3),
  },
  {
    id: "thr_006",
    title: "DEN South Terminal – Rate Negotiation",
    opportunity_id: "opp_016",
    last_message: "Marcus (HDR) wants rates by April 23. Reviewing with Julio.",
    last_message_at: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    unread_count: 0,
    status: "active",
  },
];

// ─── DAILY ACTIONS ───────────────────────────────────────────────────────────

export const DAILY_ACTIONS: DailyAction[] = [
  {
    id: "da_001",
    opportunity_id: "opp_012",
    opportunity_name: "SEA North Satellite",
    airport_code: "SEA",
    tier: "T2",
    action_type: "Deadline",
    title: "Final pricing due to Skanska — 3 days",
    message_snippet: "Jennifer needs pricing by April 10. Confirm labor rates with Julio.",
    priority: "HIGH",
    created_at: new Date().toISOString(),
    is_done: false,
  },
  {
    id: "da_002",
    opportunity_id: "opp_001",
    opportunity_name: "MIA CA004A",
    airport_code: "MIA",
    tier: "T1",
    action_type: "Follow-up",
    title: "Follow up with Sarah Hammitt — scope clarification",
    message_snippet: "Waiting on BIM scope details. Last contact 3 days ago.",
    priority: "HIGH",
    created_at: new Date().toISOString(),
    is_done: false,
  },
  {
    id: "da_003",
    opportunity_id: "opp_006",
    opportunity_name: "LAX TBIT",
    airport_code: "LAX",
    tier: "T2",
    action_type: "Deadline",
    title: "LAX TBIT proposal due in 12 days",
    message_snippet: "Proposal deadline Apr 19. Brent confirmed scope. Need deliverables list.",
    priority: "HIGH",
    created_at: new Date().toISOString(),
    is_done: false,
  },
  {
    id: "da_004",
    opportunity_id: "opp_002",
    opportunity_name: "JFK T1",
    airport_code: "JFK",
    tier: "T1",
    action_type: "Outreach",
    title: "Send JFK T1 teaming letter to HNTB",
    message_snippet: "Larry confirmed interest. Send formal teaming letter today.",
    priority: "HIGH",
    created_at: new Date().toISOString(),
    is_done: false,
  },
  {
    id: "da_005",
    opportunity_id: "opp_016",
    opportunity_name: "DEN South Terminal",
    airport_code: "DEN",
    tier: "T2",
    action_type: "Follow-up",
    title: "Review DEN rate sheet with Julio",
    message_snippet: "Marcus (HDR) wants rates by Apr 23. Internal review needed.",
    priority: "MEDIUM",
    created_at: new Date().toISOString(),
    is_done: false,
  },
];

// ─── PIPELINE SUMMARY ────────────────────────────────────────────────────────

export function getPipelineSnapshot() {
  const stages = [1, 2, 3, 4, 5, 6, 7];
  return stages.map((stage) => {
    const opps = OPPORTUNITIES.filter((o) => o.stage === stage);
    return {
      stage,
      count: opps.length,
      value: opps.reduce((sum, o) => sum + o.value_usd, 0),
    };
  });
}

export function getTotalPipelineValue(): number {
  return OPPORTUNITIES.reduce((sum, o) => sum + o.value_usd, 0);
}

export function getUpcomingDeadlines(limit = 10): Opportunity[] {
  const future = OPPORTUNITIES.filter((o) => new Date(o.due_date) > new Date());
  return future
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, limit);
}
