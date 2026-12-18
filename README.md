# Lolbank

Gratis partyspellen voor de hele familie. Eén scherm (tv of laptop) toont het spel, iedereen speelt mee met de telefoon via een code of QR-code. Geen account of app nodig.

## Spellen

- **Weetjesrace**: quiz met vier antwoorden, sneller antwoorden = meer punten.
- **Krabbelkoning**: één speler tekent op de telefoon, de rest raadt.
- **Bluffen**: verzin een nep-antwoord en laat de anderen erin trappen.
- **Wie van ons?**: stem op wie het best bij de stelling past.
- **Schatten maar**: wie zit het dichtst bij het echte getal?
- **Hitlijn**: raad het jaar van een hit. Categorieën: pophits, foute hits, disco, dance & hardstyle, Nederlandstalig, kersthits, film & tv en per decennium.
- **Cadeaudobbel**: dobbelspel om cadeautjes, ronde 2 met wekker. Opdrachten zijn aan te passen.

Daarnaast is er een **sfeerscherm** met haardvuur, klok, radio (NPO, Qmusic, 538, Sky Radio) en een Spotify-speler.

## Spelen

1. Open de site op de tv of laptop en kies **Nieuw spel starten**.
2. Iedereen scant de QR-code of gaat naar dezelfde site en vult de code in.
3. De eerste speler is spelleider (★): speelt mee en kiest de spellen vanaf de telefoon. Klik op de tv op een naam om de ★ aan iemand anders te geven.

## Techniek

- Gewone statische site (HTML, CSS, JavaScript), gehost op GitHub Pages.
- Realtime verbinding tussen tv en telefoons via Supabase Realtime Broadcast (gratis abonnement, geen database-tabellen nodig).
- Alle vragen staan in `content.js` en zijn makkelijk aan te vullen.
- Lokaal testen zonder internet: `python3 -m http.server` en open `?local` in meerdere tabbladen.
