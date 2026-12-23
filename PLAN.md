# Plan rozwoju trackera D&D dla mistrza gry

**Stan prac** — etapy 1–5 wdrożone i sprawdzone lokalnie. Wyniki i zakres testów znajdują się w dzienniku.

Celem jest skrócenie czasu, który MG spędza przy ekranie. Po spojrzeniu na tracker ma wiedzieć, kto gra teraz, kto jest następny, ile ma PW i KP oraz jakie efekty trzeba rozpatrzyć. Po walce powinien móc przekazać drużynie listę zdobyczy i później wrócić do tego samego wyniku.

## Jak korzystać z planu

Pierwsze cztery etapy odpowiadają obszarom z audytu. Etap 5 dotyczy usterek odtworzonych w [audycie funkcjonalnym](AUDYT.md). Każda część oznaczona literą to osobna porcja pracy zakończona testem. Po ostatniej części każdego etapu przeprowadź też pełny test odbiorczy. **Przejdź dalej dopiero po zaliczeniu testów.**

1. Przeczytaj ostatni wpis w dzienniku i sprawdź `git status --short`. Zachowaj istniejące zmiany użytkownika. Przy sporządzaniu planu zmodyfikowane były już `src/App.tsx`, `src/index.css` i `src/lib/storage.ts`.
2. Przed poprawką odtwórz błąd lub zapisz oczekiwane zachowanie. Testuj na osobnych danych przykładowych. Przy zmianach zapisu zachowaj kopię wcześniejszego formatu do testów migracji.
3. Po każdej części uruchom testy automatyczne i `npm run build`, następnie sprawdź opisany scenariusz w aplikacji uruchomionej przez `npm run dev`. Przy zmianach interfejsu sprawdź też klawiaturę i dotyk.
4. Po każdym etapie powtórz testy odbiorcze wcześniejszych etapów oraz wspólną kontrolę poniżej. Zapisz wyniki, wykryte problemy i poprawki w dzienniku. Zgłoś użytkownikowi wynik etapu.
5. Oznacz wykonane zadania przez `[x]`. Przy błędzie popraw przyczynę i powtórz test. Jeśli testu nie da się wykonać, zapisz blokadę i pozostaw etap otwarty.

| Etap | Zakres | Stan | Warunek odbioru |
|---|---|---|---|
| 1 | Stabilność, zapis i interfejs | Zaliczone lokalnie | MG kończy i wznawia starcie bez pominiętych tur i utraty danych |
| 2 | Mechaniki walki | Zaliczone lokalnie | MG obsługuje grupę wrogów, efekty i obrażenia bez opuszczania kolejki |
| 3 | Podsumowanie i łup | Zaliczone lokalnie | MG rozlicza starcie, kopiuje zdobycze i odzyskuje identyczny wynik z historii |
| 4 | Drugi ekran, historia i gra offline | Zaliczone lokalnie | Gracze widzą wyłącznie jawne dane, a MG może prowadzić przygotowaną sesję bez sieci |
| 5 | Stabilizacja | Zaliczone lokalnie | Regresje A1–A6 oraz U1–U2 sprawdzone, kompilacja z czystej kopii i próba offline zakończone |

## Wspólna kontrola po każdym etapie (wyniki etapów 1–5)

- [x] Kompilacja produkcyjna i wszystkie testy automatyczne przechodzą. Brak nowych błędów w konsoli podczas testowego starcia.
- [x] Przejdź drogę od pustej kampanii przez dodanie gracza i dwóch goblinów do zakończenia walki i sprawdzenia łupu.
- [x] Sprawdź widoki 390 × 844, 768 × 1024 i 1280 × 720. Strona nie przewija się w poziomie, KP i PW są rozdzielone, przyciski pozostają dostępne. Sprawdź też walkę z 20 uczestnikami i długimi nazwami.
- [x] Przejdź główne akcje klawiaturą. Fokus jest widoczny, pola mają etykiety, zamknięcie okna przywraca fokus, a aktywna tura jest oznaczona również tekstem.
- [x] Odśwież stronę, przełącz sesję, wróć i sprawdź stan. Wyeksportuj dane i zaimportuj je w osobnym profilu. Sprawdź też starszy zapis i odrzucenie uszkodzonego pliku bez nadpisania kampanii.

