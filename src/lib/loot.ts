import type { Combatant, LootQuality, LootResult, Session } from "../types.ts";

export type { LootQuality, LootResult };

type LootEntry = {
  label: string;
  detail: string;
  weight: number;
};

const WEAK: LootEntry[][] = [
  [
    { label: "Pochodnia", detail: "Świeci przez 1 godzinę. Daje jasne światło na 6 metrów i słabe światło na kolejne 6 metrów.", weight: 3 },
    { label: "Butelka alkoholu", detail: "Zwykła butelka trunku. Nada się do handlu, przekupstwa albo podpałki.", weight: 3 },
    { label: "Racje na 1 dzień", detail: "Suszone jedzenie wystarczające na jeden dzień dla jednej osoby.", weight: 2 },
    { label: "Bukłak", detail: "Mieści około 2 litrów płynu. Przydatny w marszu i na warcie.", weight: 2 },
    { label: "Sztylet", detail: "Prosta broń. Atak wręcz albo rzut, obrażenia 1k4 kłute, finesse, lekka, rzucana.", weight: 2 },
  ],
  [
    { label: "Sztylet", detail: "Prosta broń. Atak wręcz albo rzut, obrażenia 1k4 kłute, finesse, lekka, rzucana.", weight: 2 },
    { label: "Lina konopna, 15 m", detail: "Lina o długości 15 metrów. Wytrzymuje około 100 kg i ma KP 11 oraz 2 PW.", weight: 2 },
    { label: "Pochodnia", detail: "Świeci przez 1 godzinę. Daje jasne światło na 6 metrów i słabe światło na kolejne 6 metrów.", weight: 2 },
    { label: "Zestaw uzdrowiciela", detail: "Ma 10 użyć. Jedno użycie stabilizuje istotę na 0 PW bez testu Medycyny.", weight: 1 },
  ],
  [
    { label: "Lina jedwabna, 15 m", detail: "Lżejsza i mocniejsza od konopnej. 15 metrów, udźwig około 150 kg.", weight: 2 },
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 2 },
    { label: "Zestaw uzdrowiciela", detail: "Ma 10 użyć. Jedno użycie stabilizuje istotę na 0 PW bez testu Medycyny.", weight: 2 },
  ],
  [
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 2 },
    { label: "Mikstura większego leczenia", detail: "Po wypiciu przywraca 4k4+4 punktów wytrzymałości.", weight: 2 },
    { label: "Antytoksyna", detail: "Przez 1 godzinę daje ułatwienie na rzuty obronne przeciw truciznom.", weight: 1 },
  ],
];

const NORMAL: LootEntry[][] = [
  [
    { label: "Sztylet", detail: "Prosta broń. Atak wręcz albo rzut, obrażenia 1k4 kłute, finesse, lekka, rzucana.", weight: 3 },
    { label: "Lina konopna, 15 m", detail: "Lina o długości 15 metrów. Wytrzymuje około 100 kg i ma KP 11 oraz 2 PW.", weight: 2 },
    { label: "Butelka alkoholu", detail: "Zwykła butelka trunku. Nada się do handlu, przekupstwa albo podpałki.", weight: 2 },
    { label: "1 szt. złota", detail: "Jedna złota moneta. Można nią zapłacić u kupca albo w karczmie.", weight: 1 },
  ],
  [
    { label: "2 szt. złota", detail: "Dwie złote monety do wydania na ekwipunek, nocleg albo łapówkę.", weight: 2 },
    { label: "3 szt. złota", detail: "Trzy złote monety. Wystarczą na kilka racji i nocleg w tańszej karczmie.", weight: 1 },
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 2 },
    { label: "Zestaw uzdrowiciela", detail: "Ma 10 użyć. Jedno użycie stabilizuje istotę na 0 PW bez testu Medycyny.", weight: 2 },
  ],
  [
    { label: "6 szt. złota", detail: "Sześć złotych monet. Solidny zarobek z jednej walki.", weight: 2 },
    { label: "Mikstura większego leczenia", detail: "Po wypiciu przywraca 4k4+4 punktów wytrzymałości.", weight: 2 },
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 2 },
  ],
  [
    { label: "12 szt. złota", detail: "Dwanaście złotych monet z sakwy silniejszego przeciwnika.", weight: 2 },
    { label: "Mikstura wyższego leczenia", detail: "Po wypiciu przywraca 8k4+8 punktów wytrzymałości.", weight: 2 },
    { label: "Mikstura większego leczenia", detail: "Po wypiciu przywraca 4k4+4 punktów wytrzymałości.", weight: 2 },
  ],
];

