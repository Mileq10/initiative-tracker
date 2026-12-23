import type { Combatant, LootResult, LootRules, Monster } from "../types.ts";
import { lootQuality, lootTier, rollLoot } from "./loot.ts";

export const standardRules: LootRules = { profile:"standard", tables:[] };
export const profiles = {
  poor: {label:"Ubogi", empty:0.35, multiplier:0.5},
  standard: {label:"Standardowy", empty:0.15, multiplier:1},
  generous: {label:"Hojny", empty:0.05, multiplier:2},
  magic: {label:"Wysoka magia", empty:0.08, multiplier:1},
};

type Pool = [string, string, string];
// Each column represents one search quality, from weak to good.
const pools: Record<string, [Pool, Pool]> = {
  goblin: [["3 sm","Mapa okolicy","Klucz do skrytki"], ["Kościane kości do gry", "Srebrny kolczyk", "Mapa skarbu"]],
  wolf: [["Wilczy kieł","Wilcza skóra","Nienaruszona wilcza skóra"], ["Kępka sierści", "Wilczy pazur", "Trofeum łowieckie"]],
  spider: [["Pajęczyna","Gruczoł jadowy","Fiolka jadu"], ["Odnóże pająka", "Pajęcza nić", "Motek pajęczego jedwabiu"]],
  skeleton: [["Kość","Kościany talizman","Starożytny medalion"], ["Zardzewiały gwóźdź", "Stara moneta", "Srebrny pierścień"]],
  mage: [["Atrament","Komponent zaklęcia","Zwój zaklęcia"], ["Kreda", "Pergamin", "Różdżka"]],
  humanoid: [["4 sm","5 ss","2 sz"], ["Pochodnia", "Sztylet", "Srebrna brosza"]],
  beast: [["Kieł","Skóra","Cenne futro"], ["Kawałek skóry", "Pazur", "Rzadkie trofeum"]],
  undead: [["Fragment kości","Zmatowiały sygnet","Klejnot grobowy"], ["Strzęp całunu", "Rytualna świeca", "Amulet grobowy"]],
  dragon: [["Smocza łuska","Smoczy pazur","Rubin ze smoczego skarbca"], ["Smoczy kolec", "Smoczy kieł", "Szmaragd ze smoczego skarbca"]],
  elemental: [["Pył żywiołu","Esencja żywiołu","Kryształ żywiołu"], ["Drobina żywiołu", "Odłamek minerału", "Serce żywiołu"]],
  construct: [["Zębatka","Metalowa płytka","Rdzeń konstruktu"], ["Śruba", "Mosiężna zębatka", "Kryształ zasilający"]],
  plant: [["Nasiono","Lecznicze ziele","Magiczny korzeń"], ["Liść", "Żywica", "Nasiono rzadkiej rośliny"]],
  ooze: [["Lepki osad","Śluz w fiolce","Kryształ kwasu"], ["Lepka maź", "Fiolka kwasu", "Oczyszczony odczynnik"]],
  aberration: [["Odłamek pancerza","Dziwna tkanka","Kryształ psioniczny"], ["Próbka śluzu", "Oko w fiolce", "Perła umysłu"]],
  celestial: [["Srebrne pióro","Święty olejek","Niebiańska perła"], ["Białe pióro", "Święcona woda", "Święty medalion"]],
  fey: [["Płatek kwiatu","Wróżkowy pył","Zaczarowana gałązka"], ["Gałązka", "Srebrny liść", "Kwiat wiecznego lata"]],
  fiend: [["Odłamek rogu","Piekielny popiół","Piekielny klejnot"], ["Zwęglona kość", "Siarka", "Obsydianowy amulet"]],
  giant: [["Kamienny grot","10 ss","6 sz"], ["Kawałek futra", "Róg do picia", "Runiczny kamień"]],
  monstrosity: [["Pazur","Twarda łuska","Trofeum myśliwskie"], ["Ząb", "Kolec", "Rzadki składnik alchemiczny"]],
};

export function poolKey(actor:Combatant, monster?:Monster) {
  const id = actor.monsterId ?? "";
  if (id.includes("spider")) return "spider";
  if (id==="wolf" || id==="dire-wolf" || id==="winter-wolf") return "wolf";
  if (id.endsWith("skeleton")) return "skeleton";
  if (id==="mage" || id==="archmage") return "mage";
  if (id==="goblin") return "goblin";
  return monster?.type?.startsWith("swarm") ? "beast" : monster?.type;
}

export function parseEntry(line:string) {
  const name = line.trim();
  if (name === "-") return {kind:"empty" as const,label:"Nic wartościowego",quantity:1};
  const coin = /^(\d+)\s+(sm|ss|se|sz|sp)$/i.exec(name);
  if (coin) return {kind:"coin" as const,label:coin[2].toLowerCase(),quantity:Number(coin[1])};
  const item = /^(\d+)\s*[×x]\s+(.+)$/i.exec(name);
  return {kind:"item" as const,label:item ? item[2].trim() : name,quantity:item ? Number(item[1]) : 1};
}

export function validEntry(line:string) {
  if(typeof line!=="string" || line.length>150) return false;
  const {label,quantity}=parseEntry(line);
  return !!label && Number.isSafeInteger(quantity) && quantity>0 && quantity<=1_000_000;
}

export function treasure(actor:Combatant, monster:Monster|undefined, score:number|null, rules:LootRules, random=Math.random):LootResult {
  const quality = lootQuality(score);
  const base = {quality, dexterity:score, detail:""};
  const tier = lootTier(actor.crLabel);
  const key = poolKey(actor,monster);
  const profile = profiles[rules.profile];
  const rank = quality==="weak" ? 0 : quality==="normal" ? 1 : 2;
  for (const scope of [monster?.type,"all"]) {
    if (!scope) continue;
    const table = rules.tables.find(t=>t.scope===scope && t.quality===quality)
      ?? rules.tables.find(t=>t.scope===scope && t.quality==="any");
    if (table?.entries.length) {
      return {...base,...parseEntry(table.entries[Math.floor(random()*table.entries.length)])};
    }
  }
  if (random() < profile.empty / (rank+1)) return {...base,...parseEntry("-")};
  if (rules.profile==="magic" && random()<0.45) {
    return {...base,...parseEntry(["Magiczny pył","Mikstura leczenia","Zwój zaklęcia"][rank]),quantity:tier+1};
  }
  const pool = key && pools[key];
  if (!pool) return rollLoot(actor.crLabel,score,random);
  const entry = parseEntry(pool[random()<0.4 ? 1 : 0][rank]);
  const quantity = Math.max(1,Math.floor(entry.quantity*(tier+1)*profile.multiplier));
  return {...base,...entry,quantity};
}