## Etap 1 — Stabilność i wygoda obsługi

### 1A. Kolejka i testy regresji

- [x] Dodać polecenie `npm test` do uruchamiania testów bez trybu obserwacji. Zacząć od logiki kolejki w `src/lib/combat.ts` i jej użycia w `src/App.tsx`.
- [x] Rozdzielić kolejność wynikającą z inicjatywy od wyświetlania pokonanych na końcu. Zapamiętać pozycję aktywnej postaci, nawet jeśli spadnie do 0 PW.
- [x] Sprawdzić przejścia w obie strony, zmianę rundy, ostatniego wroga, NPC i powrót pokonanego do walki.

**Test 1A.** Ustaw Mirę na 19, Goblina 1 na 17 i Goblina 2 na 11. W turze Goblina 1 odejmij mu 10 z 7 PW. Po „Następnej turze” działa Goblin 2 w rundzie 1. Dopiero kolejny krok prowadzi do Miry w rundzie 2. „Poprzednia tura” wraca do Goblina 2 w rundzie 1. Powtórz dla pierwszego i ostatniego miejsca w kolejce.

### 1B. Zapisy, historia i cofanie

- [x] Rozdzielić szablon starcia, zapis przebiegu i zakończoną walkę. Udostępnić „Zapisz szablon”, „Wznów”, „Zobacz wynik” i „Rozegraj ponownie”. Nowa rozgrywka ma własny identyfikator.
- [x] Zapisywać uczestników, PW, kolejność, turę, rundę, fazę, notatki i łup. Dodawane w kolejnych etapach efekty oraz nagrody również objąć zapisem i eksportem.
- [x] W `src/types.ts` i `src/lib/storage.ts` uwzględnić migrację starszych danych. Dawne szablony zachować jako szablony. Nie uzupełniać fikcyjnego przebiegu. Sygnalizować błąd zapisu lokalnego.
- [x] Dodać dziennik zdarzeń, cofanie i ponawianie. Jedna akcja grupowa to jeden wpis. „Poprzednia tura” zmienia pozycję w kolejce. „Cofnij” odtwarza stan sprzed operacji, także po przypadkowym zakończeniu walki.
- [x] Obsłużyć Ctrl/Cmd + Z i ponawianie poza polami tekstowymi. Nowa operacja po cofnięciu usuwa możliwość ponowienia starej zmiany.

**Test 1B.** W rundzie 2 zadaj obrażenia, zmień sesję, wróć i wznów walkę. Porównaj PW, rundę i turę. Pokonaj ostatniego wroga, cofnij i ponów. Wylosuj łup, otwórz inną walkę i wróć do wyniku. Łup pozostaje taki sam. Rozegranie kopii przywraca początkowe PW w kopii i zachowuje oryginalny wynik.

### 1C. Przygotowanie i walka na różnych ekranach

- [x] Zachować ciemne, ciepłe tło, złote akcenty i szeryfowe nagłówki. Ograniczyć ramki. Powiększyć liczby PW i inicjatywy, zastosować cyfry o stałej szerokości. Dążyć do pól dotykowych 44 × 44 px na telefonie.
- [x] Pokazać trzy główne widoki. W przygotowaniu wydzielić krok inicjatywy. Używać jednego głównego przycisku na krok i wyjaśniać, czego brakuje do przejścia dalej.
- [x] Zmienić „Glosariusz” na „Bestiariusz”. Poprawić polskie nazwy i odmianę, filtry i widoczność akcji dodawania. Pokazać jeden komunikat o braku drużyny. Ukryć sterowanie obrażeniami podczas przygotowania.
- [x] Zwinąć kampanie podczas walki. Przenieść import i eksport do ustawień, a reset i edycję do menu. Pokazać rundę raz, wyróżnić „Teraz” i „Następny”. Zwinąć pokonanych.
- [x] Dodać stały pasek zmiany tur i cofania. Na telefonie zastosować karty z podpisami KP i PW. Ostatni wiersz musi być dostępny ponad paskiem.

