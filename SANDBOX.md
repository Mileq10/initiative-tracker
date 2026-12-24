# Żywy świat przy stole

Koncepcja i materiał do testu dla [DM Companion](WIZJA-COMPANION.md). Priorytet użytkownika to gotowe do poprowadzenia wydarzenia dopasowane do miejsca, podróży i decyzji drużyny. Poniższe mechaniki, nazwy, liczby i sceny są propozycjami. Nie są jeszcze funkcjami trackera.

## Status i najbliższa decyzja

**Sandbox pozostaje na etapie koncepcji.** Teraz priorytetem są testy z MG i dopracowanie samodzielnego trackera. Czekamy na wyniki. Przed rozpoczęciem rozbudowy trzeba sprawdzić, jak w jednym miejscu korzystać z dokumentów kampanii, sandboxu i walki. Poniższe rozwiązania są hipotezami do testu. Nie zmieniają bieżącego zakresu PLAN.md ani nie uruchamiają kolejnego etapu.

- [Integracja przy stole](#integracja-przy-stole)
- [Przykładowy region i trzy sceny](#próbny-region-do-rozegrania)
- [Nieprzewidziane decyzje, frakcje i pamięć świata](#jak-prowadzić-świat-gdy-gracze-zaskoczą-mg)
- [Ekran graczy](#ekran-graczy-jako-część-prowadzenia)
- [Badanie i kolejność prac](#badanie-i-kolejność-prac)

## Integracja przy stole

### Jeden punkt powrotu do sesji

Propozycja do sprawdzenia na makiecie po testach trackera. W trybie solo MG od razu trafia do obecnego trackera. W pełnej aplikacji wraca do otwartej sesji. Dokument, scena i potyczka mogą istnieć samodzielnie. MG może rozpocząć przypadkową walkę bez zakładania kart świata, a dokument powiązać z nią później.

| Gdzie jest MG | Co może zrobić od razu | Co pozostaje po powrocie |
| --- | --- | --- |
| Dokument kampanii lub notatka sesji | Zaznaczyć fragment, przypiąć go do sceny, otworzyć powiązaną osobę albo walkę | Ten sam nagłówek, pozycja przewijania i niezakończony wpis |
| Scena lub lokacja | Podejrzeć lokalne sprawy, wylosować wydarzenie, wybrać istniejącą potyczkę albo zacząć nową | To samo miejsce, czas świata i zaakceptowane ustalenia |
| Walka | Podejrzeć przypięty dokument, zapisać decyzję, sprawdzić zasadę, wrócić do sceny | Runda, aktywna postać, PW, efekty, kolejność i historia cofania |
| Przegląd po sesji | Rozstrzygnąć odłożone wpisy, zatwierdzić konsekwencje i przygotować jawny skrót | Odnośniki do źródeł i lista spraw, które nadal czekają |

**Układ do przetestowania.** Lewy panel zachowuje kampanie i sesje. W sesji dostępne są przypięte materiały, sceny i potyczki. Środek ekranu zajmuje bieżące zadanie. Podręczny panel otwiera dokument, wyszukiwarkę lub propozycję wydarzenia obok niego. Na telefonie ten sam panel można zamknąć jednym działaniem. Podczas aktywnej walki zawsze widać „Wróć do walki — R2, Mira”. Cztery obecne zakładki nadal dotyczą wyłącznie potyczki. Zwijanie folderu, czytanie dokumentu i podgląd propozycji nie przesuwają tury ani czasu świata.

**Jedno źródło każdej informacji.** Dokument może zawierać zasady domowe, gotową przygodę, plan lokacji albo zwykłe notatki. Scena przypina odnośnik do dokumentu i konkretnego fragmentu. Karta BN, dziennik i wynik walki odwołują się do tego samego zdarzenia. Wpis „Olek zginął” w planie przygody może być tylko przewidywaniem. Zmiana tekstu nie ustala faktu w świecie. Trzeba jawnie zatwierdzić wynik. Jeśli materiał zniknie, zachowaj powiązania i pokaż brak źródła. Nie uzależniaj wznowienia walki od dostępności pliku.

**Prywatność.** Z dokumentu MG pokazuje wybrany fragment po obejrzeniu podglądu. Gracze nie dostają całego pliku, sąsiednich notatek ani odnośników do sekretów. Czytanie przez MG innych materiałów nie przełącza publicznego kadru.

### Przejście przez jedną sesję

1. MG otwiera dokument „Brzezina”, przypina opis promu i przygotowaną potyczkę. Jeśli gracze ominą bród, pomija scenę bez tworzenia fikcyjnej historii.
2. Przy brodzie gracze negocjują albo walczą. MG uruchamia tracker ze sceny i w drugiej rundzie otwiera notatkę o przewoźniku.
3. Gracze kradną łódź. MG wpisuje „Zabrali łódź, Mira widziała sprawców” i wraca do tej samej tury. Wpis pamięta sesję, scenę i rundę. Nie trzeba zakładać frakcji ani wybierać parametrów.
4. Jeżeli skutki są potrzebne od razu, MG zaznacza „Przeprawa nie działa”. Reszta trafia do spraw na później. Koniec walki dołącza odnośnik do wyniku. Nie oznacza automatycznie końca sceny ani sesji.
5. Przy zamykaniu sesji MG wybiera fakty, wiedzę Miry i ewentualny zegar. Przy ponownym otwarciu widzi skutki, ich źródło oraz osobno prywatną notatkę. Przyjęty łup trafia do rozliczenia tylko raz.

### Co ustalić z testerami przed implementacją

- Poprosić o pokazanie rzeczywistych materiałów użytych przy ostatniej walce. Ustalić, czy pierwsza wersja powinna obsługiwać własne notatki, odnośniki, PDF, czy kilka z tych formatów. Osobno sprawdzić potrzeby offline.
- Porównać dwie makiety na tym samym zadaniu. W pierwszej dokument jest w centrum, a walka otwiera się z jego fragmentu. W drugiej w centrum jest tracker, a dokument wysuwa się obok kolejki. Zmieniać kolejność prób między MG.
- Poprosić o odnalezienie sekretu, zanotowanie niespodziewanej decyzji, powrót do właściwej tury i odnalezienie wpisu po sesji. Obserwować czas, liczbę przełączeń, pomyłki, utratę miejsca i potrzebę pomocy. Sprawdzić również uruchomienie walki solo.
- Zapisać, co MG chce rozstrzygać od razu, a co dopiero po grze. Jeśli wystarczą wyszukiwarka i przypięta notatka, zacząć od nich. Nie budować edytora dokumentów ani symulacji całego świata w ciemno.

**Warunek przejścia dalej.** Po analizie testów trackera wybrać najczęstszy problem, przygotować makietę i sprawdzić ją z MG. Samodzielna walka nie zyskuje żadnego obowiązkowego kroku. Utrata tury, szkicu, miejsca w dokumencie lub ujawnienie sekretu wymaga poprawki przed wdrożeniem.

## Pierwsze 15 sekund po losowaniu

MG widzi krótkie otwarcie, stawkę i to, co wydarzy się bez interwencji. Po rozwinięciu ma pod ręką motywacje, dowody, możliwe działania, statystyki, czas i konsekwencje. Może poprowadzić rozmowę bez szukania imion lub dopisywania zakończenia.

**Przykładowy widok MG**

> **Dzwon spod wody**  
> Bród pod Brzeziną, po ulewie. Około 10 minut przy stole. Ratunek lub negocjacje.  
> **Przeczytaj** „Z mgły dochodzą trzy uderzenia dzwonu. Przy brzegu stoi przewrócony wóz. Dziewczyna z nożem przy linie krzyczy, żebyście jej nie przecinali”.  
> **Co się dzieje** Pod wozem jest przewoźnik. Lina trzyma wóz nad jego nogami, ale ciągnie ostatnią łódź ku nurtowi.  
> **Za chwilę** Pęknie zaczep. Jeśli nikt nie zareaguje, miejscowi wyciągną człowieka, a łódź i ładunek odpłyną.
>
> Pokaż bród graczom / Rozwiń scenę / Pomiń / Zmień propozycję

Podgląd niczego nie zapisuje w świecie. „Pomiń” odrzuca propozycję. Dopiero rozegrane zdarzenie, także świadome odejście bohaterów, może wywołać następstwa. MG wybiera fakty do zapisania. Opisy, testy i kwoty poniżej są autorskimi przykładami dla D&D 5e.

## Jak powstaje propozycja

1. **Odczytaj kontekst.** Z kampanii pobierz bieżące miejsce, sąsiednie lokacje, trasę, czas świata, pogodę, kontrolujące teren frakcje, zasoby, wydarzenia, los BN i nierozwiązane sprawy. Bez założonego świata wystarczą typ miejsca i sytuacja, np. „trakt przez mokradła po ulewie”. Pozostałe wartości podpowiedz i daj zmienić.
2. **Zapytaj tylko o intencję MG.** Dostępny czas przy stole, nastrój i rodzaj sceny są opcjonalne. Zapamiętaj wybór „bez walki”. Daj przycisk spokojnego odcinka. Oddziel czas graczy od godzin upływających w świecie.
3. **Wyklucz sprzeczności.** Bez wody nie losuj promu. Bez otwartego portu nie proponuj legalnego rozładunku. Nie przywracaj zmarłego BN. Nie wstawiaj organizacji nieobecnej w regionie ani informacji objętych wykluczeniem MG. Nie rozstrzygaj w ciemno brakujących faktów. Jeśli brak trafień, pokaż powód i zaproponuj neutralną scenę lub poluzowanie jednego miękkiego filtra.
4. **Dopasuj role.** Najpierw wykorzystaj znane osoby, miejsca i przedmioty, jeżeli pasują motywacją i położeniem. Inaczej utwórz roboczą postać z imieniem, głosem, celem i granicą ustępstw. Pozwól zablokować wybrane elementy i zmienić resztę. Po zmianie sprawdź zależności całej sceny.
5. **Waż pasujące sceny.** Na próbę zacznij od wagi 1. Pomnóż przez 3 za bezpośrednią konsekwencję decyzji, przez 2 za lokalny konflikt i przez 0,25 za ostatnio grany motyw. Nie losuj ponownie tej samej sceny w bieżącej podróży. Konkretne liczby dostroić po testach. MG może podejrzeć wyjaśnienie dopasowania.
6. **Przygotuj kompletną kartę.** Wybierz jeden spójny scenariusz i jego wariant. Opcjonalna walka dostaje przeciwników z bestiariusza, teren, cel, warunek odwrotu i podgląd zagrożenia. Poziom drużyny wpływa na propozycję ryzyka i nagrody. Nie zmieniaj siły całego świata wraz z awansem bohaterów. Sygnalizuj zagrożenie i drogę wycofania.
7. **Zapamiętaj rezultat.** Zachowaj identyfikator i wersję sceny, wybrane warianty, przypisane osoby, lokalne poprawki i zatwierdzone fakty. Wznowienie nie wykonuje nowego losowania. Ponowne zatwierdzenie nie powiela łupu ani konsekwencji. Korekta wcześniejszego wyniku pokazuje zależne sceny do sprawdzenia.

### Z czego zbudować bazę

Autorskie karty sytuacji z wariantami, pisane i testowane przez MG. Każda ma wymagania, wykluczenia, czas, motyw, rolę w regionie, opis jawny i prywatny, zasoby stron, przynajmniej dwie drogi działania, konsekwencje odmowy i powiązania. Podstawowe informacje są dostępne bez udanego rzutu. Test rozstrzyga cenę, czas albo ryzyko. Rozwiązanie wymyślone przez graczy można zawsze wpisać ręcznie.

Zadanie powstaje, gdy ktoś czegoś chce i ma powód, by zwrócić się do drużyny. Przed przyjęciem istnieje jako okazja. Plotka ma autora, zakres wiedzy i sposób weryfikacji. Jedna sytuacja może być widoczna jako ślad, spotkanie, prośba albo skutek. Nie losuj ich jako niezależnych kopii.

### Rytm podróży

Na początku odcinka pokaż cel, czas, koszt i znane ryzyko dwóch tras. Na przykład trakt przez bród zajmuje 4 godziny, objazd przez wzgórza 7 godzin i omija rzekę. Przy wyborze objazdu uszanuj decyzję. Można spotkać mokrego posłańca, ale łódź nie przenosi się w góry. Jeśli nikt nie zna losu promu, pokaż tylko wiadomość o opóźnieniu.

Dobieraj między ciszą, detalem krajobrazu, śladem, okazją, spotkaniem społecznym, odkryciem, zagrożeniem i walką. MG wybiera, czy przejść od razu do celu, zagrać krótki moment, czy poświęcić podróży całą sesję. Przerwij przewijanie czasu, gdy zbliża się ważny znany termin. Każda zmiana kalendarza wymaga decyzji MG.

## Próbny region do rozegrania

Brzezina dostarcza mąkę do miasteczka Kamienny Most. Z jego przystani barki płyną do metropolii Nadbrzeże. Piekarze mają zapasy na jedną noc. Dostawa to sześć worków oznaczonych niebieską nicią, po 5 sztuk złota każdy. Wydarzenia są opcjonalne. Czas biegnie także wtedy, gdy bohaterowie zajmują się czymś innym.

### 1. Dzwon spod wody — trakt i wieś

Użyj otwarcia z początku dokumentu. **Mira**, córka przewoźnika, liczy na głos kolejne trzaski drewna. Odda wszystko, by ratować ojca. **Olek**, przewoźnik, uderza klamrą w dzwon pod wozem. Wie, że zapasowa lina jest pod ławką łodzi. Na pytanie odpowiada jednym słowem „Ławka!”. Na brzegu stoją dwaj parobcy z drągami, gotowi wykonać polecenie.

- **Ratować oba cele.** Przymocowanie zapasowej liny do olchy i podparcie osi drągami wystarczy, jeśli gracze rozdzielą zadania. Przy próbie samodzielnego podniesienia wozu zaproponuj Atletykę ST 14. Porażka kosztuje czas i dwa worki, a parobcy pomagają uwolnić Olka.
- **Ratować człowieka natychmiast.** Parobcy podpierają wóz, Mira odcina linę. Łódź i sześć worków odpływają. Przecięcie przed podparciem oznacza dodatkowo złamanie nogi Olka. Przy samym odejściu miejscowi zdążą podeprzeć oś.
- **Inny plan.** Odpowiednie zaklęcie lub narzędzia mogą rozwiązać problem bez rzutu. Ocalona łódź wznawia kurs wieczorem, utracona oznacza dwudniową przerwę. Mira oferuje darmową przeprawę po wznowieniu kursów. Jeżeli odpłynął ładunek, podpowiada o zakolu pod starą cegielnią.

Zapisz los Olka, dostępność promu i ewentualną przysługę. Każdy z sześciu worków może być dostarczony, porwany przez nurt albo zniszczony. Worki owinięte w woskowane płótno wytrzymują krótki pobyt w wodzie. Tylko porwane, niezniszczone worki mogą trafić do zakola. W Brzezinie tej nocy rodziny udostępniają stodoły podróżnym, jeśli nie działa przeprawa. Przy ocaleniu wszystkich worków przejdź do spokojnego wariantu sceny 2.

### 2. Chleb na kredyt — miasteczko

**Warunek.** Minął termin dostawy i brakuje choć jednego worka. Rankiem po ulewie na rynku piekarka **Ada** zdejmuje z tablicy cenę bochenka. „Pieniądze mam. Mąki mi trzeba. Zanim zadzwonią na południe”. Jeśli nurt porwał worki, za każdy odzyskany suchy worek oferuje 2 sztuki złota. Po południu kupuje zastępstwo na kredyt.

**Jeśli nurt porwał worki, są dwa niezależne tropy.** Dziecko ma niebieską nić zaczepioną o haczyk i chętnie wskaże zakole. Na błocie przy cegielni ciągną się ślady worków do suszarni. W środku **Jaro** suszy płótno wszystkich worków porwanych przez nurt. Mąka w środku jest sucha. Mówi „Za darmo nikt mi drewna nie da”. Chce zwrotu kosztów po 1 sztuce złota za worek. Przyjmie też pomoc w przeniesieniu opału, co zabiera godzinę.

- Zapłata lub pomoc kończy spór. Zgarnięcie worków siłą skutkuje skargą Jara w porcie. Przy groźbach może dojść do bójki. Jaro i drugi pracownik używają statystyk pospólstwa, wycofują się po pierwszej ranie. Nie bronią mąki do śmierci.
- Jeśli drużyna przedstawi wiarygodną obietnicę zapłaty od Ady, Jaro odda worki za pokwitowaniem. Przy wątpliwościach Perswazja ST 12 pozwala odejść od razu. Przy porażce Jaro idzie z nimi, co kosztuje pół godziny.
- Za brakujące w południe worki Ada zaciąga dług po 6 sztuk złota w gildii. Zachowaj dokładną kwotę. Po terminie przejdź do kwestii długu, bez ponownego zlecania odzyskania tej samej mąki.

**Jeśli część mąki przepadła bezpowrotnie**, pomiń tropy dla tych worków. Młynarka Ida ma dwa zapasowe worki. Za każdy chce od Ady zwrotu takiej samej ilości po następnych żniwach. Bohaterowie mogą poręczyć umowę lub odmówić. Zapisz tylko przyjęte zobowiązania. Dług w gildii obejmuje wyłącznie niedobór po wszystkich dostawach. Jeśli nic nie porwał nurt, a brakowało mąki, graj wyłącznie ten wariant.

**Jeśli dotarła cała dostawa**, na rynku trwa próbny wypiek. Ada daje drużynie ciepły chleb i proponuje bezpłatny transport do Nadbrzeża barką o świcie. W mieście można usłyszeć o zakupach gildii, ale Ada nie ma długu.

### 3. Jedna pieczęć, dwie ceny — metropolia

**Warunek.** Istnieje dług Ady. W dzielnicy portowej urzędniczka **Sela** obraca mosiężny stempel. „Płacicie monetą czy wyłącznością na sprzedaż chleba?”. W biurze cechu kupieckiego zwykły kredyt jest dostępny bez wyłączności. Portowy pośrednik zataja tę możliwość, bo dostaje prowizję. Na ścianie wisi taryfa. Kopię ma również nocny pisarz po drugiej stronie kanału.

**Wybór.** Zapłata dokładnej kwoty zamyka dług. Pokazanie taryfy w obecności świadka pozwala rozłożyć spłatę na cztery tygodnie bez wyłączności. Można też oddać sprawę Adzie. Bez interwencji za dwa dni przyjmie umowę na miesiąc, a karczmarze z Brzeziny zaczną kupować pieczywo gdzie indziej. Sela może stać się kontaktem, jeśli drużyna nie obwini jej publicznie. Nagrodą za wynegocjowanie rat jest dostęp do nocnej barki cechu.

**Alternatywne wejście.** Jeśli istnieje wyłącznie skarga Jara, Sela wstrzymuje wydanie przepustki portowej do czasu zwrotu kosztu opału albo ugody. Bez długu i skargi nie uruchamiaj konfliktu. Port może być miejscem odpoczynku i poznania następnej trasy.

## Jak osady różnią się w praktyce

| Cecha | Wieś | Miasto | Metropolia |
| --- | --- | --- | --- |
| Co zna generator | Rodziny, warsztat, główne źródło utrzymania | Rynki, straż, cechy, dostawy | Dzielnice, szlaki, grupy interesów |
| Kto pamięta pomoc | Konkretna rodzina | Grupa zawodowa | Kontakt lub frakcja w danej dzielnicy |
| Czego można się dowiedzieć | Świadek widział zdarzenie | Na targu krążą sprzeczne relacje | Różne środowiska mają różne fragmenty wiedzy |
| Skutek przerwanej przeprawy | Brak zarobku i noclegi dla podróżnych | Niedobór określonej dostawy | Okazja dla pośrednika w jednym porcie |

Generuj tylko potrzebne szczegóły. Gdy drużyna wraca, pokaż trzy rzeczy — co pamięta, co się zmieniło i kto na nią czeka. Prowadź prosty rejestr zmian zamiast symulować codzienną pracę każdego mieszkańca.

## Jak prowadzić świat, gdy gracze zaskoczą MG

Generator przygotowuje sytuację. Gracze mogą zrobić coś spoza listy propozycji. MG zapisuje, co faktycznie zaszło, a system dobiera dalsze możliwości na podstawie zmienionych warunków. Zwykłe zdanie wystarcza do zachowania wydarzenia w kronice. Dopiero oznaczone przez MG fakty wpływają na automatyczny dobór scen. Nierozstrzygnięte szczegóły mogą poczekać do końca sesji.

### Karta osady i parametry

Przykładowy stan Brzeziny przed incydentem przy przeprawie. Skale opisują lokalną sytuację i mają ułatwiać decyzje MG. Wartość nieznana pozostaje pusta. Zmiana jednego parametru nie uruchamia automatycznej kaskady zmian pozostałych.

| Parametr | Wartość | Co oznacza w grze |
| --- | --- | --- |
| Bezpieczeństwo | 3/5 | Na głównym trakcie jest zwykle spokojnie |
| Dobrobyt | 2/5 | Niewiele gotówki na nagrody i naprawy |
| Żywność | 4/5 | Mieszkańcy mają zapasy i nadwyżkę na sprzedaż |
| Porządek publiczny | 3/5 | Starszyzna potrafi rozstrzygać zwykłe spory |
| Nastroje społeczne | 3/5 | Brak powszechnego niepokoju |
| Zagrożenie potworami | 2/5 | Sporadyczne ślady przy lesie |
| Przestępczość | 1/5 | Kradzieże zdarzają się rzadko |
| Reputacja drużyny | +2 | Mieszkańcy są przyjaźni, poszczególne osoby mogą mieć inne zdanie |

Cechy trwałe obejmują rybołówstwo, rzekę, las, handel drewnem, brak murów i małą świątynię. Sprawy bieżące to uszkodzony most, zaginiony myśliwy i zbliżające się święto. Dostępność konkretnej przeprawy zapisujemy osobno. Sam spadek bezpieczeństwa nie dowodzi, że przeprawa jest zamknięta.

### Próba skrajna przy promie

To alternatywny przebieg sceny „Dzwon spod wody”. Bohaterowie zabijają Olka, kradną łódź, palą wóz i podszywają się pod poborców. Mira widziała sprawców. MG wpisuje jedno zdanie i wybiera spośród proponowanych skutków.

| Co MG może zatwierdzić od razu | Co pozostaje do rozstrzygnięcia |
| --- | --- |
| Olek zginął, Mira rozpoznaje sprawców i jest im wroga | Czy i komu Mira złoży zeznania |
| Wóz spłonął, łódź jest w rękach drużyny, przeprawa nie działa | Kiedy mieszkańcy zdobędą drugą łódź |
| Doszło do kradzieży i zakłócenia handlu | Ile worków dotarło na rynek i czy powstanie niedobór |
| Drużyna podaje się za poborców | Kto uwierzył i czy straż powiąże oszustwo z zabójstwem |

MG może oznaczyć przestępstwo, kradzież, świadka, zakłócenie handlu i zniszczenie mienia. Obok każdej sugerowanej zmiany widać starą wartość, nową wartość i uzasadnienie. Reputacja całej drużyny we wsi nie spada tylko dlatego, że system zna prawdę. Cel obsługi to kilkanaście sekund z możliwością odłożenia reszty.

### Zegary wydarzeń

Zegar pokazuje, jak blisko jest konkretna zmiana. Każdy ma nazwę, podmiot, liczbę pól, warunek postępu, skutek końcowy i powiązane fakty. MG może stworzyć własny zegar, także dla głównego wątku, cofnąć postęp, zatrzymać go, zamknąć lub usunąć. Wypełnienie ostatniego pola przedstawia konsekwencję do zatwierdzenia.

| Przykład | Kolejne progi | Warunek zatrzymania lub zmiany |
| --- | --- | --- |
| Śledztwo w sprawie śmierci Olka, 6 pól | 1. Znaleziono ciało. 2. Przesłuchano świadków. 3. Ustalono rysopis. 4. Powiadomiono strażnice. 5. Ogłoszono nagrodę. 6. Rozpoczęto obławę. | Brak wiarygodnego świadka blokuje rysopis bez innego dowodu. Przekupienie strażnika może opóźnić sprawę. |
| Kryzys zaopatrzenia, 4 pola | 1. Opóźniona dostawa. 2. Wzrost cen. 3. Niedobory. 4. Kryzys gospodarczy. | Zapasy, zastępczy transport albo pomoc bohaterów mogą zatrzymać lub odwrócić proces. |
| Zemsta Miry, 6 pól | Przykładowe drogi obejmują zgłoszenie sprawy straży, rozpoznanie trasy drużyny i wynajęcie ludzi. MG wybiera kolejne kroki zgodne z zasobami Miry. | Pojednanie, wskrzeszenie Olka lub zmiana celu Miry wymagają ponownej oceny motywacji. |

Postęp może wynikać z czasu, działania frakcji, decyzji graczy, wyniku zadania, uzgodnionego rzutu lub decyzji MG. Nie naliczaj dwa razy tego samego zdarzenia. Wskrzeszenie Olka jest nowym faktem. Jego śmierć pozostaje w historii, a ewentualne zarzuty kradzieży nadal wymagają rozstrzygnięcia.

### Frakcje z własnymi celami

Gildia Czarnego Kruka działa w Kamiennym Moście i okolicy. Ma wpływy 4/5, bogactwo 3/5, siłę militarną 2/5 i neutralny stosunek do drużyny. Chce kontrolować handel rzeczny. Jej przykładowe zegary to przekupienie kapitana straży 3/6, eliminacja konkurencji 2/4 i przejęcie magazynów 1/8.

Gdy gildia dowie się o braku przewoźnika, może sprowadzić łódź i zaoferować droższą przeprawę. Propozycja pokazuje źródło wiadomości, czas dotarcia, dostępne środki i związek z celem gildii. Jeśli MG zaakceptuje skuteczne przejęcie, możliwe skutki to wzrost wpływów o 1, spadek dobrobytu wsi o 1 oraz postęp celu handlowego. Każdy skutek można zmienić lub odrzucić. Bez ludzi albo łodzi gildia może dopiero szukać wykonawcy. Jeśli przeprawę już naprawiono, sprawdź ponownie przesłanki.

### Fakty, wiedza i plotki

- **Fakt prywatny MG.** Drużyna zabiła Olka.
- **Wiedza osoby.** Mira widziała sprawców. Straż może wiedzieć o śmierci bez znajomości ich tożsamości.
- **Plotka.** W karczmie mówią, że winni są bandyci. Powtórzenie plotki nie potwierdza jej treści.

Przykładowy obieg informacji przy działającym szlaku i współpracy Miry z władzami. Dzień 1 — Mira rozpoznaje sprawców. Dzień 2 — wieś wie o morderstwie. Dzień 3 — straż otrzymuje rysopis. Dzień 5 — posłaniec dociera do miasta. Dzień 8 — kupcy rozpowszechniają zniekształconą wersję. To wariant warunkowy. Zamknięty trakt, milczenie świadka lub działania drużyny zmieniają przebieg.

Wiadomość ma źródło, odbiorcę, treść, drogę przekazania i czas. MG może zmienić każdą z tych informacji. Wiedza BN, wiedza bohaterów oraz materiały pokazane na ekranie graczy są niezależne.

### Jedna sytuacja, różne realia

Przykładowa karta „Nielegalny pobór opłat” wymaga ruchliwego szlaku, grupy zdolnej wymuszać opłaty i niedostatecznej kontroli władz. Wojna, słaba straż, uszkodzenia infrastruktury, kryzys i bandytyzm zwiększają jej wagę. Zamknięty szlak lub likwidacja jedynej pasującej grupy wyklucza wynik. Niedawne rozegranie tej karty blokuje powtórkę w tej samej podróży.

| Miejsce | Wariant |
| --- | --- |
| Przełęcz | Dezerterzy pobierają opłatę za przejście |
| Metropolia | Skorumpowana straż wymusza fikcyjny podatek |
| Wieś | Osiłkowie kontrolują most |
| Pustynia | Najemnicy blokują dostęp do studni |
| Port | Gildia wymusza dodatkową opłatę za rozładunek |

Każdy wynik wymaga przywódcy, liczby uczestników, motywacji, stawki, pierwszej wypowiedzi, warunków negocjacji, opcjonalnej potyczki i konsekwencji. Sprawdzać powtarzalność samego konfliktu nawet przy innych nazwach i dekoracjach. Rozbudowę do stu kart uzależnić od wyników prób.

### Trzy poziomy obsługi i przesuwanie czasu

1. **Prosty.** Szybki wpis i opcjonalne wybory, np. pomoc mieszkańcom, szkoda, przestępstwo, ratunek, zniszczenie zasobów, sukces lub zignorowanie problemu. MG może wrócić do gry od razu.
2. **Standardowy.** Edycja parametrów osady, relacji, konsekwencji i zegarów.
3. **Zaawansowany.** Polityka frakcji, gospodarka, kalendarz, obieg informacji, własne tabele i reguły. Widoki korzystają z tych samych danych. Zmniejszenie szczegółowości niczego nie kasuje.

Przy poleceniu „Przesuń czas świata o 7 dni” MG widzi proponowaną kolejność wydarzeń. Przykładowy przegląd obejmuje postęp śledztwa do 4/6, wzrost cen, odbudowę młyna, wzrost wpływów gildii i przybycie karawany. Każda pozycja ma uzasadnienie, skutki i możliwość zmiany. Ważna decyzja po drodze zatrzymuje czas na danym dniu. Po rozstrzygnięciu przelicz pozostały okres. Pokaż nowe okazje do przygód, zaległe sprawy i decyzje wymagające MG. Bez akceptacji nie zmieniaj świata.

### Historia i granice automatyzacji

Przepływ danych prowadzi od stanu lokacji, osób i frakcji przez fakty, warunki i propozycję do decyzji MG oraz zapisu skutków. Dla każdej zmiany zachowaj datę w grze, źródło, przyczynę, wartość przed i po oraz odnośnik do sceny. Przy pytaniu „Dlaczego wzrosła przestępczość?” można wtedy pokazać śmierć kapitana w sesji 4, wycofanie garnizonu w sesji 5 i przejęcie przeprawy w sesji 7, o ile te zdarzenia rzeczywiście wpłynęły na parametr.

Przewidzieć blokadę ustalonych faktów przed generatorem, wykrywanie sprzeczności, ręczną korektę, cofanie zmiany i punkt przywracania przed sesją. Przed cofnięciem pokazać zależne wpisy oraz skutki dla późniejszych sesji. MG może świadomie zmienić regułę. Odróżnić korektę błędnego zapisu od nowego wydarzenia w świecie.

Opcjonalne AI mogłoby w przyszłości odczytać notatkę o zabójstwie burmistrza, upozorowaniu ataku goblinów i przekupieniu świadka. Zaproponowałoby trzy osobne fakty oraz możliwą plotkę. Reguły sprawdzają konflikty, a MG decyduje, co obowiązuje. Podstawowa ścieżka pozostaje dostępna ręcznie i offline.

Najprostsze do sprawdzenia są karty, tagi, parametry, reputacja i zegary. Więcej pracy wymagają pamięć skutków, obieg wiadomości i działania frakcji. Automatyczne wykrywanie sprzeczności obejmie tylko opisane reguły. Interpretacja dowolnych działań graczy i ocena jakości fabuły pozostają po stronie MG.

## Ekran graczy jako część prowadzenia

MG wybiera tryb, ogląda podgląd i jednym działaniem pokazuje materiał. Funkcja „Zasłoń ekran” działa w każdym trybie. Gracze mogą pozostać przy stole bez telefonów. Dotychczasowy prosty ekran inicjatywy pozostaje dostępny.

| Tryb | Widok graczy | Kontrola MG |
| --- | --- | --- |
| Droga | Ilustracja, nazwa szlaku, pogoda, pora i ujawnione punkty trasy | Przesuń znacznik, odkryj punkt, zatrzymaj na scenie |
| Miejsce i rozmowa | Panorama, portret, jawne imię lub przydomek, krótka wypowiedź | Odsłoń portret, pokaż list albo wróć do panoramy |
| Walka | Duży portret aktualnej postaci, kolejna jawna tura, runda, czytelne stany i opis zdrowia | Prosty widok lub tryb widowiskowy, ujawnienie przeciwnika, zmiana fazy |
| Kulminacja | Plansza wejścia bossa, widoczny postęp rytuału lub pękająca tarcza | Każdy element ujawniany osobno. Bez zdradzania liczby ukrytych faz |
| Nagroda | Odkrywana karta przedmiotu, grafika, poznane właściwości | Wybierz zdobycz. Ukryte działanie i klątwa pozostają u MG |
| Przerwa | Herb kampanii, kadr z lokacji, opcjonalny zegar | Zasłoń dane i wróć do ostatniego publicznego kadru |

Walka ma być czytelna z kanapy. Przejście tury może przesuwać wyróżnienie między portretami. Krótki efekt trafienia pojawia się wyłącznie dla jawnego celu. Po trafieniu krytycznym MG może wywołać specjalny akcent. Zmiana PW sama nie dowodzi krytyka. Ruch można ograniczyć lub wyłączyć. Bez migania, przejmowania sterowania czy oczekiwania na zakończenie efektu. Kolor zawsze uzupełnia tekst albo ikonę.

**Próba dla sceny z promem.** Pokaż panoramę brodu i ikonę ulewnego deszczu. Po odkryciu człowieka pod wozem wyświetl trzy widoczne etapy pękania liny, jeśli bohaterowie rozpoznali zagrożenie. MG przesuwa je ręcznie. Po akcji pokaż ocalony prom albo pustą przystań. To przykład widowiskowej sceny bez walki.

**Prywatność.** Zbuduj osobny obiekt danych publicznych. Ukryty wróg nie pozostawia luki w kolejce. Nazwa pliku, identyfikator zasobu, treść alternatywna, grafika i efekty nie mogą ujawniać sekretu. Cofnięcie ujawnienia usuwa materiał z widoku, ale nie wymazuje go z pamięci graczy. Błąd połączenia ma prowadzić do neutralnej planszy. Najpierw drugi ekran lokalny, później opcjonalny pokój przeglądarkowy.

## Badanie i kolejność prac

1. **Próba papierowa.** Daj pięciu MG opis brodu bez wcześniejszego przygotowania. Zmierz czas do pierwszego zdania, liczbę koniecznych dopisków i momenty szukania pomocy. Sprawdź również sytuację, w której gracze odmawiają zadania. Zapytaj, których fragmentów MG użył, które zmienił dla własnego stylu, a które musiał naprawić.
2. **Mały region.** Jedna trasa z objazdem, trzy osady, dwie frakcje, 12 ręcznie sprawdzonych sytuacji w kilku wariantach, powracające osoby i skutki. Bez obowiązkowego konta i zewnętrznego modelu. Osobny test odrzucenia propozycji, blokowania BN, zmiany pogody, korekty rozliczenia, zapisu i wznowienia.
3. **Próba ekranu.** Porównaj prostą inicjatywę i wersję z portretami przy tej samej walce. Zamień kolejność wersji w drugiej grupie. Zapytaj graczy, czy wiedzieli, kto gra następny, jaki jest cel i co rozpraszało. Obserwuj liczbę pytań o turę i dodatkowych kliknięć MG. Pozwól wybrać wersję na następną sesję.
4. **Decyzja.** Proponowany próg pilotażu to 4 z 5 MG rozpoczynających scenę w 30 sekund bez dopisywania brakującej motywacji lub rozwiązania. Sprawdź, czy faktycznie wybrali generator ponownie na kolejnej sesji. Nie ekstrapoluj wyników małej próby na wielkość rynku. Utratę danych, sprzeczność z zatwierdzonym faktem lub wyciek sekretu traktuj jako blokadę wydania.

### Rozszerzony test spójności po małym pilotażu

Zachować mały pilotaż z 12 sytuacjami. Dopiero po jego ocenie rozważyć drugi eksperyment. Region testowy obejmuje jedną wieś, miasteczko, duże miasto, las, szlak i rzekę. Proponowany zakres to 20 BN, 3 frakcje, 30 sytuacji fabularnych, 10 rodzajów konsekwencji, zegary i kalendarz. Liczby wyznaczają rozmiar próby, nie wymagania pierwszej wersji.

Każdy scenariusz rozpocząć od kopii tego samego zapisu. Sprawdzić wynik od razu, po upływie tygodnia i po ponownym otwarciu kampanii.

| Działanie drużyny | Co sprawdzić |
| --- | --- |
| Pomaga wszystkim mieszkańcom | Przysługi i reputacja pozostają lokalne. Nagrody są przyznane raz. |
| Ignoruje wszystkie zadania | Świat reaguje na upływ czasu. Pominięta propozycja nie staje się przyjętym zadaniem. |
| Zabija ważnych BN | Zmarli nie rozdają nowych zleceń. Ich wcześniejsze działania zostają w kronice. |
| Przejmuje władzę w osadzie | Zmieniają się role i uprawnienia. Reakcje sąsiadów zależą od otrzymanej wiedzy. |
| Niszczy główny szlak | Dostawy i wiadomości uwzględniają objazdy oraz opóźnienia. |
| Współpracuje z antagonistami | Motywacje i stosunki frakcji pozwalają na sojusz. |
| Opuszcza region na trzy miesiące | Terminy są rozpatrywane w kolejności. Ważne decyzje zatrzymują przewijanie czasu. |
| Wraca i naprawia szkody | Przyczyny kryzysu mogą zniknąć, część konsekwencji i wspomnienia pozostają. |
| Wskrzesza zabitą postać | Powstaje nowy fakt bez usuwania historii śmierci. Zależne zegary trafiają do oceny. |
| Robi coś spoza przewidzianych kategorii | MG zapisuje zdarzenie własnymi słowami i kontynuuje bez przymusowego wyboru z listy. |

Po każdej próbie sprawdzić możliwość korekty, wyjaśnienie zmian, brak powielonych rozliczeń oraz zakres informacji graczy. Osobno ocenić czas obsługi i jakość scen. Technicznie poprawny wynik może nadal wymagać zbyt dużo improwizacji.

### Pytania uzupełniające do rozmowy z testerami

- Jak rozegrano ostatnią długą podróż? Co pominięto i dlaczego?
- Pokaż ostatni wynik generatora użyty podczas sesji. Co trzeba było w nim dopisać?
- Kiedy ostatnio gracze wrócili do odwiedzonej lokalizacji? Jak udało się odtworzyć jej stan?
- Jaki trop gracze ostatnio zignorowali? Co stało się później?
- Co było widoczne na stole lub telewizorze podczas ostatniej walki? Co gracze i tak musieli dopytać?
- Gdyby na następną grę można było zabrać tylko jedno z dwóch narzędzi, które wybierasz — pamięć konsekwencji czy rozbudowany ekran? Możesz też wybrać żadne. Dlaczego?

## Punkty odniesienia do dalszych prac

- [Adventure Lookup](https://adventurelookup.com/api) opisuje wyszukiwanie katalogu przygód przez API. Przydatny jako opcjonalny indeks źródeł. Przed importem sprawdzić warunki konkretnego zbioru. Własne sceny pilotażowe działają bez tego serwisu.
- [donjon](https://donjon.bin.sh/fantasy/) prezentuje szeroki wybór generatorów fantasy. [Foundry VTT](https://foundryvtt.com/article/roll-tables/) pokazuje mechanizmy ważenia, zagnieżdżania tabel i śledzenia wyników.
- [The Alexandrian](https://www.thealexandrian.net/creations/advanced-rules/hexcrawl-advanced-cheat-sheet.pdf) rozróżnia w eksploracji spotkania, tropy i legowiska. [dScryb](https://dscryb.com/about/) pokazuje zastosowanie gotowego tekstu do odczytania.
- [Watabou](https://watabou.github.io/city.html) jest przykładem generowania przestrzeni miejskiej, a [Arkenforge](https://arkenforge.com/play-in-person/) prezentacji map i efektów na drugim ekranie.
- Dyskusje MG o [znaczeniu spotkań w podróży](https://www.reddit.com/r/DMAcademy/comments/1gb75eh) i [telewizorach przy stole](https://www.reddit.com/r/DMAcademy/comments/1xbqeqx/) są jakościowym sygnałem do rozmów z testerami. Nie stanowią pomiaru popytu.
