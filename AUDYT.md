# Audyt trackera inicjatywy D&D

23 grudnia 2026 · lokalny stan katalogu roboczego · [Plan i wcześniejsze odbiory](PLAN.md)

## Aktualizacja po etapie 5

**A1–A6 oraz U1–U2 poprawiono i sprawdzono lokalnie.** Szczegółowe wyniki zawiera [dziennik etapu 5](PLAN.md#dziennik-realizacji). Poniższe opisy dokumentują stan sprzed poprawek. Numery wierszy odnoszą się do wersji audytowanej.

| Usterka | Sposób sprawdzenia poprawki |
|---|---|
| A1 | Dwie karty MG. Druga czekała na zwolnienie blokady i wczytała 6 PW. Dodatkowy test wykrył próbę zapisu starszej wersji |
| A2–A3 | Testy w odizolowanym magazynie zachowały uszkodzony oryginał i odrzuciły niespójne kopie bieżące oraz archiwalne. Prawidłowy import sprawdzono także offline w przeglądarce |
| A4 | Wygaśnięcie zatrucia przy drugiej fali, cofnięcie i ponowienie. Test początku oraz końca tury, efektu okresowego i rzutu |
| A5–A6 | Własny test Tropienie 15, 14 i 20 oraz zmiana SW z 0,25 na 15. Sprawdzono przerzuty, blokadę i odświeżenie |
| U1–U2 | Równoległy podgląd transmisji podczas edycji i ponownego połączenia. Jedna wskazówka w pustej kampanii |

**Przed publikacją** trzeba uwzględnić nowe pliki w Git. Testy i kompilacja po npm ci w czystym katalogu objęły wszystkie lokalne źródła, również nieśledzone. W przeglądarkach bez Web Locks pozostaje kontrola ostatniej wersji zapisu. Nie należy prowadzić dwóch edytorów MG jednocześnie.

## Wynik pierwotnego audytu

**Werdykt — wszystkie główne moduły są obecne. Odbiór całości wymaga poprawek.** Najpierw należy zabezpieczyć zapisy kampanii. Poniżej opisano sześć błędów funkcjonalnych, dwie kwestie interfejsu i ryzyko niepełnej publikacji. Audyt nie zmienia kodu aplikacji.

## Zakres i dowody

Przejrzano 39 zaznaczonych pozycji planu, w tym 5 wspólnych kontroli. Poniższe wyniki rozróżniają przegląd kodu, testy automatyczne i próby w przeglądarce. Nie odtworzono ręcznie każdej kombinacji ustawień.

| Część | Co sprawdzono | Wynik |
|---|---|---|
| 1A | Kolejka, remisy, przejście po wyeliminowaniu aktywnego goblina, zmiana rundy | Podstawowa kolejka działa. Przejście między falami ma osobny problem A4 |
| 1B | Szablony, kopie, wznowienie, migracja, cofanie, skróty w kodzie | Prawidłowe kopie przechodzą testy. Otwarte A1–A3 |
| 1C | Pusta kampania, ekrany walki, szerokość dokumentu i rozmiar przycisków | Brak przewijania w poziomie w sprawdzonej walce. Uwaga U2 |
| 2A | Wspólna inicjatywa, bestiariusz, karta, ręczne remisy, filtry, ulubione i ostatnie | Mechanizmy obecne. Środowiska to wskazówki dla 72 z 334 stworzeń. Pozostałe 262 da się znaleźć przez „Bez danych” |
| 2B | Obrażenia, leczenie, osłony, przywracanie, podgląd grupowy, rzuty graczy | Scenariusze automatyczne PW i cofania przeszły. Rzuty graczy sprawdzono w kodzie i zapisie |
| 2C | Efekty czasowe, przypomnienia, koncentracja, skróty | Zwykła zmiana tury działa. Błąd A4 |
| 3A | PD za pokonanych, pomijanie, progi testów, blokady, edycja, trzy tryby łupu | Za dwa gobliny i wilka poprawnie naliczono 150 PD. Błędy A5 i A6 |
| 3B | Profile, własne tabele, monety, prywatne opisy, powrót do wyniku | Testy sumowania, podziału, kopiowania i importu poprawnych danych przeszły |
| 4A | Dwie karty w rolach MG i graczy, jawny pseudonim, ukryty drugi goblin, zdrowie opisowe | Filtrowanie działa. Przy edycji pseudonimu występuje ryzyko U1 |
| 4B | Dwie fale, akcje specjalne, historia i statystyki | W próbie historia pokazała jedną walkę, 4 rundy, 25 utraconych PW i 150 PD. Błąd A4 |
| 4C | Manifest, ikony, adres ekranu graczy, obsługa aktualizacji, dostępność zasobów | Podgląd zgłosił „Gotowe offline”. Testy logiki pamięci podręcznej przeszły. Szczegóły ograniczeń poniżej |

## Priorytet 1 — ochrona danych

### A1. Dwie karty MG mogą nadpisać sobie przebieg walki

**Odtworzone w przeglądarce.** Otwórz tę samą walkę w dwóch zwykłych kartach MG. W pierwszej odejmij goblinowi 1 PW z 7. Druga nadal pokazuje 7. Przejdź w niej do kolejnej tury i odśwież pierwszą. Tura się zmieniła, ale goblin ponownie ma 7 PW. Nie było ostrzeżenia. Problem dotyczy dwóch edytorów MG. Dedykowane okno graczy działa inaczej.

[App.tsx, zapis po zmianie stanu](src/App.tsx#L129) oraz [storage.ts, zapis całego magazynu](src/lib/storage.ts#L244). Każda karta zapisuje własną kopię wszystkich kampanii. Zalecana blokada drugiego edytora lub kontrola rewizji z obsługą konfliktu. Test odbioru powinien zachować 6 PW i uniemożliwić ciche nadpisanie również przy edycji innej sesji.

### A2. Błędna lokalna kopia może zostać zastąpiona pustą kampanią

**Odtworzone w pamięci na danych testowych.** Pod kluczem `dnd-tracker-v2` umieszczono urwany JSON z nazwą kampanii. Wywołano `loadStore()`, a następnie `saveStore()`, jak przy uruchomieniu aplikacji. Powstała „Kampania 1”, oryginalny fragment zniknął. Nie używano danych użytkownika.

[Odczyt](src/lib/storage.ts#L34), [inicjalizacja](src/lib/storage.ts#L218), [automatyczny zapis](src/App.tsx#L129). Rozdzielić brak wpisu od błędu odczytu. Do czasu decyzji MG wstrzymać zapis i umożliwić pobranie surowych danych. Test odbioru powinien porównać zawartość klucza przed i po nieudanym starcie.

### A3. Import akceptuje niespójny zapis historyczny

**Odtworzone w Node na kopii testowej.** W zapisie walki zawierającej gracza ustawiono `snapshot.joined` na `null`. Parser zaakceptował plik. Wywołanie `buildOrder` z zaimportowaną obsadą zakończyło się błędem odczytu identyfikatora gracza. Osobne próby przepuściły też rundę −3, nieistniejący identyfikator tury, dwóch wrogów o wspólnym ID i ujemne PW gracza. Błędne osłony, ujemne statystyki i niepoprawne flagi widoczności zostały odrzucone.

[Walidacja](src/lib/storage.ts#L308) i [otwieranie zapisanej walki](src/App.tsx#L741). Walidować oba rodzaje zapisów przed zastąpieniem kampanii. Uwzględnić migrację dawnych formatów. Test odbioru powinien sprawdzić, że każdą przyjętą walkę można otworzyć, a odrzucenie pliku pozostawia bieżące dane bez zmian.

## Priorytet 2 — przebieg walki i nagrody

### A4. Zmiana fali pomija zakończenie i rozpoczęcie tury

**Przeglądarka i niezależna próba logiki.** Nadaj ostatniemu aktywnemu goblinowi zatrucie wygasające po jednym końcu jego tury. Pokonaj go i dodaj wilka. W rundach 3 i 4 nadal widniało „Zatrucie · 1”. W drugiej próbie efekty na żywej Mirze miały wygasnąć na końcu tury goblina i na początku tury Miry. Zwykłe przejście do rundy 2 usunęło oba efekty. Przejście do tej samej rundy i tej samej postaci przez posiłki zachowało oba.

[reinforce](src/lib/encounters.ts#L10) zmienia turę bez przetwarzania efektów z [moveTurn](src/lib/effects.ts#L29). Wspólnie obsłużyć oba przejścia. Testować również rzut obronny, efekt okresowy, cofnięcie i ponowienie bez podwójnego naliczenia.

### A5. „Losuj brakujące” ignoruje wpisane wyniki przeszukiwania

**Odtworzone w przeglądarce.** Wpisz 15, 14 i 20 dla dwóch goblinów i wilka. Kliknij „Losuj brakujące (3)”. Wszystkie wpisy mają słabszą jakość, mimo że pola nadal pokazują liczby. Indywidualne „Losuj z testem” dla 15 prawidłowo daje lepszy łup.

[Losowanie grupowe](src/components/LootPanel.tsx#L109) używa poprzednich nagród i nie czyta nowych wyników. Oczekiwane jakości to lepsza, zwykła, lepsza. Uwzględnić wybraną cechę i puste pola albo wyraźnie oddzielić akcję „Losuj bez testu” od zbiorczego rozliczenia testów.

### A6. Skarbiec używa dwóch różnych wartości SW

**Odtworzone w przeglądarce.** Wylosuj skarbiec przy SW 0,25. Zmień pole na 15. Pojedynczy przerzut monet dał 26 sz, grupowy 176 sz. Zgodnie z [wzorem](src/lib/loot.ts#L177) SW 15 powinno dać 160–480 sz, więc 26 sz jest poza zakresem. Po cofnięciu pole nadal wskazywało 15, a po odświeżeniu 0,25.

[Stan pola](src/components/LootPanel.tsx#L96), [przerzut grupy](src/components/LootPanel.tsx#L114), [przerzut pozycji](src/components/LootPanel.tsx#L150). Ujednolicić źródło SW i synchronizować pole po cofnięciu. Sprawdzić również blokadę pojedynczej nagrody, która w próbie zadziałała.

## Interfejs i prywatność

- **U1. Zmiana aliasu w transmisji.** Po wyczyszczeniu „Posłaniec” gracze zobaczyli „Goblin 2” do chwili wpisania „Cień”. Jest to zgodne z opisem pustego pola, ale łatwo ujawnić tożsamość wroga. Doraźnie wstrzymaj transmisję przed edycją. Zalecane zatwierdzanie nazwy przyciskiem i osobna akcja odsłonięcia prawdziwej nazwy. [Pole](src/components/Screen.tsx#L82) i [dane publiczne](src/lib/screen.ts#L11).
- **U2. Pusta drużyna.** W przygotowaniu równocześnie wyświetlają się zachęta do dodania graczy i informacja o trudności. Plan 1C zakładał jeden komunikat. Połączyć wskazówki. [Bestiariusz](src/App.tsx#L859) i [drużyna](src/App.tsx#L1113).

## Weryfikacja techniczna i granice audytu

- `npm test` — 37/37. `npm run build` i `git diff --check` zakończone poprawnie. Node 26.15.1. Dodatkowe próby opisane powyżej wykonano poza stałym zestawem testów.
- Podgląd produkcyjny pod `/initiative-tracker/` na osobnym porcie 4195. Szerokość dokumentu była zgodna z widokiem przy 390 × 844, 768 × 1024 i 1280 × 720. Przy 390 px przycisk −1 miał 44 × 44 px. W sprawdzanej walce nie odnotowano błędów konsoli.
- Wszystkie 334 rekordy miały różne ID i dawały się dopasować według oryginalnej nazwy. Dla każdej pozycji sprawdzono pięć wariantów testu i trzy wartości losowe. Wszystkie 5010 wywołań zwróciły etykietę. Nie oceniano balansu i kompletności polskich tłumaczeń.
- **Ryzyko publikacji.** Przed utworzeniem tego raportu Git wskazywał 32 nieśledzone pliki, w tym komponenty, testy, manifest i skrypt offline. Kompilacja uwzględnia je lokalnie. Przed publikacją należy sprawdzić komplet plików w repozytorium i wykonać kompilację z czystej kopii.
- W tym audycie nie powtarzano fizycznej instalacji PWA, odcięcia sieci ani prób we wszystkich przeglądarkach. Poprzedni test z wyłączonym serwerem opisano w dzienniku etapu 4. Nie sprawdzano publicznej wersji GitHub Pages. Audyt nie obejmował modyfikacji aplikacji ani publikacji.