**Test 1C.** Na ekranie 390 × 844 przejdź od pustej drużyny do drugiej rundy bez poziomego przewijania. W audycie strona miała 758 px szerokości przy ekranie 390 px. Po poprawce szerokość dokumentu nie przekracza szerokości widoku. Na laptopie przy pustej drużynie sprawdź widoczność filtrów, KP i dodawania.

**Odbiór etapu 1** — wykonaj 1A–1C w jednym starciu, przerwij je w połowie, wznów z katalogu i sprawdź zapis zakończonej walki. Wykonaj wspólną kontrolę.

## Etap 2 — Prowadzenie walki

### 2A. Grupy i bestiariusz

- [x] Dodać licznik liczby stworzeń, stabilną numerację od 1, inicjatywę grupową, indywidualną i ręczną. Pozwolić rozstrzygać remisy myszą i klawiaturą.
- [x] Dodać ulubione, ostatnio używane, wyszukiwanie PL/EN, zakres SW i filtr środowiska tam, gdzie są dane. Nie ukrywać stworzeń z brakującymi danymi bez wyjaśnienia.
- [x] Otwierać kartę potwora obok kolejki z akcjami, reakcjami, odpornościami i notatkami MG. Na telefonie użyć zamykanego panelu. Automatyczne przełączanie karty ma być opcjonalne.

**Test 2A.** Dodaj sześć goblinów jednym działaniem, ustaw wspólną inicjatywę, zmień kolejność remisu i usuń środkowego goblina. Dodaj następnego. Nazwy pozostają unikalne, a otwieranie karty nie zmienia tury.

### 2B. PW i obrażenia

- [x] Zachować szybkie zmiany PW. Dodać paski zdrowia, leczenie, wpisywanie wartości bezpośrednio, tymczasowe PW, przywracanie do walki i opcjonalne rzuty przeciw śmierci dla graczy. Respektować ustawienia widoczności PW.
- [x] Dodać obrażenia grupowe z możliwością wybrania pełnej wartości, połowy lub zera dla poszczególnych celów. Przed zatwierdzeniem pokazać podgląd.

**Test 2B.** Trzy cele mają po 40 PW. Pierwszy ma dodatkowo 5 tymczasowych PW. Zastosuj odpowiednio 28, 14 i 0 obrażeń. Oczekiwane PW to 17, 26 i 40. Pierwszy cel ma 0 tymczasowych PW. Jedno cofnięcie przywraca całą trójkę i tymczasowe PW.

### 2C. Efekty i koncentracja

- [x] Dodać stany z opisami, źródłem, licznikiem i momentem wygaśnięcia. Uwzględnić początek lub koniec wskazanej tury, rzut obronny i ręczne usunięcie.
- [x] Przypominać o koncentracji po obrażeniach, efektach okresowych i rzutach obronnych. Pozostawić decyzję MG. Zapisać i odtwarzać efekty wraz z walką.
- [x] Dodać skróty zmiany tury i listę skrótów. Wyłączyć je w polach edycji i otwartych oknach dialogowych.

**Test 2C.** Nałóż efekt do końca następnej tury źródła i zadaj obrażenia postaci utrzymującej koncentrację. Sprawdź pojedyncze przypomnienie. Wznów zapis, doprowadź do wygaśnięcia, cofnij i ponów. Licznik nie może zmniejszać się podwójnie.

**Odbiór etapu 2** — rozegraj trzy rundy z czterema graczami, grupą sześciu goblinów i magiem. Użyj karty, obrażeń grupowych i koncentracji. Wznów starcie z aktywnym efektem. Powtórz odbiór etapu 1 i wspólną kontrolę.

## Etap 3 — Podsumowanie i generator łupu

### 3A. Rozliczenie starcia

