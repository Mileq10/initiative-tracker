export type Monster = {
  id: string;
  name: string;
  size: string;
  type: string;
  subtype: string;
  alignment: string;
  ac: number;
  acNote: string;
  hp: number;
  hitDice: string;
  speed: string;
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
  cr: number;
  crLabel: string;
  xp: number;
  senses: Record<string, string | number>;
  languages: string;
  vulnerabilities: string[];
  resistances: string[];
  immunities: string[];
  conditionImmunities: string[];
  traits: { name: string; desc: string }[];
  actions: { name: string; desc: string }[];
  reactions: { name: string; desc: string }[];
  legendary: { name: string; desc: string }[];
};

export type PartyMember = {
  id: string;
  name: string;
  maxHp: number;
  hp: number;
  ac: number;
  initBonus: number;
  level: number;
  color: string;
  notes: string;
};

export type StatKey = "hp" | "ac" | "initBonus" | "level";

export type SideSettings = {
  stats: Record<StatKey, boolean>;
  hpControls: boolean;
};

export type LayoutMode = "list" | "tiles";

export type Settings = {
  party: SideSettings;
  enemies: SideSettings;
  npcColor: string;
  layout: LayoutMode;
};

export type Side = "enemy" | "player" | "npc";

export type LootQuality = "weak" | "normal" | "good";

export type LootResult = {
  kind?: "item" | "coin" | "empty";
  quantity?: number;
  test?: string;
  locked?: boolean;
  edited?: boolean;
  label: string;
  detail: string;
  quality: LootQuality;
  dexterity: number | null;
};

export type Combatant = {
  groupId?: string;
  id: string;
  side: Side;
  name: string;
  monsterId?: string;
  partyId?: string;
  maxHp: number;
  hp: number;
  ac: number;
  dex: number;
  initBonus: number;
  initiative: number | null;
  crLabel?: string;
  xp?: number;
  color?: string;
  notes?: string;
  loot?: LootResult;
  skipped?: boolean;
};

export type SavedEncounter = {
  snapshot?: Session;
  id: string;
  name: string;
  savedAt: string;
  played?: boolean;
  enemies: Array<{
    groupId?: string;
    monsterId: string;
    name: string;
    maxHp: number;
    ac: number;
    dex: number;
    initBonus: number;
    crLabel?: string;
    xp?: number;
    side?: Side;
    notes?: string;
  }>;
};

export type GameSession = {
  id: string;
  name: string;
  encounters: SavedEncounter[];
};

export type Campaign = {
  lootRules?: LootRules;
  id: string;
  name: string;
  party: PartyMember[];
  sessions: GameSession[];
};

export const PLAYER_COLORS = ["#3f8f78", "#4d7ea8", "#c4a035", "#b56b3c", "#8a6bb5", "#c4536a", "#6a9a4a", "#d4784a"];

export const DEFAULT_NPC_COLOR = "#7d8ea3";

export const DEFAULT_SETTINGS: Settings = {
  party: {
    stats: { hp: false, ac: true, initBonus: true, level: true },
    hpControls: false,
  },
  enemies: {
    stats: { hp: true, ac: true, initBonus: true, level: false },
    hpControls: true,
  },
  npcColor: DEFAULT_NPC_COLOR,
  layout: "list",
};

export type Phase = "prep" | "fight" | "ended";

export type Session = {
  stats?: {damage:number;healing:number};
  waves?: boolean;
  wave?: number;
  legendary?: string;
  lair?: boolean;
  lairRound?: number;
  screen?: {actors: Record<string,{visible:boolean;alias:string}>; effects:string[]};
  hoard?: LootResult[];
  hoardCr?: string;
  rewards?: LootResult[];
  shares?: number;
  effects?: Effect[];
  reminders?: Reminder[];
  tempHp?: Record<string,number>;
  saves?: Record<string,{success:number; failure:number}>;
  deathSaves?: boolean;
  tieOrder?: string[];
  roster?: PartyMember[];
  events?: string[];
  undo?: Session[];
  redo?: Session[];
  encounterId: string | null;
  encounterName: string;
  enemies: Combatant[];
  joined: Record<string, number>;
  phase: Phase;
  turnId: string | null;
  round: number;
  played?: boolean;
  turnsStarted?: boolean;
};

export function abilityMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatMod(score: number): string {
  const mod = abilityMod(score);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export type Effect = {
  id: string;
  target: string;
  source: string;
  name: string;
  note: string;
  timing: "manual" | "start" | "end";
  anchor: string;
  mode: "duration" | "save" | "periodic";
  remaining: number;
  lastRound?: number;
};

export type Reminder = {
  text: string;
  effectId?: string;
};

export type LootRules = {
  profile: "poor" | "standard" | "generous" | "magic";
  tables: { scope: string; quality: LootQuality | "any"; entries: string[] }[];
};
