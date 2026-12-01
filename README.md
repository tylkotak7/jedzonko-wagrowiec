# 🍽️ Jedzonko Wągrowiec

Apka z knajpami w Wągrowcu: co jest teraz otwarte, menu z cenami, mapa i koło fortuny „gdzie dziś jemy”.

## 📲 Pobierz apkę na Androida

**[⬇️ Pobierz JedzonkoWagrowiec.apk](https://github.com/tylkotak7/jedzonko-wagrowiec/releases/latest/download/JedzonkoWagrowiec.apk)**

Po pobraniu otwórz plik i zgódź się na instalację z nieznanego źródła (Android o to zapyta).

## 🌐 Wersja na stronie

https://tylkotak7.github.io/jedzonko-wagrowiec/

Na telefonie w Chrome: menu ⋮ → „Dodaj do ekranu głównego”, a strona też zachowa się jak apka.

## Co jest w środku

- Lista knajp z filtrem **otwarte teraz** i sortowaniem
- **Menu z cenami** po kliknięciu w knajpę (ceny z Glovo, w lokalu bywa taniej)
- **Mapa** z ulicami (OpenStreetMap / CARTO) i pinezkami: zielone otwarte, szare zamknięte
- **Koło fortuny** z dźwiękiem, konfetti i filtrami
- Ulubione ⭐ i ukrywanie lokali zamkniętych na stałe
- 🐸 Niespodzianka między 21:00 a 23:00

## Jak to działa (dla ciekawskich)

- `docs/index.html` – cała apka (jeden plik). Ten sam plik idzie na stronę i do APK.
- `app/` – mała apka na Androida, która wyświetla `index.html`.
- `.github/workflows/build.yml` – przy każdej zmianie GitHub sam buduje nowe APK i wrzuca je do „Releases”.

Żeby dodać lub poprawić knajpę, edytuj listę `KNAJPY` na początku skryptu w `docs/index.html`.
