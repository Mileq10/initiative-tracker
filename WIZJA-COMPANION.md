# Companion dla Mistrza Gry

Propozycja kierunku produktu do sprawdzenia z testerami. Dokument uzupełnia PLAN.md. Opisane etapy rozwoju są propozycją, a nie wykazem wdrożonych funkcji.

## Dwa sposoby korzystania z jednej aplikacji

**Tracker solo.** MG otwiera narzędzie i od razu przygotowuje potyczkę. Zachowuje dostęp do drużyny, folderów, bestiariusza, efektów, historii, łupu i lokalnego ekranu graczy. Bez obowiązkowego konta, tworzenia sceny czy wypełniania opisu świata.

**Companion.** MG wraca do ostatniej sesji. Widzi, gdzie skończyła drużyna, co może się wydarzyć i jakie sprawy pozostają otwarte. Może uruchomić ten sam tracker z przygotowanej sceny albo zaimprowizować walkę. Każdą samodzielną potyczkę można później przypisać do sceny.

Pierwszą grupą do testów są polskojęzyczni MG prowadzący D&D 5e na żywo lub hybrydowo. To hipoteza produktowa. Jeśli testerzy grają głównie zdalnie, trzeba ponownie ocenić priorytet udostępniania materiałów online.

## Przykład jednej sesji

MG przygotowuje scenę „Most na trakcie”. Zapisuje żądanie myta, imię dowódczyni, sekret o fałszywym rozkazie oraz gotową potyczkę. Drużyna może wynegocjować przejście. Wtedy MG zapisuje obietnicę przysługi i zachowuje niewykorzystaną potyczkę na później.

Jeżeli dochodzi do walki, MG uruchamia tracker ze sceny. W drugiej rundzie zapisuje jednym zdaniem, że dowódczyni uciekła. Po walce przegląda wynik, zatwierdza zdobyte przedmioty i wybiera informacje dla graczy. Kolejna sesja przypomina o ucieczce albo długu, zależnie od przebiegu gry. Sekret pozostaje prywatny.

## Co podpowiadają istniejące narzędzia

Porównanie publicznych opisów i dokumentacji. Kolejność nie odzwierciedla udziału w rynku. Ostatnia kolumna przedstawia własne rekomendacje.

