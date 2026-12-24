# Tracker inicjatywy D&D

Aplikacja dla MG: przygotowanie walki, baza potworów SRD i prowadzenie inicjatywy przy stole.

## Zakładki potyczki

Klikaj nazwy etapów, by zmieniać widok. W trakcie walki możesz dodać wrogów w „Przygotowaniu” i poprawić kolejność w „Inicjatywie”. Powrót do „Walki” zachowuje bieżącą turę. Skróty N i P działają tylko w tym widoku.

„Podsumowanie” pokazuje pokonanych wrogów i XP. Łup można losować po zakończeniu walki. Wtedy wcześniejsze zakładki służą do podglądu. Po odświeżeniu aplikacja otwiera rzeczywisty etap potyczki.

## Uruchomienie

```bash
npm install
npm run dev
```

## Przebieg

1. Ustaw drużynę, dodaj wrogów w bestiariuszu i opcjonalnie zapisz szablon.
2. Przejdź do inicjatywy. Aplikacja wylosuje brakujące wyniki wrogów. Wpisz lub wylosuj wyniki graczy i rozpocznij walkę.
3. Zmieniaj PW i przechodź między turami. „Cofnij” i „Ponów” działają także przez Ctrl/Cmd + Z i Ctrl/Cmd + Shift + Z poza polami tekstowymi.
4. W katalogu wybierz „Wznów” lub „Zobacz wynik”. „Rozegraj ponownie” tworzy kopię do przygotowania.

Dane zostają w przeglądarce (`localStorage`). Ustawienia zawierają eksport i import JSON. Rozgrywka ma własną kopię drużyny. Odświeżenie zachowuje stan i historię zdarzeń, ale czyści pamięć cofania (do 50 operacji).

## Ochrona zapisów

- Prowadź kampanię z jednej karty MG. W przeglądarkach obsługujących Web Locks druga karta wyświetli informację o blokadzie. Po zamknięciu pierwszej wybierz „Spróbuj ponownie”. Ekran graczy może działać równolegle.
- Przed zapisem aplikacja porównuje dane w pamięci z ostatnio wczytaną wersją. W razie konfliktu pobierz kopię tej karty i wczytaj nowszy zapis. Aplikacja nie scala równoległych zmian. Bez Web Locks sama kontrola wersji nie zabezpiecza przed dwoma zapisami wykonanymi dokładnie jednocześnie.
- Jeśli tracker nie odczyta lokalnych danych, zatrzyma automatyczny zapis. Najpierw pobierz oryginalny zapis. Następnie wybierz prawidłową kopię JSON, sprawdź nazwy kampanii i potwierdź przywrócenie. Bez poprawnej kopii zachowaj oryginał do naprawy. Nie czyść danych witryny.
- Import sprawdza bieżące sesje i zapisane walki, w tym powiązania graczy z inicjatywą, numery rund, identyfikatory i zakresy PW.

## Prowadzenie walki

- W bestiariuszu wybierz liczbę i tryb inicjatywy przed dodaniem stworzeń. Wspólny rzut dotyczy jednej dodanej grupy. Strzałki przy remisach zmieniają kolejność. Polskie aliasy można wpisywać bez znaków diakrytycznych. Środowiska to orientacyjne podpowiedzi dla części bazy.
- Kliknięcie nazwy potwora otwiera kartę z notatkami MG. Od 1200 px szerokości karta mieści się obok kolejki. W ustawieniach można włączyć automatyczne przełączanie.
- „Lecz / PW” pozwala ustawić aktualne i tymczasowe PW. Obrażenia zużywają najpierw tymczasowe PW. „Obrażenia grupowe” pokazują podgląd dla każdego celu. Połowę zaokrąglamy w dół.
- Aby śledzić rzuty przeciw śmierci, włącz pokazywanie i zmianę PW drużyny w ustawieniach, a następnie zaznacz rzuty w menu ••• potyczki. MG wpisuje sukcesy i porażki gracza przy 0 PW.
- „+ Efekt” pozwala wskazać źródło oraz turę rozpatrzenia. Licznik zlicza wystąpienia wybranego początku lub końca tury. Kliknij stan, by zobaczyć jego opis lub go usunąć. Przy przypomnieniu MG rozstrzyga wynik i wybiera „Rozpatrzono” lub „Zakończ efekt”.
- N i P przesuwają kolejkę, a znak zapytania otwiera listę skrótów. Użyj cofania, by odtworzyć pełny stan sprzed zmiany tury.

