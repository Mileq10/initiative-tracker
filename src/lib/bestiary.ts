import { typeLabel } from "./labels.ts";
import type { Monster, Combatant } from "../types.ts";
import { rollD20 } from "./combat.ts";

// Editorial search hints, not rules about where the GM can place a monster.
export const habitats: Record<string, string[]> = {
  Las: ["Wolf","Dire Wolf","Owlbear","Goblin","Black Bear","Brown Bear","Dryad","Giant Spider","Boar","Owl","Deer","Treant","Bandit","Elk"],
  Góry: ["Stone Giant","Frost Giant","Griffon","Wyvern","Goat","Giant Eagle","Eagle","Roc","Troll"],
  Podziemia: ["Goblin","Hobgoblin","Kobold","Drow","Giant Spider","Skeleton","Zombie","Bugbear","Mimic","Gelatinous Cube","Duergar","Rat","Bat","Roper"],
  Miasto: ["Mage","Archmage","Guard","Bandit","Commoner","Spy","Knight","Priest","Thug","Cultist","Rat","Cat","Assassin","Noble"],
  Woda: ["Aboleth","Giant Shark","Reef Shark","Octopus","Giant Octopus","Killer Whale","Kraken","Merfolk","Sea Horse","Water Elemental"],
  Pustynia: ["Camel","Scorpion","Giant Scorpion","Mummy","Mummy Lord","Jackal","Lamia"],
  Bagno: ["Crocodile","Giant Crocodile","Frog","Giant Frog","Green Hag","Will-o'-Wisp","Hydra","Lizardfolk"],
};