const GOOD: LootEntry[][] = [
  [
    { label: "2 szt. złota", detail: "Dwie złote monety do wydania na ekwipunek, nocleg albo łapówkę.", weight: 2 },
    { label: "3 szt. złota", detail: "Trzy złote monety. Wystarczą na kilka racji i nocleg w tańszej karczmie.", weight: 2 },
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 3 },
    { label: "Antytoksyna", detail: "Przez 1 godzinę daje ułatwienie na rzuty obronne przeciw truciznom.", weight: 1 },
  ],
  [
    { label: "4 szt. złota", detail: "Cztery złote monety. Starczy na lepszy ekwipunek albo kilka dni podróży.", weight: 2 },
    { label: "Mikstura większego leczenia", detail: "Po wypiciu przywraca 4k4+4 punktów wytrzymałości.", weight: 3 },
    { label: "Mikstura leczenia", detail: "Po wypiciu przywraca 2k4+2 punktów wytrzymałości.", weight: 2 },
  ],
  [
    { label: "10 szt. złota", detail: "Dziesięć złotych monet. Wyraźnie lepszy łup niż zwykła sakwa.", weight: 2 },
    { label: "Mikstura wyższego leczenia", detail: "Po wypiciu przywraca 8k4+8 punktów wytrzymałości.", weight: 2 },
    { label: "Mikstura większego leczenia", detail: "Po wypiciu przywraca 4k4+4 punktów wytrzymałości.", weight: 2 },
  ],
  [
    { label: "20 szt. złota", detail: "Dwadzieścia złotych monet. Łup godny groźnego przeciwnika.", weight: 2 },
    { label: "Mikstura najwyższego leczenia", detail: "Po wypiciu przywraca 10k4+20 punktów wytrzymałości.", weight: 2 },
    { label: "Mikstura wyższego leczenia", detail: "Po wypiciu przywraca 8k4+8 punktów wytrzymałości.", weight: 2 },
  ],
];

export function challengeRating(crLabel?: string): number {
  if (!crLabel) return 0;
  if (crLabel.includes("/")) {
    const [top, bottom] = crLabel.split("/").map(Number);
    if (bottom) return top / bottom;
  }
  const value = Number(crLabel);
  return Number.isFinite(value) ? value : 0;
}

export function lootTier(crLabel?: string): number {
  const cr = challengeRating(crLabel);
  if (cr < 1) return 0;
  if (cr < 5) return 1;
  if (cr < 11) return 2;
  return 3;
}

export function lootQuality(dexterity: number | null): LootQuality {
  if (dexterity === null || dexterity < 10) return "weak";
  if (dexterity < 15) return "normal";
  return "good";
}

function pick(entries: LootEntry[], random: () => number): LootEntry {
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1];
}

function tableFor(quality: LootQuality, tier: number): LootEntry[] {
  if (quality === "weak") return WEAK[tier];
  if (quality === "normal") return NORMAL[tier];
  return GOOD[tier];
}

export function rollLoot(crLabel: string | undefined, dexterity: number | null, random = Math.random): LootResult {
  const quality = lootQuality(dexterity);
  const tier = lootTier(crLabel);
  const entry = pick(tableFor(quality, tier), random);
  return {
    label: entry.label,
    detail: entry.detail,
    quality,
    dexterity,
  };
}

export function qualityLabel(quality: LootQuality): string {
  if (quality === "weak") return "Słabszy łup";
  if (quality === "normal") return "Zwykły łup";
  return "Lepszy łup";
}

export function settlement(session: Session) {
  const foes = session.enemies.filter(actor => actor.side === "enemy");
  const defeated = foes.filter(actor => actor.hp <= 0);
  return {
    defeated,
    surviving: foes.filter(actor => actor.hp > 0),
    xp: defeated.reduce((sum, actor) => sum + (actor.xp ?? 0), 0),
  };
}

// A single roll of all eligible creatures is a single undoable action.
export function distribute(enemies: Combatant[], reroll: boolean, draw: (actor: Combatant) => LootResult) {
  return enemies.map(actor => {
    if (actor.side !== "enemy" || actor.hp > 0 || actor.skipped || actor.loot?.locked) return actor;
    if (actor.loot && !reroll) return actor;
    return { ...actor, loot: draw(actor) };
  });
}