## Kolejna walka w tej samej sesji

W podsumowaniu kliknij „Następna walka →”, aby przygotować pustą potyczkę. Strzałka obok przycisku rozwija listę szablonów zapisanych w tej sesji. Zakończone i trwające walki pozostają w panelu kampanii.

Drużyna przechodzi z aktualnymi PW. Jeśli pozostały tymczasowe PW lub efekty, zaznacz te, które nadal obowiązują. Tymczasowe PW są domyślnie zaznaczone. Efekt odliczany według tury przeciwnika z poprzedniej walki wymaga ręcznego usunięcia. Inicjatywę ustalasz od nowa. Wynik, łup i PD poprzedniej potyczki pozostają w jej historii.

„Rozegraj ponownie” przygotowuje kopię poprzedniego starcia z bazową drużyną kampanii. „Kontynuuj kolejną falą” pozostawia walkę w tym samym wpisie historii.

## Testy

Uruchom `npm test` w Node.js 22.18+ i `npm run build`. Podgląd produkcyjny przez `npm run preview` korzysta ze ścieżki `/initiative-tracker/`. Scenariusze odbiorcze i postęp są w [PLAN.md](PLAN.md).

## GitHub Pages

Po pushu na `main` workflow buduje aplikację i publikuje ją pod adresem:

https://mileq10.github.io/initiative-tracker/

W ustawieniach repozytorium źródło GitHub Pages musi być ustawione na **GitHub Actions**.

## Rozliczenie walki i łup

Po zakończeniu walki zobaczysz liczbę rund, pokonanych i ocalałych wrogów oraz zdobyte PD. Automatyczne nagrody i PD dotyczą wyłącznie wrogów z 0 PW. Pominięcie przeszukania nie usuwa zdobytych PD.

- **Szybki** losuje brakujące nagrody bez testu ze słabszej puli. „Pomiń przeciwnika” wyłącza cel z losowania. „Zablokuj” chroni wynik przed przerzutem. Ręczne wpisy są domyślnie zablokowane.
- **Przeszukiwanie** pozwala wybrać Zręczność, Śledztwo, Percepcję lub własny test. Wynik poniżej 10 oznacza słabszy łup, 10–14 zwykły, a od 15 lepszy. „Losuj brakujące” stosuje wpisane wyniki i wybraną cechę. Puste pole oznacza losowanie bez testu. Przerzut zachowuje wynik wcześniejszego testu.
- **Skarbiec** dodaje wspólną nagrodę do zdobyczy z przeciwników. Ustaw SW bossa, obozu lub lochu. Przerzut pojedynczej nagrody i całego skarbca korzysta z widocznego SW. Cofnięcie odtwarza poprzednie nagrody i SW. Poszczególne wyniki można blokować osobno.

W „Tabelach” wybierz profil hojności kampanii lub dodaj własne wyniki, po jednym w wierszu. Przykładowe wpisy to `11 sz`, `2 × Perła` oraz `-` dla pustego wyniku. Tabela typu stworzenia ma pierwszeństwo przed ogólną. W obrębie typu najpierw sprawdzana jest wybrana jakość. Domyślne pule są autorskie. Zmiany dotyczą kolejnych losowań.

„Łup drużyny” łączy identyczne przedmioty i dzieli każdy nominał osobno. Wpisz liczbę osób i zatwierdź Enterem lub opuść pole. „Kopiuj łup” przekazuje nazwy, ilości, podział i resztę. Prywatne informacje wpisuj w „Opis dla MG”. W katalogu „Zobacz wynik” otwiera zapisane nagrody bez ponownego losowania.

## Drugi ekran i prywatność

W trakcie walki wybierz „Ekran graczy”. Wpisz pseudonim i zatwierdź go przyciskiem „Zapisz pseudonim” lub klawiszem Enter. Następnie zaznacz uczestników i efekty do pokazania. Postać bez zapisanego pseudonimu będzie widoczna pod swoją nazwą. Kliknij „Otwórz ekran graczy” i przenieś nowe okno na telewizor lub projektor.

