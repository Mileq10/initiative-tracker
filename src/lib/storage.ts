import { profiles, validEntry } from "./treasure.ts";
import { coins, validHoardCr } from "./loot.ts";
import type { LootResult } from "../types.ts";
import type { Combatant, Campaign, GameSession, PartyMember, SavedEncounter, Session, Settings } from "../types.ts";
import { DEFAULT_NPC_COLOR, DEFAULT_SETTINGS, PLAYER_COLORS } from "../types.ts";
import { putSession } from "./history.ts";
import { uid } from "./combat.ts";

const STORE_KEY = "dnd-tracker-v2";
const LEGACY_PARTY = "dnd-tracker-party";
const LEGACY_CATALOG = "dnd-tracker-catalog";
const LEGACY_SESSION = "dnd-tracker-session";

export type Store = {
  favorites?: string[];
  recent?: string[];
  autoSheet?: boolean;
  campaigns: Campaign[];
  activeCampaignId: string;
  activeSessionId: string;
  settings: Settings;
  sessions: Record<string, Session>;
};

type LegacyCampaign = {
  lootRules?: Campaign["lootRules"];
  id: string;
  name: string;
  party?: PartyMember[];
  encounters?: SavedEncounter[];
  sessions?: GameSession[];
};

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  return raw === null ? fallback : JSON.parse(raw) as T;
}

function withColor(member: PartyMember, index: number): PartyMember {
  return {
    ...member,
    color: member.color || PLAYER_COLORS[index % PLAYER_COLORS.length],
    level: member.level || 1,
    notes: member.notes ?? "",
  };
}

function normalizeSettings(raw: unknown): Settings {
  const value = raw as Partial<Settings> & { playerStats?: Partial<Settings["party"]["stats"]> } | null;
  if (value?.party && value?.enemies) {
    return {
      party: {
        stats: { ...DEFAULT_SETTINGS.party.stats, ...value.party.stats },
        hpControls: value.party.hpControls ?? DEFAULT_SETTINGS.party.hpControls,
      },
      enemies: {
        stats: { ...DEFAULT_SETTINGS.enemies.stats, ...value.enemies.stats },
        hpControls: value.enemies.hpControls ?? DEFAULT_SETTINGS.enemies.hpControls,
      },
      npcColor: value.npcColor || DEFAULT_NPC_COLOR,
      layout: value.layout === "tiles" ? "tiles" : "list",
    };
  }
  return {
    ...DEFAULT_SETTINGS,
    party: {
      stats: {
        ...DEFAULT_SETTINGS.party.stats,
        ac: value?.playerStats?.ac ?? true,
        initBonus: value?.playerStats?.initBonus ?? true,
        level: value?.playerStats?.level ?? true,
        hp: false,
      },
      hpControls: false,
    },
  };
}

function emptySession(): Session {
  return {
    encounterId: null,
    encounterName: "Nowa potyczka",
    enemies: [],
    joined: {},
    phase: "prep",
    turnId: null,
    round: 1,
    played: false,
    turnsStarted: false,
  };
}

function normalizeSession(session: Session | undefined): Session {
  const base = emptySession();
  if (!session) return base;
  return {
    ...base,
    ...session,
    enemies: session.enemies ?? [],
    joined: session.joined ?? {},
    encounterId: session.encounterId ?? null,
    phase: session.phase === "fight" || session.phase === "ended" ? session.phase : "prep",
    turnId: session.turnId ?? null,
    round: Number.isFinite(session.round) && session.round > 0 ? session.round : 1,
    played: Boolean(session.played),
    turnsStarted: session.turnsStarted ?? (session.phase === "fight" && session.turnId !== null),
  };
}

export function blankGameSession(index = 1): GameSession {
  return {
    id: uid("sess"),
    name: `Sesja ${index}`,
    encounters: [],
  };
}

function normalizeGameSession(session: GameSession, index: number): GameSession {
  return {
    id: session.id || uid("sess"),
    name: session.name?.trim() || `Sesja ${index}`,
    encounters: (session.encounters ?? []).map((encounter) => ({ ...encounter, played: Boolean(encounter.played) })),
  };
}

function normalizeCampaign(raw: LegacyCampaign, index: number): Campaign {
  const sessions =
    raw.sessions && raw.sessions.length > 0
      ? raw.sessions.map((session, sessionIndex) => normalizeGameSession(session, sessionIndex + 1))
      : [
          {
            ...blankGameSession(1),
            encounters: raw.encounters ?? [],
          },
        ];
  return {
    id: raw.id || uid("camp"),
    lootRules: raw.lootRules,
    name: raw.name?.trim() || `Kampania ${index}`,
    party: (raw.party ?? []).map(withColor),
    sessions,
  };
}