- [x] Pokazać rundy, pokonanych i PD. Oddzielić faktycznie pokonanych od żywych wrogów po ręcznym zakończeniu. Wykluczyć sojuszników z automatycznych nagród.
- [x] Dodać tryby „Szybki”, „Przeszukiwanie” i „Skarbiec”. Zachować autorskie progi jakości testu. Pozwolić MG wybrać Zręczność, Śledztwo, Percepcję lub własny test.
- [x] Rozróżnić „Bez testu” i „Pomiń przeciwnika”. Domyślnie bez testu losować z tabeli słabszej jakości zamiast stale zwracać pierwszy przedmiot. Pominięcie celu nie przyznaje nagrody.
- [x] Dodać losowanie zbiorcze, blokowanie, przerzut pojedynczego wyniku, ręczną edycję i dodanie własnej nagrody.

**Test 3A.** Sprawdź wyniki testów 9, 10, 14 i 15. Oczekiwane jakości to słabsza, zwykła, zwykła i lepsza. Użyj kontrolowanych wartości losowych do sprawdzenia różnych wyników bez testu. Zablokuj jeden wynik i przerzuć pozostałe. Blokada i pominięcie muszą być respektowane.

### 3B. Tabele i przekazywanie zdobyczy

- [x] Powiązać tabele z SW i typem stworzenia. Dodać możliwość braku wartościowego łupu, profil hojności kampanii i własne tabele MG. Zapewnić wynik zastępczy dla własnego stworzenia bez SW lub typu.
- [x] Sumować monety i identyczne przedmioty, dzielić monety z widoczną resztą, kopiować listę dla graczy bez prywatnych notatek i przechowywać wynik w historii.
- [x] Zapisywać konkretne wyniki. Zmiana tabel, ponowne otwarcie lub eksport i import nie mogą samoczynnie przelosować nagród.

**Test 3B.** Użyj goblina, wilka, własnego wroga, sojusznika i żywego przeciwnika. Sprawdź właściwe tabele i listę uprawnionych celów. Podziel 11 monet jednego nominału między 4 osoby bez wymiany walut. Każda dostaje 2, pozostają 3. Porównaj skopiowany tekst i wynik po imporcie z oryginałem.

**Odbiór etapu 3** — zakończ walkę z etapu 2, wygeneruj łup, zablokuj przedmiot, przerzuć pozostałe i skopiuj listę. Otwórz inną sesję i wróć do identycznego podsumowania. Powtórz wcześniejsze odbiory i wspólną kontrolę.

## Etap 4 — Drugi ekran, historia i gra offline

### 4A. Widok graczy

- [x] Udostępnić drugie okno tej samej przeglądarki z rundą, kolejką, aktywną turą, jawnymi efektami i opisowym stanem zdrowia. Pozwolić MG ukrywać nazwy i całych uczestników.
- [x] Przesyłać do okna wyłącznie dane przeznaczone dla graczy. Ukryte informacje nie mogą mignąć przy starcie, zmianie sesji lub ponownym połączeniu.

**Test 4A.** Ukryj potwora, nadaj innemu alias i dodaj prywatną notatkę. Otwórz i odśwież widok graczy, zmień turę, cofnij obrażenia i przełącz sesję. Sprawdź także dane przekazywane między oknami. Nie mogą zawierać tajnych pól.

### 4B. Rozbudowane spotkania i historia

- [x] Dodać fale przeciwników, przypomnienia o akcjach legendarnych i akcjach leża. Zapewnić MG możliwość kontynuacji po pokonaniu bieżącej fali.
- [x] Zbudować historię kampanii ze statystykami walk oraz listą zdobytych skarbów. Uwzględniać cofnięte działania i odróżniać ponowne rozegranie od ponownego otwarcia.

**Test 4B.** Pokonaj pierwszą falę, dodaj drugą i wznów zapis. Sprawdź kolejność, przypomnienia i brak przedwczesnego rozliczenia. Dwukrotne otwarcie wyniku nie podwaja PD ani łupu.

### 4C. Instalacja i praca offline

- [x] Dodać instalację PWA oraz pamięć podręczną aplikacji, bestiariusza i tabel łupu. Uwzględnić ścieżkę publikacji GitHub Pages. Aktualizację zastosować w bezpiecznym momencie poza aktywną walką.
- [x] Pokazać gotowość do pracy offline oraz informację, że dane są lokalne. Zapewnić łatwy dostęp do kopii zapasowej.

