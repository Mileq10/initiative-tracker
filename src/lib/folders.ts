import type { Campaign, GameSession, Session } from "../types.ts";

function normalize(text: string) {
  return text.toLowerCase().replaceAll("ł","l").normalize("NFD").replace(/\p{M}/gu,"").trim();
}

export function matchesFolder(name:string, query:string) {
  return normalize(name).includes(normalize(query));
}

export function searchFolders(campaigns: Campaign[], live: Record<string,Session>, query: string) {
  const term = normalize(query);
  if (!term) return campaigns;
  const matches = (name:string) => normalize(name).includes(term);
  return campaigns.flatMap(campaign => {
    if (matches(campaign.name)) return [campaign];
    const sessions = campaign.sessions.flatMap(game => {
      if (matches(game.name)) return [game];
      const draft = live[game.id];
      const encounters = game.encounters.filter(entry => matches(entry.name) ||
        (draft?.encounterId===entry.id && matches(draft.encounterName)));
      if (!encounters.length && !(draft && !draft.encounterId && hasDraft(draft,game) && matches(draft.encounterName))) return [];
      return [{...game,encounters}];
    });
    return sessions.length ? [{...campaign,sessions}] : [];
  });
}

export function hasDraft(session: Session | undefined, game: GameSession) {
  if (!session || session.phase !== "prep") return false;
  if (session.roster?.length) return true;
  if (Object.keys(session.joined).length || session.enemies.some(enemy=>enemy.initiative !== null || enemy.hp !== enemy.maxHp)) return true;
  const saved = game.encounters.find(entry => entry.id === session.encounterId);
  if (!saved) return session.enemies.length > 0 || (!!session.encounterName.trim() && session.encounterName !== "Nowa potyczka");
  if (saved.name !== session.encounterName || saved.enemies.length !== session.enemies.length) return true;
  return saved.enemies.some((enemy,index) => {
    const current = session.enemies[index];
    return enemy.name !== current.name || enemy.maxHp !== current.maxHp ||
      enemy.ac !== current.ac || enemy.initBonus !== current.initBonus ||
      (enemy.notes ?? "") !== (current.notes ?? "") || (enemy.side ?? "enemy") !== current.side;
  });
}

export function renameFolder(campaigns:Campaign[], campaignId:string, sessionId:string|undefined, value:string) {
  const name = value.trim();
  if (!name) return campaigns;
  return campaigns.map(c => {
    if (c.id !== campaignId) return c;
    if (!sessionId) return {...c,name};
    return {...c,sessions:c.sessions.map(s=>s.id===sessionId ? {...s,name} : s)};
  });
}
