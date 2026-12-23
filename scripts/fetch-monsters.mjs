const LIST_URL = "https://www.dnd5eapi.co/api/2014/monsters";

function crLabel(cr) {
  if (cr === 0.125) return "1/8";
  if (cr === 0.25) return "1/4";
  if (cr === 0.5) return "1/2";
  return String(cr);
}

function acValue(armor) {
  if (!Array.isArray(armor) || armor.length === 0) return { ac: 10, acNote: "" };
  const first = armor[0];
  const note = [first.type, first.armor?.map?.((a) => a.name).filter(Boolean).join(", "), first.desc]
    .filter(Boolean)
    .join(" · ");
  return { ac: first.value ?? 10, acNote: note };
}

function speedText(speed) {
  if (!speed || typeof speed !== "object") return "—";
  return Object.entries(speed)
    .map(([k, v]) => `${k} ${v}`)
    .join(", ");
}

function simplifyActions(list) {
  if (!Array.isArray(list)) return [];
  return list.map((a) => ({
    name: a.name,
    desc: a.desc || "",
  }));
}

async function fetchJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
  throw new Error(`Failed ${url}`);
}

const list = await fetchJson(LIST_URL);
const results = [];
const queue = [...list.results];
const workers = 8;

async function worker() {
  while (queue.length) {
    const item = queue.shift();
    const m = await fetchJson(`https://www.dnd5eapi.co${item.url}`);
    const { ac, acNote } = acValue(m.armor_class);
    results.push({
      id: m.index,
      name: m.name,
      size: m.size,
      type: m.type,
      subtype: m.subtype || "",
      alignment: m.alignment || "",
      ac,
      acNote,
      hp: m.hit_points,
      hitDice: m.hit_points_roll || m.hit_dice || "",
      speed: speedText(m.speed),
      str: m.strength,
      dex: m.dexterity,
      con: m.constitution,
      int: m.intelligence,
      wis: m.wisdom,
      cha: m.charisma,
      cr: m.challenge_rating,
      crLabel: crLabel(m.challenge_rating),
      xp: m.xp,
      senses: m.senses || {},
      languages: m.languages || "",
      vulnerabilities: m.damage_vulnerabilities || [],
      resistances: m.damage_resistances || [],
      immunities: m.damage_immunities || [],
      conditionImmunities: (m.condition_immunities || []).map((c) => c.name || c),
      traits: simplifyActions(m.special_abilities),
      actions: simplifyActions(m.actions),
      reactions: simplifyActions(m.reactions),
      legendary: simplifyActions(m.legendary_actions),
    });
    process.stdout.write(`\r${results.length}/${list.results.length}`);
  }
}

await Promise.all(Array.from({ length: workers }, () => worker()));
results.sort((a, b) => a.name.localeCompare(b.name));
await import("node:fs/promises").then((fs) =>
  fs.writeFile("public/monsters.json", JSON.stringify(results)),
);
console.log(`\nWrote ${results.length} monsters`);