const aliases: Record<string,string> = {
  Acolyte:"akolita", "Air Elemental":"żywiołak powietrza", "Animated Armor":"ożywiona zbroja",
  Ape:"małpa", Archmage:"arcymag", Assassin:"zabójca skrytobójca", "Awakened Shrub":"przebudzony krzew",
  "Awakened Tree":"przebudzone drzewo", "Axe Beak":"toporodziób", Baboon:"pawian", Badger:"borsuk",
  Bandit:"bandyta rozbójnik", "Bandit Captain":"kapitan bandytów herszt", "Barbed Devil":"kolczasty diabeł",
  Basilisk:"bazyliszek", Bat:"nietoperz", "Bearded Devil":"brodaty diabeł", "Black Bear":"czarny niedźwiedź",
  "Black Pudding":"czarny pudding", "Blink Dog":"migotliwy pies", "Blood Hawk":"krwawy jastrząb", Boar:"dzik",
  "Bone Devil":"kościany diabeł", "Brown Bear":"brunatny niedźwiedź", Bugbear:"niedźwieżuk", Camel:"wielbłąd",
  Cat:"kot", "Chain Devil":"łańcuchowy diabeł", "Clay Golem":"gliniany golem", Cloaker:"płaszczowiec",
  "Cloud Giant":"chmurny olbrzym", Cockatrice:"kuroliszek", Commoner:"plebejusz wieśniak mieszczanin",
  "Constrictor Snake":"wąż dusiciel", Crab:"krab", Crocodile:"krokodyl", "Cult Fanatic":"fanatyk kultu",
  Cultist:"kultysta", Darkmantle:"mrokopłaszcz", "Death Dog":"pies śmierci", "Deep Gnome (Svirfneblin)":"gnom głębinowy",
  Deer:"jeleń", "Dire Wolf":"wilk straszliwy złowieszczy", Djinni:"dżin", Doppelganger:"sobowtór",
  "Draft Horse":"koń pociągowy", "Dragon Turtle":"smoczy żółw", Dryad:"driada", "Dust Mephit":"mefit pyłu",
  Eagle:"orzeł", "Earth Elemental":"żywiołak ziemi", Efreeti:"ifryt", Elephant:"słoń", Elk:"łoś", Erinyes:"erynia",
  "Fire Elemental":"żywiołak ognia", "Fire Giant":"ognisty olbrzym", "Flesh Golem":"golem z ciała",
  "Flying Snake":"latający wąż", "Flying Sword":"latający miecz", Frog:"żaba", "Frost Giant":"lodowy olbrzym",
  Gargoyle:"gargulec", "Gelatinous Cube":"galaretowaty sześcian", Ghost:"duch", Ghoul:"gul ghul",
  Centipede:"stonoga", "Fire Beetle":"ognisty żuk", Goat:"koza", Lizard:"jaszczurka", "Rat (Diseased)":"chory szczur",
  Shark:"rekin", Toad:"ropucha", Wasp:"osa", "Wolf Spider":"pająk wilczy", "Gibbering Mouther":"bełkocząca paszcza",
  "Gray Ooze":"szary śluz", "Green Hag":"zielona wiedźma", Griffon:"gryf", Guard:"strażnik",
  "Guardian Naga":"naga strażniczka", "Half-Red Dragon Veteran":"weteran półsmok", Harpy:"harpia",
  Hawk:"jastrząb", "Hell Hound":"piekielny ogar", "Hill Giant":"wzgórzowy olbrzym", Hippogriff:"hipogryf",
  "Horned Devil":"rogaty diabeł", "Hunter Shark":"rekin łowca", Hyena:"hiena", "Ice Devil":"lodowy diabeł",
  "Ice Mephit":"mefit lodu", Imp:"chochlik", "Invisible Stalker":"niewidzialny łowca", "Iron Golem":"żelazny golem",
  Jackal:"szakal", "Killer Whale":"orka", Knight:"rycerz", Lion:"lew", Lizardfolk:"jaszczurolud", Mage:"mag czarodziej",
  "Magma Mephit":"mefit magmy", Mammoth:"mamut", Manticore:"mantykora", Mastiff:"mastyf", Medusa:"meduza",
  Merfolk:"tryton", Mimic:"mimik", "Minotaur Skeleton":"szkielet minotaura", Mule:"muł", Mummy:"mumia",
  "Mummy Lord":"władca mumii", "Night Hag":"nocna wiedźma", Nightmare:"koszmar", Noble:"szlachcic",
  "Ochre Jelly":"ochrowa galareta", Octopus:"ośmiornica", Ogre:"ogr", "Ogre Zombie":"ogr zombie", Orc:"ork",
  Owl:"sowa", Owlbear:"sowoniedźwiedź", Panther:"pantera", Pegasus:"pegaz",
  "Phase Spider":"pająk fazowy", "Pit Fiend":"czart otchłani", Plesiosaurus:"plezjozaur", "Poisonous Snake":"jadowity wąż",
  "Polar Bear":"niedźwiedź polarny", Pony:"kuc", Priest:"kapłan", Pseudodragon:"pseudosmok", "Purple Worm":"purpurowy czerw",
  Rat:"szczur", Raven:"kruk", "Reef Shark":"rekin rafowy", Rhinoceros:"nosorożec", "Riding Horse":"koń wierzchowy",
  Roc:"rok", "Rug of Smothering":"duszący dywan", "Rust Monster":"rdzewiacz", "Saber-Toothed Tiger":"tygrys szablastozębny",
  Salamander:"salamandra", Satyr:"satyr", Scorpion:"skorpion", Scout:"zwiadowca", "Sea Hag":"morska wiedźma",
  "Sea Horse":"konik morski", Shadow:"cień", "Shambling Mound":"pełzający kopiec", "Shield Guardian":"strażnik tarczy",
  Shrieker:"wrzaskun", Skeleton:"szkielet", Specter:"widmo", Spider:"pająk", "Spirit Naga":"naga duchowa", Sprite:"duszek",
  Spy:"szpieg", "Steam Mephit":"mefit pary", "Stone Giant":"kamienny olbrzym", "Stone Golem":"kamienny golem",
  "Storm Giant":"burzowy olbrzym", "Succubus/Incubus":"sukkub inkub", Thug:"bandzior zbir", Tiger:"tygrys",
  "Tribal Warrior":"plemienny wojownik", "Tyrannosaurus Rex":"tyranozaur", Unicorn:"jednorożec",
  "Vampire Spawn":"pomiot wampira", Veteran:"weteran", "Violet Fungus":"fioletowy grzyb", Vulture:"sęp",
  Warhorse:"koń bojowy", "Warhorse Skeleton":"szkielet konia bojowego", "Water Elemental":"żywiołak wody",
  Weasel:"łasica", Wight:"upiór", "Will-o'-Wisp":"błędny ognik", "Winter Wolf":"wilk zimowy", Wolf:"wilk",
  Wraith:"zjawa", Wyvern:"wiwerna", Vampire:"wampir", Werebear:"niedźwiedziołak", Werewolf:"wilkołak",
  Wererat:"szczurołak", Wereboar:"dzikołak", Weretiger:"tygrysołak", Beetle:"żuk", Insect:"owad",
};
const dragon: Record<string,string> = {
  Black:"czarny", Blue:"niebieski", Brass:"mosiężny", Bronze:"brązowy", Copper:"miedziany",
  Gold:"złoty", Green:"zielony", Red:"czerwony", Silver:"srebrny", White:"biały",
  Ancient:"pradawny", Adult:"dorosły", Young:"młody", Dragon:"smok", Wyrmling:"smoczątko",
};
function keywords(name: string): string {
  if (name.includes(" Dragon") && !name.includes("Veteran")) return name.split(" ").map(w=>dragon[w]).join(" ");
  if (name.startsWith("Giant ")) return "wielki olbrzymi gigantyczny " + keywords(name.slice(6));
  if (name.startsWith("Swarm of ")) return "rój " + keywords(name.slice(9,-1));
  return aliases[name.split(",")[0]] ?? name;
}
function fold(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replaceAll("ł","l");
}
export function matches(m: Monster, query: string) {
  const index = fold([m.name, keywords(m.name),m.type,typeLabel(m.type)].join(" "));
  return fold(query).trim().split(/\s+/).every(word => index.includes(word));
}

export function nextName(name:string, actors:Combatant[]) {
  let max = 0;
  for (const actor of actors) {
    if (actor.name === name) max = Math.max(1,max);
    if (actor.name.startsWith(name+" ")) {
      const n = Number(actor.name.slice(name.length+1));
      if (Number.isSafeInteger(n)) max = Math.max(max,n);
    }
  }
  return name+" "+(max+1);
}

export function rollBatch(enemies:Combatant[], reroll=false, roll=rollD20) {
  const groups = new Map<string,number>();
  return enemies.map(actor=>{
    if (!reroll && actor.initiative !== null) return actor;
    const value = (actor.groupId ? groups.get(actor.groupId) : undefined) ?? (roll()+actor.initBonus);
    if (actor.groupId) groups.set(actor.groupId,value);
    return {...actor, initiative:value};
  });
}