export const coins = ["sm", "ss", "se", "sz", "sp"] as const;
export type Coin = typeof coins[number];

export function normalizeReward(result: LootResult): LootResult {
  // Early saves stored gold as localized text instead of a denomination and count.
  const legacy = !result.kind && /^(\d+) szt\. złota$/.exec(result.label);
  return legacy ? {...result, label:"sz", kind:"coin", quantity:Number(legacy[1])} : result;
}

export function rewardName(result: LootResult) {
  const {kind, quantity = 1, label} = normalizeReward(result);
  return kind === "coin" ? quantity+" "+label : (quantity > 1 ? quantity+" × " : "")+label;
}

export function hoardSlot(slot: number, cr: string, random = Math.random): LootResult {
  if (slot === 0) {
    const quantity = (10 + Math.floor(random()*21)) * (1 + lootTier(cr)) ** 2;
    return {kind:"coin", label:"sz", quantity, detail:"", quality:"good", dexterity:null};
  }
  return {...rollLoot(cr, slot === 1 ? 12 : 15, random), dexterity:null};
}

export function rewardsFor(session:Session) {
  return [
    ...settlement(session).defeated.flatMap(a=>a.loot && !a.skipped ? [a.loot] : []),
    ...(session.hoard ?? []), ...(session.rewards ?? []),
  ];
}
export function totals(session: Session) {
  return aggregate(rewardsFor(session),session.shares ?? Math.max(1,Object.keys(session.joined).length));
}
export function aggregate(values:LootResult[],people=1) {
  const currency = new Map<Coin,number>();
  const items = new Map<string,{name:string; count:number}>();
  for (const raw of values) {
    const {kind,label,quantity = 1} = normalizeReward(raw);
    if (kind === "empty") continue;
    if (kind === "coin") {
      const coin = label as Coin;
      currency.set(coin,(currency.get(coin) ?? 0) + quantity);
    } else {
      const name = label.trim().replace(/\s+/g," ");
      const key = name.toLocaleLowerCase("pl");
      const entry = items.get(key) ?? {name,count:0};
      items.set(key,{...entry,count:entry.count+quantity});
    }
  }

  const money = coins.filter(coin=>currency.has(coin)).map(coin=>{
    const amount = currency.get(coin)!;
    return {coin, amount, each:Math.floor(amount/people), remainder:amount%people};
  });
  return {money, items:[...items.values()], people};
}

// Deliberately allow only public item names, quantities and the split into the clipboard.
export function playerList(session: Session) {
  const {money,items,people} = totals(session);
  const lines = ["Łup drużyny"];
  if (money.length) {
    lines.push("Monety · "+money.map(m=>m.amount+" "+m.coin).join(", "));
    if (people>1) {
      lines.push("Na osobę (podział na "+people+") · "+money.map(m=>m.each+" "+m.coin).join(", "));
      const rest = money.filter(m=>m.remainder);
      if (rest.length) lines.push("Reszta · "+rest.map(m=>m.remainder+" "+m.coin).join(", "));
    }
  }
  for(const item of items) lines.push(item.count+" × "+item.name);
  return lines.join("\n");
}

// A reroll keeps the original test. A first roll uses the current search form.
export function groupTest(actor:Combatant,scores:Record<string,string>,test?:string) {
  if(actor.loot) return {score:actor.loot.dexterity??null,ability:actor.loot.test};
  const value=scores[actor.id];
  if(test===undefined || !value) return {score:null,ability:undefined};
  if(!test.trim() || !Number.isSafeInteger(Number(value))) return null;
  return {score:Number(value),ability:test.trim()};
}

export function validHoardCr(cr:string) {
  return !!cr.trim() && Number(cr)>=0 && Number(cr)<=30;
}

export function rollHoard(hoard:LootResult[],cr:string,slot?:number,random=Math.random) {
  if(!validHoardCr(cr)) throw new Error("SW skarbca musi mieścić się w zakresie 0–30");
  return {hoardCr:cr,hoard:[0,1,2].map(i=>{
    if(hoard[i]?.locked || (slot!==undefined && slot!==i)) return hoard[i];
    return hoardSlot(i,cr,random);
  })};
}