| Punkt odniesienia | Zaobserwowane rozwiązanie | Decyzja dla naszego projektu |
| --- | --- | --- |
| [Shieldmaiden](https://shieldmaiden.app/) i [Improved Initiative](https://improvedinitiative.app/) | Specjalizacja w prowadzeniu walki. Shieldmaiden łączy przygotowanie potyczek, tworzenie potworów i listę inicjatywy dla graczy. | Zachować szybki start solo. Dodawać własne stworzenia i zdolności także poza pełną kampanią. |
| [Campaign Logger](https://www.campaign-logger.com/) | Wzmianki automatycznie łączą notatki z postaciami, miejscami i wątkami. | Zapisać zdanie podczas tury. Pozwolić powiązać je z kartą BN teraz lub po sesji. |
| [LegendKeeper](https://www.legendkeeper.com/rpgs/) | Wspólne wykorzystanie map, stron świata i tablic. | Otwierać lokacje i materiały bezpośrednio ze sceny. Później dodać mapę z odnośnikami. |
| [Kanka](https://kanka.io/features) i [uprawnienia](https://docs.kanka.io/en/latest/features/permissions.html) | Powiązane dane kampanii i kontrola dostępu. | Jedna karta postaci używana w wielu sesjach. Osobny, jawnie zatwierdzony zakres danych dla graczy. |
| [D&D Beyond Maps](https://www.dndbeyond.com/games) i [Owlbear Rodeo](https://docs.owlbear.rodeo/docs/scenes/) | Przygotowane spotkania na mapie oraz sceny z obrazami, znacznikami i rysunkami. | Zacząć od materiału dla graczy i odnośnika do zewnętrznego stołu. Potrzebę własnej siatki i żetonów sprawdzić w testach. |
| [Sly Flourish](https://slyflourish.com/scenes_catch_all_step.html) | Sceny pomagają przygotować możliwy przebieg gry. | Sceny można pominąć, zmienić ich kolejność lub przenieść między sesjami. |

## Układ podczas gry

- **Po lewej** pozostają kampanie i sesje. W sesji widać sceny oraz potyczki bez przypisanej sceny. Można schować panel.
- **Na środku** jest bieżąca scena albo dotychczasowe cztery zakładki potyczki. Powrót do sceny pozostawia turę i efekty bez zmian.
- **Pod ręką** są wyszukiwanie, szybki wpis, zasady i powrót do aktywnej walki. Na telefonie narzędzia otwierają się pojedynczo, bez stałej trzeciej kolumny.
- **Po sesji** MG zatwierdza podsumowanie, wybiera tekst dla graczy i odkłada niedokończone sprawy na kolejną sesję.

## Kolejność rozwoju i testy odbiorcze

### 0. Zachowanie samodzielnego trackera

Wydzielić wspólny widok walki i dostęp do zapisu. Utrzymać dotychczasowy sposób uruchamiania. Przygotować przykładowy starszy zapis z trwającą walką, efektami i zakończonym spotkaniem z łupem.

**Test.** Wczytać kopię starszego zapisu, wznowić walkę, przełączyć widok, odświeżyć i wyeksportować dane. Porównać aktywną turę, PW, efekty, wynik i łup. Powtórzyć bez połączenia po pierwszym uruchomieniu.

### 1. Pulpit sesji i szybka notatka

Pierwsza wersja obejmuje krótkie przypomnienie poprzedniej sesji, dowolną listę scen, prywatny wpis z poziomu walki oraz link do istniejącej potyczki. Scena ma tytuł, notatkę i opcjonalne powiązania. Do zapisu wystarczy tytuł. Każdą scenę można rozegrać bez walki.

**Test.** MG improwizuje rozmowę, pomija przygotowaną walkę, rozpoczyna inną i w drugiej rundzie zapisuje obietnicę. Po powrocie nadal działa właściwa tura. Po odświeżeniu wpis otwiera się w odpowiedniej sesji.

### 2. Pamięć kampanii i wyszukiwanie

Karty BN, miejsc i wątków. Dla BN wystarczą imię, motywacja, ostatnie spotkanie i jedno zdanie o relacji z drużyną. Dla wątku wystarczą status, następny krok i konsekwencja zaniechania. Wzmianki z autouzupełnianiem, wyszukiwanie bez polskich znaków i lista powiązanych scen. Możliwość zapisania zwykłego tekstu bez zakładania kart.

**Test.** Odnaleźć po imieniu obietnicę sprzed trzech sesji. Zmienić imię BN, sprawdzić odnośniki i rozróżnić dwie postacie o identycznej nazwie. Wyszukiwarka nie łączy danych różnych kampanii.

### 3. Zakończenie sesji i konsekwencje

Przygotować szkic z rozegranych scen, wybranych wpisów, wyników walk i łupu. Osobno pokazać proponowane zmiany PW, przyznane nagrody oraz nierozwiązane sprawy. MG potwierdza, co przenieść do kampanii. Wylosowany przedmiot może zostać na miejscu. Warto rozróżnić zdobycz drużyny, przedmiot konkretnej postaci oraz przedmiot sprzedany.

**Test.** Zakończyć sesję z dwiema walkami, poprawić jedną i zatwierdzić ponownie. Nie podwajać XP ani monet. Sprawdzić również sesję bez walki. Następna sesja pokazuje wybrane konsekwencje.

### 4. Podręczne narzędzia MG

Rozbudować opisy stanów o wyszukiwarkę zasad, akcje, osłonę, odpoczynek i testy. Pokazać wersję reguł. Dodać własne tabele imion, komplikacji, pogody i spotkań. Wynik generatora można zachować jako notatkę. Dodać zegar świata, czas podróży i terminy wątków, jeśli testerzy faktycznie zapisują je poza aplikacją.

**Test.** Odnaleźć regułę, wylosować imię i zapisać BN bez opuszczania walki. Przesunięcie tury nie przestawia samodzielnie kalendarza kampanii.

### 5. Materiały dla graczy i gra zdalna

Najpierw rozszerzyć lokalny ekran graczy o portret, ilustrację, list, mapę i zatwierdzony skrót sesji. Zapewnić podgląd przed pokazaniem i szybkie ukrycie. Dopiero po sprawdzeniu zapotrzebowania dodać zdalny pokój, wygasające zaproszenia i opcjonalną synchronizację między urządzeniami.

**Test.** Oznaczyć prywatny sekret unikatowym tekstem. Sprawdzić, że nie trafia do treści przesyłanej graczom, w tym odnośników, nazw plików i wyników wyszukiwania. Zweryfikować ponowne połączenie oraz cofnięcie dostępu.

## Decyzje techniczne przed rozbudową

1. Zachować jedną implementację walki. Wspólny komponent otrzymuje dane potyczki, operacje zapisu i opcjonalne polecenia powrotu do sceny oraz dodania notatki. Osobne repozytoria i serwisy nie są teraz potrzebne.
2. Uporządkować pojęcia. W obecnym kodzie GameSession oznacza spotkanie przy stole, a Session przechowuje stan potyczki. W nowym kodzie nazywać ten drugi typ EncounterState. Nie zmieniać bez potrzeby formatu zapisu.
3. Scena wskazuje potyczkę po identyfikatorze. Szablon może posłużyć wielokrotnie, każde rozegranie dostaje własny identyfikator. Usunięcie sceny odłącza potyczkę i zachowuje jej historię. Stare potyczki pozostają dostępne bez tworzenia fikcyjnych scen.
4. Zachować kopię drużyny na czas walki. Przenosić do kampanii tylko zatwierdzone zmiany. Przypisać rozliczenie do identyfikatora rozegranej walki, aby ponowne zatwierdzenie mogło skorygować wcześniejszy wynik.
5. Oddzielić zapis danych od interfejsu. Obecny localStorage i eksport JSON wystarczą do prototypu tekstowego. Przed przechowywaniem map i portretów przygotować zapis plików w IndexedDB, migrację na kopii danych oraz eksport z załącznikami. Publikacja strony i synchronizacja danych są osobnymi decyzjami.
6. Rozszerzyć istniejący mechanizm publicView. Widok graczy otrzymuje tylko wybrane pola. Prywatne wpisy MG domyślnie pozostają wyłącznie w widoku prowadzącego.

## Jak sprawdzić, czy warto rozwijać tę wersję

Zacząć od pięciu MG o różnych przyzwyczajeniach. Obserwować jedną próbę solo i jedną sesję z pulpitem. Zapisać czas dotarcia do informacji, liczbę wyjść do innych narzędzi, potrzebę pomocy i przypadki utraty kontekstu. Porównać ze zwykłym sposobem pracy każdego MG. To test jakościowy, bez wnioskowania o całym rynku.

- Pokaż, gdzie przed ostatnią sesją były notatki, przeciwnicy i materiały dla graczy.
- Kiedy ostatnio trzeba było przerwać narrację, żeby coś odnaleźć? Co to było?
- Co po zakończeniu walki przepisujesz ręcznie? Które informacje celowo pomijasz?
- Jakie informacje o poprzedniej sesji były Ci potrzebne na początku kolejnej?
- Gdyby na następną sesję można było zabrać tylko jedno z nowych narzędzi, które wybierasz? Dlaczego?

Proponowany próg dla pierwszego prototypu to cztery osoby na pięć, które bez podpowiedzi zapiszą notatkę podczas tury i odnajdą ją później. Każda utrata stanu walki lub ujawnienie sekretu blokuje wydanie. Jeśli samodzielna walka wymaga dodatkowego kroku, poprawić wejście do trackera przed dalszą rozbudową.

## Co odłożyć

Pełny wirtualny stół z dynamicznym oświetleniem, kreator wszystkich klas postaci, rozbudowany atlas genealogiczny, automatyczne nagrywanie sesji i asystent AI powinny poczekać na potwierdzone potrzeby. Pierwszą wersję companion można ocenić po etapie 1.

## Rozwinięcie wizji po rozmowie o sandboxie

**Ustalenie kierunku.** Docelowo MG ma prowadzić całą sesję z jednej aplikacji. Tracker pozostaje dostępny samodzielnie. Szczególne znaczenie mają podróż, życie osad, wydarzenia i zadania wynikające z warunków świata oraz widowiskowy ekran dla graczy. Wynik losowania ma nadawać się do poprowadzenia od razu. Zachowujemy wszystkie dotychczasowe pomysły. Priorytety wdrożenia wymagają sprawdzenia z MG.

[SANDBOX.md](SANDBOX.md) zawiera projekt generatora, trzy powiązane sceny do rozegrania, zasady pamięci świata, tryby ekranu graczy i plan pilotażu. Proponujemy sprawdzić mały wycinek sandboxu już po prototypie pulpitu, przed rozbudową wszystkich generatorów z etapu 4.

### Katalog pomysłów do zachowania

- **Pulpit.** Kontynuuj sesję, szybka walka, krótkie przypomnienie, aktywne wątki, przygotowane spotkania oraz szybki dostęp do wpisu, BN, rzutu, zasad i łupu. Personalizacja widocznych modułów.
- **Sceny.** Rozmowa, eksploracja, zagadka, pułapka lub walka. Opis do przeczytania, notatka prywatna, sekrety, wskazówki, osoby, testy i ST, nagrody, skutki. Możliwość pomijania i przenoszenia między sesjami.
- **Postacie i świat.** Wygląd, profesja, sposób mówienia, motywacja, nastawienie, sekret, frakcja, lokacja, portret, relacja, długi, status i historia spotkań. Akcje dodania do walki, wygenerowania podobnej postaci i pokazania portretu. Miejsca, mapy, organizacje i powiązania.
- **Pamięć.** Wzmianki @postać i #miejsce, tworzenie kart z notatki, propozycja zadania z obietnicy. Wątki z priorytetem, zleceniodawcą, etapami, terminem, nagrodą, skutkiem zaniechania i rozdzieleniem wiedzy graczy od sekretów. Kalendarz, terminy i przypomnienia.
- **Generatory.** BN, imiona według kultury, karczmy z menu i gośćmi, sklepy z dostępnością i cenami, regionalne spotkania, pogoda, prawdziwe i fałszywe plotki, pułapki, skarby, komplikacje i zadania. Własne tabele MG. Każdy zachowany wynik staje się częścią kampanii.
- **Kompendium.** Globalne wyszukiwanie Ctrl/Cmd + K. Zasady stanów, akcji, osłony, widoczności, oświetlenia, podróży, odpoczynku, upadków i testów. Zaklęcia, przedmioty, własne reguły i rozróżnienie edycji 2014/2024.
- **Drużyna i gospodarka.** Karty bohaterów, skarbiec, osobisty ekwipunek, magiczne przedmioty, historia zdobyczy i sprzedaży, rozliczenia długów, podział monet i historia XP.
- **Zamknięcie sesji.** Liczby walk i pokonanych przeciwników, XP, pieniądze, nowo poznane postacie, zamknięte i otwarte sprawy, wybór scen na później. Osobny edytowalny skrót dla graczy.
- **Prezentacja.** Ekran graczy do walki, podróży, lokacji, portretów, listów, map, kart przedmiotów i jawnych zadań. Możliwa późniejsza wersja sieciowa. Pełny VTT, zaawansowany kreator postaci, kolejne systemy i opcjonalne AI pozostają pomysłami na przyszłość.
