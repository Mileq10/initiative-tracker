import type { LootQuality, LootResult } from "../types";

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

function pick(entries: LootEntry[]): LootEntry {
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * total;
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

export function rollLoot(crLabel: string | undefined, dexterity: number | null): LootResult {
  const quality = lootQuality(dexterity);
  const tier = lootTier(crLabel);
  const entry = dexterity === null ? WEAK[tier][0] : pick(tableFor(quality, tier));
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
