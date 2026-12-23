# Tracker inicjatywy D&D

Aplikacja dla MG: przygotowanie walki, baza potworów SRD i prowadzenie inicjatywy przy stole.

## Uruchomienie

```bash
npm install
npm run dev
```

## Przebieg

1. Ustaw drużynę (gracze zostają na górze).
2. Z bazy dodaj przeciwników, np. 4 koboldy. Kliknięcie nazwy otwiera uproszczoną kartę.
3. Wylosuj inicjatywę wrogom.
4. Gdy gracze rzucą, wpisz ich wyniki — wskakują na swoje miejsce w kolejce.
5. **Start walki** podświetla aktualną turę.
6. Zapisane walki można później wczytać z katalogu.

Dane zostają w przeglądarce (`localStorage`).

## GitHub Pages

Po pushu na `main` workflow buduje aplikację i publikuje ją pod adresem:

https://mileq10.github.io/initiative-tracker/

W ustawieniach repozytorium źródło GitHub Pages musi być ustawione na **GitHub Actions**.