**Test 4C.** Uruchom produkcyjny podgląd, załaduj zasoby, odłącz sieć i ponownie otwórz aplikację. Wyszukaj potwora, rozegraj walkę, wylosuj łup i odśwież stronę. Po powrocie sieci sprawdź aktualizację i zachowanie danych.

**Odbiór etapu 4** — rozegraj dwufalowe starcie z drugim ekranem bez sieci po wcześniejszym przygotowaniu aplikacji. Sprawdź prywatność, historię i eksport. Powtórz wcześniejsze odbiory i wspólną kontrolę.

## Etap 5 — Stabilizacja po audycie

### 5A. Ochrona zapisów

- [x] A1. Zablokować drugiego edytora MG, pozostawić dostęp do ekranu graczy i sprawdzać wersję zapisu przed nadpisaniem.
- [x] A2. W razie błędu odczytu wstrzymać zapis, udostępnić oryginał i przywracanie poprawnej kopii.
- [x] A3. Sprawdzić stan bieżący i archiwalny przed importem. Zachować obsługę poprzedniego formatu.

**Test 5A.** W dwóch kartach MG spróbuj nadpisać zmianę z 7 na 6 PW. Po zamknięciu pierwszej otwórz drugą i sprawdź 6 PW. Na kontrolowanym magazynie sprawdź nienaruszalność uszkodzonego JSON i odrzucanie niepoprawnych kopii.

### 5B. Tury i nagrody

- [x] A4. Rozpatrzyć zakończenie tury i rozpoczęcie następnej przy zmianie fali.
- [x] A5. Uwzględnić wyniki i wybraną cechę przy zbiorczym przeszukiwaniu.
- [x] A6. Ujednolicić SW przerzutu pojedynczego i grupowego oraz odtwarzać je przy cofaniu.

**Test 5B.** Efekt powinien wygasnąć dokładnie raz po przejściu między falami. Sprawdź cofnięcie i ponowienie. Wpisz 15, 14 i 20, wylosuj trzy brakujące nagrody i sprawdź ich jakość. Zmień SW z 0,25 na 15, przerzuć pojedynczą nagrodę, cofnij i ponów. Porównaj z przerzutem grupowym.

### 5C. Prywatność i odbiór

- [x] U1. Przekazywać graczom wyłącznie zatwierdzony pseudonim. Oddzielić ujawnienie prawdziwej nazwy od edycji.
- [x] U2. Pokazywać jedną wskazówkę przy pustej drużynie.
- [x] Sprawdzić komplet lokalnych źródeł i zasobów w osobnym katalogu po npm ci.

**Odbiór etapu 5.** Zmień pseudonim podczas transmisji, sprawdź pusty tekst i odśwież ekran graczy. Powtórz regresje wcześniejszych etapów, rozegraj dwie fale bez serwera i porównaj łup oraz historię po eksporcie, imporcie i odświeżeniu.

## Dziennik realizacji

Po każdej części i odbiorze dopisz wiersz. Podawaj faktycznie wykonane polecenia, urządzenia lub rozmiary widoków, wynik i pozostałe ograniczenia. Nie oznaczaj planowanego testu jako zaliczonego.

