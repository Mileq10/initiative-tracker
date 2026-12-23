export const TYPE_PL: Record<string, string> = {
  aberration: "wynaturzenie",
  beast: "bestia",
  celestial: "niebianin",
  construct: "konstrukt",
  dragon: "smok",
  elemental: "żywiołak",
  fey: "fey",
  fiend: "czart",
  giant: "olbrzym",
  humanoid: "humanoid",
  monstrosity: "potwór",
  ooze: "śluz",
  plant: "roślina",
  undead: "nieumarły",
};

export const SIZE_PL: Record<string, string> = {
  Tiny: "malutki",
  Small: "mały",
  Medium: "średni",
  Large: "duży",
  Huge: "wielki",
  Gargantuan: "gargantuiczny",
};

export function typeLabel(type: string): string {
  return TYPE_PL[type] ?? type;
}

export function sizeLabel(size: string): string {
  return SIZE_PL[size] ?? size;
}