function liveSessions(
  campaigns: Campaign[],
  existing: Record<string, Session> | undefined,
): Record<string, Session> {
  const next: Record<string, Session> = {};
  for (const campaign of campaigns) {
    campaign.sessions.forEach((session, index) => {
      next[session.id] = normalizeSession(
        existing?.[session.id] ?? (index === 0 ? existing?.[campaign.id] : undefined),
      );
    });
  }
  return next;
}

function resolveActiveIds(campaigns: Campaign[], campaignId?: string, sessionId?: string) {
  const campaign = campaigns.find((item) => item.id === campaignId) ?? campaigns[0];
  const session = campaign.sessions.find((item) => item.id === sessionId) ?? campaign.sessions[0];
  return { activeCampaignId: campaign.id, activeSessionId: session.id };
}

function migrateLegacy(): Store | null {
  const party = read<PartyMember[] | null>(LEGACY_PARTY, null);
  const catalog = read<SavedEncounter[] | null>(LEGACY_CATALOG, null);
  const session = read<Session | null>(LEGACY_SESSION, null);
  if (!party && !catalog && !session) return null;
  const gameSession = { ...blankGameSession(1), encounters: catalog ?? [] };
  const campaign: Campaign = {
    id: uid("camp"),
    name: "Kampania 1",
    party: (party ?? []).map(withColor),
    sessions: [gameSession],
  };
  return {
    campaigns: [campaign],
    activeCampaignId: campaign.id,
    activeSessionId: gameSession.id,
    settings: DEFAULT_SETTINGS,
    sessions: { [gameSession.id]: normalizeSession(session ?? undefined) },
  };
}

function normalizeStore(existing: Store & { campaigns: LegacyCampaign[] }): Store {
  const campaigns = existing.campaigns.map((campaign, index) => normalizeCampaign(campaign, index + 1));
  const ids = resolveActiveIds(campaigns, existing.activeCampaignId, existing.activeSessionId);
  let store: Store = {
    favorites: Array.isArray(existing.favorites) ? existing.favorites : [],
    recent: Array.isArray(existing.recent) ? existing.recent : [],
    autoSheet: existing.autoSheet === true,
    campaigns,
    ...ids,
    settings: normalizeSettings(existing.settings),
    sessions: liveSessions(campaigns, existing.sessions),
  };
  for (const campaign of campaigns) {
    for (const game of campaign.sessions) {
      const session = store.sessions[game.id];
      if (session.phase === "prep") continue;
      // Older live fights shared the template ID and campaign roster.
      const linked = game.encounters.find(e => e.id === session.encounterId);
      if (!linked?.snapshot) {
        store = putSession(store, game.id, {...session, encounterId: uid("run"), roster: campaign.party});
      }
    }
  }
  return store;
}

export function storedText() {
  return localStorage.getItem(STORE_KEY);
}

export function loadStore(raw=storedText()): Store {
  if (raw !== null) return parseStoreBackup(raw);
  const migrated = migrateLegacy();
  if (migrated) return parseStoreBackup(JSON.stringify(migrated));
  const gameSession = blankGameSession(1);
  const campaign: Campaign = {
    id: uid("camp"),
    name: "Kampania 1",
    party: [],
    sessions: [gameSession],
  };
  return {
    campaigns: [campaign],
    activeCampaignId: campaign.id,
    activeSessionId: gameSession.id,
    settings: DEFAULT_SETTINGS,
    sessions: { [gameSession.id]: emptySession() },
  };
}

// Keep the event log on disk, but avoid duplicating up to 50 full rosters per fight.
function persistentFields(key: string, value: unknown) {
  return key === "undo" || key === "redo" ? undefined : value;
}

export class StoreConflict extends Error {}

export function saveStore(store: Store, expected?:string|null) {
  const text=JSON.stringify(store, persistentFields);
  if(expected!==undefined && storedText()!==expected) throw new StoreConflict();
  localStorage.setItem(STORE_KEY, text);
  return text;
}

export function blankSession(): Session {
  return emptySession();
}

type BackupFile = {
  app: "dnd-initiative-tracker";
  version: 2;
  exportedAt: string;
  store: Store;
};

export function serializeStore(store: Store): string {
  const backup: BackupFile = {
    app: "dnd-initiative-tracker",
    version: 2,
    exportedAt: new Date().toISOString(),
    store,
  };
  return `${JSON.stringify(backup, persistentFields, 2)}\n`;
}