- Okna komunikują się lokalnie w tym samym profilu przeglądarki. Gracze widzą rundę, kolejkę, aktywną turę, jawne efekty i opis zdrowia. Nowe postacie i efekty są ukryte.
- Edycja i wyczyszczenie pola nie zmieniają zapisanej nazwy. Aby usunąć pseudonim, wybierz „Pokaż prawdziwą nazwę”. Zmiany widoczności postaci i efektów są natychmiastowe. Odświeżenie okna graczy automatycznie przywraca połączenie. Po zmianie sesji lub przeładowaniu okna MG otwórz nową transmisję.
- To widok do wyświetlania na wspólnym ekranie. Osoba mająca kontrolę nad przeglądarką MG ma również dostęp do lokalnych zapisów.

## Fale, akcje i historia kampanii

W „Fale i akcje” włącz walkę wielofalową. Po pokonaniu ostatniego wroga wybierz „Dodaj kolejną falę” albo „Rozlicz walkę”. Pierwsza grupa nowych wrogów rozpoczyna nową rundę. Kolejne grupy dołączają do bieżącej kolejki. Możesz także kontynuować zakończoną walkę z podsumowania po pokonaniu wszystkich wrogów.

Przypomnienia o akcjach leża pojawiają się przy przejściu przez inicjatywę 20 po remisach. Dla wybranego przeciwnika możesz włączyć przypomnienia o akcjach legendarnych po turach innych postaci. Decyzję o użyciu akcji podejmuje MG.

„Historia kampanii” podsumowuje zakończone rozgrywki ze wszystkich sesji. Zmiany PW liczą się po uwzględnieniu osłon i limitów. Edycja PW również wpływa na licznik. Starsze zapisy mogą zawierać tylko część danych. Ponowne otwarcie wyniku nie powiela zdobyczy. „Rozegraj ponownie” tworzy osobną rozgrywkę.

## Instalacja i praca offline

Przed sesją otwórz wersję produkcyjną przez HTTPS lub na komputerze lokalnym. Poczekaj na „Gotowe offline”. W obsługiwanej przeglądarce wybierz „Zainstaluj” albo skorzystaj z instalacji w menu przeglądarki. Na telefonie możesz użyć opcji dodania do ekranu początkowego.

Aplikacja przechowuje interfejs, bestiariusz i tabele łupu w pamięci podręcznej. Bez sieci mogą być używane czcionki systemowe. Zapisy pozostają w profilu przeglądarki. Przed zmianą urządzenia lub czyszczeniem danych witryny wybierz „Kopia JSON”. Kopia zawiera też prywatne informacje MG. Przywracanie znajduje się w ustawieniach.

Nową wersję zastosuj poza walką po zamknięciu pozostałych okien trackera. Do testów lokalnych użyj `npm run build` i `npm run preview`, a następnie otwórz ścieżkę `/initiative-tracker/`. Serwer deweloperski nie instaluje pamięci podręcznej offline.

## Zasady efektów

Kliknij znacznik stanu przy postaci, aby przeczytać zasady. Przed dodaniem efektu możesz je też sprawdzić w polu „Stan”. Opisy są dostępne offline i służą jako pomoc dla MG. Modyfikatory rzutów i skutki stanów rozpatruje MG.

Polskie skróty zasad opracowano na podstawie [System Reference Document 5.1](https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf) autorstwa Wizards of the Coast LLC, dostępnego na [licencji CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tekst przetłumaczono, skrócono i uzupełniono o wskazówki do gry.

## Panel kampanii

Kliknij nazwę kampanii lub strzałkę przy sesji, aby przeglądać foldery. Kliknięcie nazwy sesji otwiera jej ostatni stan. Ołówek zmienia nazwę kampanii lub sesji. Wyszukiwarka obejmuje całą hierarchię i pomija polskie znaki.

Każda sesja ma własne bieżące przygotowanie. Przed zastąpieniem szkicu inną potyczką aplikacja prosi o potwierdzenie. Aby zachować kilka przygotowanych potyczek w tej samej sesji, użyj „Zapisz szablon”.