| Data | Część | Zmiany | Testy i wynik | Problemy lub następny krok |
|---|---|---|---|---|
| 2026-12-23 | 1A | Oddzielono widok pokonanych od kolejności inicjatywy | Przed poprawką 2/4 testy nie przeszły. Po poprawce 4/4 i kompilacja OK. W przeglądarce pokonanie środkowego goblina, zmiana rundy i powrót OK | Bez pominiętych tur |
| 2026-12-23 | 1B | Osobne szablony i rozgrywki, migracja, historia i cofanie | 8/8 i kompilacja OK. Cofnięcie dobicia, ponowienie, pełne PW kopii oraz pochodnia w oryginale po odświeżeniu OK | Ostatnie 50 operacji można cofnąć w pamięci. Odświeżenie zachowuje stan i dziennik, czyści stos cofania |
| 2026-12-23 | 1C | Uproszczono przygotowanie, nawigację, bestiariusz, okna i karty | 8/8 i kompilacja OK. 20 uczestników, szerokości dokumentu 390, 768 i 1280 px zgodne z oknem. W telefonicznym widoku przycisk kończy się na x=364 i y=837. Enter, Ctrl+Z, Ctrl+Shift+Z i Escape OK | Symulowane rozmiary w przeglądarce. Fizyczny ekran dotykowy nie był dostępny |
| 2026-12-23 | Odbiór 1 | Pusta kampania, gracz, dwa gobliny, przełączenie sesji w rundzie 2, wznowienie, łup i kopia. Poprawiono też adres zasobów podglądu Vite | 10/10 w npm test, npm run build i git diff --check OK. Bez błędów konsoli w sprawdzonych widokach. Test odtworzył zawartość pliku eksportu w osobnym magazynie i odrzucił uszkodzony JSON | Przeglądarka potwierdziła wywołanie eksportu, ale nie udostępniła pobranego pliku. W osobnym środowisku produkcyjnym na innym porcie zaimportowano plik z tego samego serializatora i potwierdzono rundę 3 oraz pochodnię po odświeżeniu. Dalej 2A |
| 2026-12-23 | 2A | Grupy, tryby inicjatywy, kolejność remisów, polskie aliasy, ulubione, filtry i karta z notatkami | 12/12 testów i kompilacja OK. W przeglądarce sześć goblinów ze wspólnym rzutem. Enter przesunął drugiego przed pierwszego, po usunięciu trzeciego dodano siódmego. Karta zachowała turę | Brak danych środowiskowych w bazie. Dodano orientacyjne sugestie i filtr „Bez danych” |
| 2026-12-23 | 2B | Paski zdrowia, leczenie, tymczasowe PW, rzuty graczy i obrażenia grupowe | 15/15 testów i kompilacja OK. Scenariusz 40 PW dał 17, 26, 40. W interfejsie 7 PW przy 6 obrażeniach dało 6, 4, 7. Jedno cofnięcie przywróciło również 5 tymczasowych PW | Potwierdzono ponowienie, przywrócenie z 1 PW i wyzerowanie rzutów po leczeniu |
| 2026-12-23 | 2C | Efekty, przypomnienia i skróty | 18/18 testów i kompilacja OK. Po obrażeniach jedno przypomnienie koncentracji. Po odświeżeniu zatrucie pozostało na goblinie i wygasło na koniec drugiej tury maga. Cofnięcie i ponowienie poprawne | N w otwartym oknie nie przesuwa kolejki |
| 2026-12-23 | Odbiór 2 | Trzy rundy, 4 graczy, 6 goblinów i mag. Następnie 9 wilków, obrażenia dla 16 wrogów i cofnięcie. Poprawiono aktualne PW w karcie. Powtórzono scenariusz Miry i dwóch goblinów | 20/20 w npm test, npm run build i git diff --check OK. Bez błędów konsoli. Szerokości 390, 768, 1280 px zgodne z oknem. Po otwarciu z katalogu osobno zachowane koncentracja i pochodnia. Testy automatyczne kopii, migracji i odrzucenia wadliwych danych OK | Rozmiary symulowane w przeglądarce. Kopię sprawdzono w niezależnym magazynie testowym. Następny etap 3A |
| 2026-12-23 | 3A | Progi 9, 10, 14 i 15, losowanie bez testu, pomijanie, blokady, test własny Tropienie, skarbiec i nagroda MG | 24/24 testy i kompilacja OK. Po odświeżeniu zachowano blokadę pochodni i pominięcie goblina | Ręczne zmiany chronione przed przerzutem |
| 2026-12-23 | 3B | Sprawdzono goblina, wilka, własnego wroga, sojusznika i żywego wroga. Tabela MG dała 15 × 11 sz. Jej usunięcie zachowało 165 sz do przerzutu | 29/29 testów. W schowku dwie pochodnie, po 2 ss na osobę i 3 ss reszty z 11 ss. Bez notatki MG. Po imporcie identyczna lista i prywatne dane w zapisie | Rozszerzono pule o drugą nagrodę każdej jakości |
| 2026-12-23 | Odbiór 3 | Wznowiono zapisy z etapów 1 i 2. Zakończono walkę w R4 z 20 uczestnikami, 16 pokonanych, 3050 PD. Zablokowano linę, przerzucono resztę, sprawdzono cofanie, schowek, przełączenie sesji i odświeżenie | Listy R2 i R4 identyczne po powrocie. Escape przywraca fokus. Bez błędów konsoli i przewijania poziomego przy 390, 768 i 1280 px. npm test 29/29, npm run build i git diff --check OK | Wcześniejsze scenariusze sprawdzono na istniejących zapisach i automatycznie. Widoki symulowane, import w magazynie testowym. Następna część 4A |
| 2026-12-23 | 4A | Drugi ekran, pseudonimy, jawne efekty i opis zdrowia. Domyślne ukrycie uczestników. Przesyłanie tylko wybranych pól | npm test 30/30, npm run build OK. W dwóch oknach sprawdzono Strażnika, prywatną notatkę, ukryte gobliny, zmianę tury, osłonę, obrażenia, cofnięcie, odświeżenie i zmianę sesji | Ten sam profil przeglądarki. Po zmianie sesji ekran czeka na MG |
| 2026-12-23 | 4B | Fale, przypomnienia i historia kampanii na podstawie zapisanych rozgrywek | npm test 33/33 i npm run build OK. Po 6 goblinach dodano wilka, po odświeżeniu fala 2, runda 2. Ponowne otwarcie zachowało 3500 PD z trzech walk. Sprawdzono akcje legendarne i kolejność leża przy remisie | Statystyki zmian PW od wdrożenia licznika. Starsze zapisy mogą być niepełne |
| 2026-12-23 | 4C | Manifest, ikony, pamięć podręczna w ścieżce GitHub Pages, status i kopia JSON. Po nieudanym otwarciu drugiego okna offline poprawiono dopasowanie adresu zawierającego fragment | npm run build i npm run preview na porcie 4194. Przy wyłączonym serwerze odświeżono aplikację i wyszukano gobliny. Po przywróceniu serwera aktualizacja poczekała do końca walki, po zastosowaniu zachowano dwa wyniki po 3 sm | Weryfikacja manifestu i ikon bez instalacji na urządzeniu. Symulacja niedostępności serwera aplikacji |
| 2026-12-23 | Odbiór 4 | Po poprawce ponownie wyłączono serwer. Dwa gobliny, ukryty wilk w drugiej fali, przypomnienie leża, alias Cień, cofnięcie obrażeń, odświeżenie ekranu graczy, 150 PD. Po zamknięciu walki dwa osobne wyniki, 250 PD i 39 PW obrażeń. Pobrano kopię JSON. Po odświeżeniu identyczny łup w schowku | npm test 37/37, npm run build, git diff --check OK. Bez błędów w konsoli podglądu. Szerokości 390, 768 i 1280 px bez przewijania poziomego. Automatyczna regresja wcześniejszych etapów obejmuje trzy rundy, 20 uczestników, koncentrację, ponowne otwieranie, kopię, migrację i blokadę łupu | Rozmiary symulowane w przeglądarce. Testy importu w oddzielnym magazynie. Bez publikacji |
| 2026-12-23 | 5A | Dodano blokadę edytora, porównanie zapisów, odzyskiwanie i walidację. Poprawiono podwójne zajęcie blokady w trybie deweloperskim | npm test 40/40 i npm run build OK. Na npm run dev w drugiej karcie zablokowano edycję, po zwolnieniu odczytano 6 PW. Kontrolowany magazyn testowy zachował urwany JSON i odrzucił niespójne dane | Odzyskiwanie uszkodzonego magazynu testowano automatycznie. Pełna blokada wymaga Web Locks |
| 2026-12-23 | 5B | Wspólne rozpatrywanie efektów, zbiorcze testy i SW skarbca | npm test 43/43 i npm run build OK. W przeglądarce zatrucie wygasło raz po wejściu wilka. Cofnięcie i ponowienie OK. Tropienie 15, 14 i 20 dało lepszy, zwykły, lepszy łup. Przerzut przy SW 15 dał 208 sz, cofnięcie SW 0,25 i 16 sz, ponowienie 208 sz. Po przerzucie grupowym i odświeżeniu SW 15 i 160 sz | Weryfikacja na danych testowych |
| 2026-12-23 | 5C | Pseudonim zatwierdzany oddzielnie, jawne odsłonięcie nazwy, jedna wskazówka o pustej drużynie | npm test 43/43 i npm run build OK. Drugi ekran zachował „Posłaniec” po wyczyszczeniu pola i po odświeżeniu. Następnie „Cień” po zapisie i „Goblin 1” po świadomym ujawnieniu. Kolejka bez przewijania poziomego przy 390, 768 i 1280 px | Symulowane rozmiary okna |
| 2026-12-23 | Odbiór 5 | Osobny katalog z bieżącymi źródłami, npm ci, npm test 43/43, npm run build, git diff --check. Podgląd produkcyjny na porcie 4196, po przygotowaniu wyłączono serwer | Mira, dwa gobliny i wilk, dwie fale, drugi ekran i ukryte posiłki. Skopiowany łup identyczny po przerzucie z blokadą, eksporcie, imporcie i odświeżeniu. Historia 1 walka, 2 rundy, 150 PD i 25 PW obrażeń. Bez błędów konsoli | Czysta kopia obejmowała również pliki nieśledzone. Bez publikacji, instalacji na urządzeniu i zmian w indeksie Git |