export function downloadStore(store: Store) {
  downloadText(serializeStore(store),"tracker-inicjatywy");
}

export function downloadText(text:string, name:string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${name}-${stamp}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseStoreBackup(text: string): Store {
  let raw: unknown;
  try {
    raw = JSON.parse(text, persistentFields) as unknown;
  } catch {
    throw new Error("Plik nie jest poprawnym JSON-em");
  }
  const wrapped = raw as Partial<BackupFile> | null;
  if(wrapped?.app==="dnd-initiative-tracker" && wrapped.version!==2) throw new Error("Nieobsługiwana wersja kopii");
  const candidate = wrapped?.app === "dnd-initiative-tracker" ? wrapped.store : raw;
  if (!candidate || typeof candidate !== "object" || !Array.isArray((candidate as Store).campaigns) || (candidate as Store).campaigns.length === 0) {
    throw new Error("Plik nie zawiera kampanii trackera");
  }
  const backup = candidate as Store;
  const invalid = () => { throw new Error("Niepełne lub uszkodzone dane potyczki"); };
  const isMap=(value:unknown)=>value!==null && typeof value==="object" && !Array.isArray(value);
  const validId=(id:unknown)=>typeof id==="string" && !!id.trim() && !(id in Object.prototype);
  if(backup.sessions!==undefined && !isMap(backup.sessions)) invalid();
  const ids = new Set<string>();
  function checkId(id: string) {
    if (!validId(id) || ids.has(id)) invalid();
    ids.add(id);
  }
  function checkReward(item:LootResult) {
    if (typeof item.label !== "string" || !item.label.trim() ||
        (item.detail !== undefined && typeof item.detail !== "string") ||
        (item.test !== undefined && typeof item.test !== "string") ||
        (item.kind !== undefined && !["item","empty","coin"].includes(item.kind)) ||
        (item.kind === "coin" && !coins.some(coin=>coin===item.label)) ||
        (item.quantity !== undefined && (!Number.isSafeInteger(item.quantity) || item.quantity<1 || item.quantity>1_000_000_000)) ||
        (item.dexterity != null && !Number.isFinite(item.dexterity))) invalid();
  }
  function checkFields(actor:PartyMember | Combatant | SavedEncounter["enemies"][number]) {
    if(!actor || typeof actor.name!=="string" || !Number.isSafeInteger(actor.maxHp) || actor.maxHp<1 ||
      [actor.ac,actor.initBonus].some(n=>n!==undefined && !Number.isFinite(n)) ||
      (actor.notes!==undefined && typeof actor.notes!=="string") ||
      ("monsterId" in actor && actor.monsterId!==undefined && typeof actor.monsterId!=="string") ||
      ("crLabel" in actor && actor.crLabel!==undefined && typeof actor.crLabel!=="string") ||
      ("xp" in actor && actor.xp!==undefined && (!Number.isFinite(actor.xp) || actor.xp<0))) invalid();
  }
  function checkActor(actor: PartyMember | Combatant) {
    checkFields(actor);
    if (!validId(actor.id) || !Number.isSafeInteger(actor.hp) || actor.hp<0 || actor.hp>actor.maxHp) invalid();
  }
  function checkRoster(roster:PartyMember[]) {
    if(!Array.isArray(roster)) invalid();
    roster.forEach(checkActor);
    const members=new Set(roster.map(a=>a.id));
    if(members.size!==roster.length) invalid();
    return members;
  }
  function checkLive(live: Session,party:PartyMember[]) {
    if(!isMap(live) || !isMap(live.joined) || !Number.isSafeInteger(live.round) || live.round<1) invalid();
    if (!["prep","fight","ended"].includes(live.phase) || !Array.isArray(live.enemies) || typeof live.encounterName !== "string") invalid();
    if(live.wave!==undefined && live.wave<1) invalid();
    if(live.stats!==undefined && (!isMap(live.stats) || live.stats.damage===undefined || live.stats.healing===undefined)) invalid();
    if([live.wave,live.lairRound,live.stats?.damage,live.stats?.healing].some(n=>n!==undefined && (!Number.isSafeInteger(n)||n<0)) ||
      [live.waves,live.lair].some(flag=>flag!==undefined && typeof flag!=="boolean") ||
      (live.legendary!==undefined && typeof live.legendary!=="string")) invalid();
    const screen=live.screen;
    if(screen!==undefined && (!screen || !Array.isArray(screen.effects) || screen.effects.some(id=>typeof id!=="string") ||
      !isMap(screen.actors) || Object.values(screen.actors).some(r=>typeof r.alias!=="string" || typeof r.visible!=="boolean"))) invalid();
    const members=checkRoster(live.roster===undefined?party:live.roster);
    const queue=new Set<string>();
    for(const [id,initiative] of Object.entries(live.joined)){
      if(!members.has(id) || !Number.isFinite(initiative)) invalid();
      queue.add("player-"+id);
    }
    const actors=new Set(queue);
    for(const enemy of live.enemies){
      checkActor(enemy);
      if(actors.has(enemy.id) || !["enemy","npc"].includes(enemy.side) ||
        (enemy.initiative!=null && !Number.isFinite(enemy.initiative))) invalid();
      actors.add(enemy.id);
      if(enemy.initiative!==null) queue.add(enemy.id);
      if(enemy.loot!==undefined) checkReward(enemy.loot);
    }
    if(live.turnId!==null && !queue.has(live.turnId)) invalid();
    if(live.hoard !== undefined && (!Array.isArray(live.hoard) || ![0,3].includes(live.hoard.length))) invalid();
    if(live.rewards !== undefined && !Array.isArray(live.rewards)) invalid();
    live.hoard?.forEach(checkReward);
    live.rewards?.forEach(checkReward);
    if(live.shares !== undefined && (!Number.isInteger(live.shares) || live.shares<1 || live.shares>999)) invalid();
    if(live.hoardCr !== undefined && (typeof live.hoardCr !== "string" || !validHoardCr(live.hoardCr))) invalid();

    if (live.tieOrder !== undefined && (!Array.isArray(live.tieOrder) || live.tieOrder.some(id=>typeof id!=="string"))) invalid();
    if (live.effects !== undefined && (!Array.isArray(live.effects) || live.effects.some(e=>
      typeof e.id!=="string" || typeof e.name!=="string" || typeof e.note!=="string" ||
      typeof e.target!=="string" || typeof e.source!=="string" || typeof e.anchor!=="string" ||
      !["start","end","manual"].includes(e.timing) || !["duration","periodic","save"].includes(e.mode) ||
      !Number.isSafeInteger(e.remaining) || e.remaining<1))) invalid();
    if (live.reminders !== undefined && (!Array.isArray(live.reminders) ||
      live.reminders.some(r=>typeof r.text!=="string"))) invalid();
    if([live.tempHp,live.saves].some(v=>v!==undefined && !isMap(v))) invalid();
    if (Object.values(live.tempHp??{}).some(hp=>!Number.isSafeInteger(hp) || hp<0)) invalid();
    if (Object.values(live.saves??{}).some(s=>![s.success,s.failure].every(n=>Number.isInteger(n) && n>=0 && n<=3))) invalid();
    if (live.events !== undefined && (!Array.isArray(live.events) || live.events.some(e => typeof e !== "string"))) invalid();
  }
  for (const campaign of backup.campaigns) {
    checkId(campaign.id);
    if (typeof campaign.name !== "string" || !Array.isArray(campaign.party)) invalid();
    checkRoster(campaign.party);
    const rules=campaign.lootRules;
    if(rules !== undefined && (!Object.hasOwn(profiles,rules.profile) || !Array.isArray(rules.tables) ||
      rules.tables.some(table=>typeof table.scope!=="string" || !["any","weak","normal","good"].includes(table.quality) ||
        !Array.isArray(table.entries) || !table.entries.length || !table.entries.every(validEntry)))) invalid();
    if(campaign.sessions!==undefined && !Array.isArray(campaign.sessions)) invalid();
    const games = campaign.sessions ?? [{id: uid("legacy"), encounters:(campaign as LegacyCampaign).encounters}];
    for (const game of games) {
      checkId(game.id);
      if (!Array.isArray(game.encounters) || ("name" in game && typeof game.name!=="string")) invalid();
      for (const entry of game.encounters) {
        checkId(entry.id);
        if (typeof entry.name !== "string" || !Array.isArray(entry.enemies)) invalid();
        entry.enemies.forEach(checkFields);
        if (entry.snapshot!==undefined) {
          checkLive(entry.snapshot,campaign.party);
          if (entry.snapshot.encounterId !== entry.id) invalid();
        }
      }
    }
  }
  for(const [id,live] of Object.entries(backup.sessions??{})){
    const campaign=backup.campaigns.find(c=>c.id===id || c.sessions?.some(g=>g.id===id));
    if(!campaign) return invalid();
    checkLive(live,campaign.party);
  }
  return normalizeStore(candidate as Store & { campaigns: LegacyCampaign[] });
}
