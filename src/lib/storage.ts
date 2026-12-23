import type { Campaign, GameSession, PartyMember, SavedEncounter, Session, Settings } from "../types";
import { DEFAULT_NPC_COLOR, DEFAULT_SETTINGS, PLAYER_COLORS } from "../types";
import { uid } from "./combat";

const STORE_KEY = "dnd-tracker-v2";
const LEGACY_PARTY = "dnd-tracker-party";
const LEGACY_CATALOG = "dnd-tracker-catalog";
const LEGACY_SESSION = "dnd-tracker-session";

export type Store = {
  campaigns: Campaign[];
  activeCampaignId: string;
  activeSessionId: string;
  settings: Settings;
  sessions: Record<string, Session>;
};

type LegacyCampaign = {
  id: string;
  name: string;
  party?: PartyMember[];
  encounters?: SavedEncounter[];
  sessions?: GameSession[];
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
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

export function loadStore(): Store {
  const existing = read<(Store & { campaigns: LegacyCampaign[] }) | null>(STORE_KEY, null);
  if (existing?.campaigns?.length) {
    const campaigns = existing.campaigns.map((campaign, index) => normalizeCampaign(campaign, index + 1));
    const ids = resolveActiveIds(campaigns, existing.activeCampaignId, existing.activeSessionId);
    return {
      campaigns,
      ...ids,
      settings: normalizeSettings(existing.settings),
      sessions: liveSessions(campaigns, existing.sessions),
    };
  }
  const migrated = migrateLegacy();
  if (migrated) return migrated;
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

export function saveStore(store: Store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

export function blankSession(): Session {
  return emptySession();
}