## Poza obecnym zakresem

Mapa taktyczna, pełny kreator postaci, ekwipunek graczy, konta, chmura, kości 3D i generowanie opisów przez AI pozostają na później. Najpierw doprowadź do końca przebieg od przygotowania starcia do zapisania nagród.

## Szczegóły z audytu do sprawdzenia przy wdrożeniu

- **1A–1B** — edycja i wznowienie nie mogą zerować PW. Odróżniać zapisy o tej samej nazwie. Cofnięcie błędnego dobicia przywraca również aktywną turę.
- **1C** — usunąć napis „Foldery”, zbędną edycję już otwartego formularza i powtarzane instrukcje. Stosować zielony dla graczy, czerwony dla wrogów i złoty dla aktywnej postaci oraz najważniejszej akcji. Statusy bez przyciskopodobnych ramek, działania ryzykowne w menu z potwierdzeniem. Bez dodatkowych dekoracji. Cel typograficzny w px — tekst 15–16, imiona 16–18, inicjatywa 20–24, PW 18–22, KP 16–18, opisy 13–14, aktywna postać 24–28.
- **1C** — ścieżka Przygotowanie → Inicjatywa → Walka → Podsumowanie. Dobór graczy, ocena trudności i opcjonalny szablon. Automatyczny rzut wrogów przy przejściu do inicjatywy, wpisanie lub losowanie wyników graczy. Utrzymać szybkie zmiany PW −1, −5, −10, +1 i wpisywanie wartości z plusem. Jawne leczenie w 2B.
- **2A–2C** — karta zawiera również szybkość, cechy, modyfikatory, podatności, zdolności specjalne. Zapewnić stany zatrucia, powalenia, ogłuszenia, paraliżu, przerażenia, niewidzialności, unieruchomienia, nieprzytomności i koncentrację. Opis dostępny myszą, dotykiem i klawiaturą.
- **3** — testy przeszukiwania także według własnej cechy MG. Profile ubogi, standardowy, hojny i wysoka magia. Przykładowe pule obejmują gobliny (monety, mapy), wilki (skóry), szkielety (kości), pająki (jad), smoki (łuski i skarby), magów (zwoje) i żywiołaki (esencje). Skarbiec może dotyczyć bossa, obozu lub lochu.
- **4** — opcjonalny drugi ekran na telewizorze z opisowym zdrowiem. Synchronizacja lokalna bez konta. Statystyki obejmują także obrażenia i leczenie.

Inspiracje z audytu obejmują [Shieldmaiden](https://shieldmaiden.app/tools/combat-tracker), [D&D Beyond Encounters](https://www.dndbeyond.com/posts/1135-tutorial-how-to-build-encounters-and-run-them-on-d), [SIT](https://extensions.owlbear.rodeo/sit) i [Quick5e](https://www.quick5e.com/tools/loot-generator/).
