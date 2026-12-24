// Polish table reference adapted from the SRD 5.1 (2014 rules). Names are saved in sessions.
const incapacitated = "Postać nie może wykonywać akcji, akcji dodatkowych ani reakcji. Traci koncentrację.";
const saves = "Automatycznie przegrywa rzuty obronne na Siłę i Zręczność.";
const critical = "Ataki przeciw niej mają ułatwienie. Każde trafienie z odległości do 1,5 m (5 stóp) jest krytyczne.";
const prone = "Atakujący w odległości do 1,5 m (5 stóp) ma ułatwienie. Z większej odległości ma utrudnienie.";
const zeroSpeed = "Szybkość spada do 0. Premie do szybkości nie działają.";

export const conditions: Record<string, readonly string[]> = {
  "Koncentracja": [
    "Po obrażeniach wykonaj rzut obronny na Kondycję. ST to 10 lub połowa obrażeń zaokrąglona w dół, zależnie od tego, która wartość jest większa.",
    "Każde źródło obrażeń wymaga osobnego rzutu. Porażka kończy zaklęcie.",
    "Koncentrację przerywa też obezwładnienie, śmierć lub rzucanie kolejnego zaklęcia wymagającego koncentracji. Można ją zakończyć bez akcji.",
    "Ruch i ataki nie przeszkadzają. Przy silnych zakłóceniach otoczenia MG może zażądać rzutu na Kondycję o ST 10.",
  ],
  "Zatrucie": [
    "Postać ma utrudnienie w rzutach ataku i testach cech.",
    "Sam stan nie zadaje obrażeń ani nie utrudnia rzutów obronnych. Dodatkowe skutki zależą od trucizny.",
  ],
  "Powalenie": [
    "Postać ma utrudnienie w rzutach ataku.",
    prone,
    "Może się tylko czołgać lub wstać. Czołganie kosztuje dodatkową jednostkę ruchu za każdą przebytą jednostkę.",
    "Wstanie kończy stan i kosztuje połowę szybkości. Wymaga wystarczającego ruchu i szybkości większej od 0.",
  ],
  "Ogłuszenie": [
    incapacitated,
    "Postać nie może się poruszać i mówi z trudem. Ataki przeciw niej mają ułatwienie.",
    saves,
  ],
  "Paraliż": [
    incapacitated,
    "Postać nie może się poruszać ani mówić.",
    saves, critical,
  ],
  "Przerażenie": [
    "Dopóki źródło strachu znajduje się w polu widzenia postaci, ma ona utrudnienie w testach cech i rzutach ataku.",
    "Nie może dobrowolnie zbliżać się do źródła strachu, nawet gdy straci je z oczu.",
  ],
  "Niewidzialność": [
    "Postać ma ułatwienie w rzutach ataku. Ataki przeciw niej mają utrudnienie.",
    "Zobaczenie postaci wymaga magii lub specjalnego zmysłu. Przy ukrywaniu się traktuje się ją jak całkowicie przesłoniętą.",
    "Położenie mogą zdradzić dźwięki lub ślady. Niewidzialność sama nie oznacza ukrycia.",
  ],
  "Unieruchomienie": [
    zeroSpeed,
    "Postać ma utrudnienie w rzutach ataku i rzutach obronnych na Zręczność. Ataki przeciw niej mają ułatwienie.",
    "To stan Restrained. Warunki uwolnienia określa źródło efektu. Przy zwykłym chwycie wybierz Pochwycenie.",
  ],
  "Nieprzytomność": [
    incapacitated,
    "Postać nie może się poruszać ani mówić, nie wie, co się wokół niej dzieje. Upuszcza trzymane rzeczy i pada na ziemię.",
    saves, critical,
    "Uwzględnij też powalenie. Z większej odległości utrudnienie z powalenia znosi ułatwienie z nieprzytomności.",
  ],
  "Oślepienie": [
    "Postać nie widzi i automatycznie przegrywa testy cech wymagające wzroku.",
    "Ma utrudnienie w rzutach ataku. Ataki przeciw niej mają ułatwienie.",
  ],
  "Ogłuchnięcie": [
    "Postać nie słyszy i automatycznie przegrywa testy cech wymagające słuchu.",
  ],
  "Obezwładnienie": [
    incapacitated,
    "Sam stan nie wyklucza ruchu ani mówienia.",
  ],
  "Pochwycenie": [
    zeroSpeed,
    "Chwyt ustaje, gdy chwytający zostanie obezwładniony lub efekt przemieści cel poza zasięg chwytu.",
    "Przy zwykłym chwycie poświęć akcję na test Atletyki lub Akrobatyki przeciw Atletyce chwytającego. Wygrana uwalnia.",
  ],
  "Skamienienie": [
    "Postać i jej niemagiczny ekwipunek zamieniają się w stałą, nieożywioną substancję. Masa rośnie dziesięciokrotnie, a starzenie ustaje.",
    incapacitated,
    "Postać nie porusza się, nie mówi i nie jest świadoma otoczenia. Ataki przeciw niej mają ułatwienie.",
    saves,
    "Ma odporność na wszystkie obrażenia i niewrażliwość na choroby i trucizny. Wcześniejsze choroby i trucizny są zawieszone do końca stanu.",
  ],
  "Zauroczenie": [
    "Postać nie może atakować sprawcy zauroczenia ani obierać go za cel szkodliwych zdolności czy magicznych efektów.",
    "Sprawca ma ułatwienie w testach cech przy interakcjach społecznych z zauroczoną postacią.",
  ],
  "Wyczerpanie": [
    "Poziomy się kumulują. Zapisz bieżący poziom w notatce MG.",
    "1 · Utrudnienie w testach cech.",
    "2 · Szybkość spada o połowę.",
    "3 · Utrudnienie w rzutach ataku i rzutach obronnych.",
    "4 · Maksymalne PW spadają o połowę.",
    "5 · Szybkość spada do 0.",
    "6 · Śmierć.",
    "Długi odpoczynek z jedzeniem i piciem usuwa jeden poziom. Przywrócenie do życia także usuwa jeden poziom.",
  ],
};

export function rulesFor(name: string) {
  return Object.hasOwn(conditions, name) ? conditions[name] : [];
}

export function concentrationDC(damage: number) {
  return Math.max(10, Math.floor(damage / 2));
}
