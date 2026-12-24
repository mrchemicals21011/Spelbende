# Herkomst van de inhoud

Dit overzicht hoort bij de inhoud van Spelbende. Per onderdeel staat waar het vandaan komt, en of het eigen werk is of van derden. Vul de kolom "Bevestigd door Sven" in. Het is de basis voor de auteursrechtcheck.

Legenda:
- **Eigen tekst**: door Sven geschreven (of met AI geholpen, zie de opmerking onderaan).
- **Feiten**: algemene kennis of feiten. Feiten zijn niet auteursrechtelijk beschermd, maar de formulering wel.
- **Derden**: namen, titels, personages of merken van anderen.

| Onderdeel | Bestand | Herkomst | Type | Risico | Bevestigd door Sven |
|---|---|---|---|---|---|
| Weetjesrace (vragen en antwoorden) | `content.js` `LB.quiz` | Eigen vragen, feitelijke kennis | Feiten | Laag. Controleer de feiten. | [ ] |
| Krabbelkoning (woorden) | `LB.words` | Eigen lijst | Eigen tekst | Laag | [ ] |
| Bluffen (feitjes) | `LB.bluff` | Eigen formuleringen, feitjes uit algemene bronnen | Feiten | Laag. Controleer de feiten. | [ ] |
| Wie van ons? (stellingen) | `LB.who` | Eigen tekst | Eigen tekst | Laag | [ ] |
| Schatten maar (getallen) | `LB.est` | Eigen vragen, feitelijke getallen | Feiten | Laag. Controleer de getallen. | [ ] |
| Hitlijn (titels, artiesten, jaren) | `LB.hitcats` | Eigen selectie van bestaande nummers | Derden (titels en namen van artiesten) | Middel. Titels en namen zijn feitelijke gegevens, maar de selectie kan wel bescherming hebben. Het afspelen gebeurt niet in de app. | [ ] |
| Wie ben ik? (personages) | `LB.chars` | Eigen algemene personages (beroepen, dieren, verzonnen types) | Eigen tekst | Laag. Eigen personages met foto voegen de spelers zelf toe; die blijven op het apparaat. | [ ] |
| Raad de foto (emoji) | `LB.emoji` | Unicode-emoji | Vrij gebruik via Unicode | Laag | [ ] |
| Ondertitel de foto (emoji-scènes) | `LB.scenes` | Eigen combinaties | Eigen tekst | Laag | [ ] |
| Verhaaltjes maken | `LB.story` | Eigen tekst | Eigen tekst | Laag | [ ] |
| Zinnen aanvullen (fam en 18+) | `LB.fill` | Eigen tekst | Eigen tekst | Laag. Let op: 18+ inhoud, zie het document. | [ ] |
| Pinokkio en Roddelronde | `LB.pin`, `LB.gossipP` | Eigen tekst | Eigen tekst | Laag | [ ] |
| Verboden woord | `LB.taboo` | Eigen lijst | Eigen tekst | Laag. Merknamen kunnen in de lijst voorkomen; controleer dit. | [ ] |
| Drankspellen (18+) | `LB.never`, `LB.maj`, `LB.wmd`, `LB.cats`, `LB.tod`, `LB.kings` | Eigen tekst | Eigen tekst | Laag auteursrecht. Hoog voor leeftijdsgrens en verantwoord drinken, zie het document. | [ ] |
| Zangbende (karaoke): demoliedjes | `LB.karaoke` | Drie eigen, speciaal geschreven liedjes (tekst zonder bestaande melodie), gespeeld op een eigen gesynthetiseerde beat | Eigen tekst | Laag | [ ] |
| Zangbende: muziek en teksten van spelers | Niet in de repo | De spelers plakken zelf een YouTube-link (de video wordt via de ingesloten YouTube-speler getoond, niets wordt opgeslagen of gekopieerd) of typen/laden zelf een tekst op hun eigen apparaat. De tekst gaat alleen naar de spelers in die kamer en wordt niet bewaard. | Derden (YouTube, door spelers gekozen) | Middel voor openbaar of commercieel gebruik. Thuis gebruik met de ingesloten speler valt onder de YouTube-voorwaarden. Geen songtekst of muziek van anderen in de code. | [ ] |
| Wiebelwedstrijd (dansspel) | `LB.moves`, `app.js` | Eigen verzonnen bewegingen (Bevries, Wiebel, Zwaai, Spring, Schud wild), eigen emoji (Unicode) en een eigen beat die live wordt gesynthetiseerd. Geen bestaande choreografie of spel nagebouwd. | Eigen tekst | Laag | [ ] |
| Cadeaudobbel (opdrachten) | `LB.dice` | Eigen tekst | Eigen tekst | Laag | [ ] |
| Sfeerscherm (radio en Spotify) | `app.js` | Externe streams en embed | Derden (streams van omroepen en Spotify) | Hoog voor commercieel gebruik. Zie `THIRD_PARTY_LICENSES.md`. | [ ] |
| Lettertypes | `index.html` | Google Fonts | Derden (OFL) | Laag | [ ] |
| Code van derden | `lib/` | supabase-js, qrcode-generator | Derden (MIT) | Laag. Licentie vermelden. | [ ] |

## Opmerkingen

- **Herkomst van de code en teksten**: volgens Sven (18-12-2026) is alles met AI gemaakt. Dat geldt voor de code in `app.js`, `index.html` en `style.css`, en voor de inhoud in `content.js`. Sven heeft zelf geen teksten of code overgenomen, volgens zijn eigen zeggen. Dat moet hij nog controleren, omdat de AI-tools niet kunnen aangeven waar hun output vandaan komt.
- **Let op bij AI-gemaakte inhoud**: een AI kan zinnen of lijsten reproduceren die al bestaan, bijvoorbeeld uit spelkaarten, quizboeken of artiestenlijsten. Dat is zelden te zien aan de tekst zelf. Daarom staan de personagelijst, de Hitlijn en de titels van nummers hieronder als risico.
- Vul de kolom "Bevestigd door Sven" pas in als je zelf hebt nagegaan dat de herkomst klopt.
- Nieuwe spellen of vragen: voeg een regel toe. Geef per onderdeel aan of het eigen werk is of van derden, en of het door AI is gemaakt.

## Waar op aarde?: kaart en foto's

- **Foto's**: worden tijdens het spelen opgehaald van Wikimedia Commons (via de API, rond een vaste plek uit `LB.geo` in `content.js`). Er staan geen foto's in de repository. Per foto staan maker en licentie in het spel bij de foto.
- **Plekken** (`LB.geo` in `content.js`): gewone steden en bekende plekken, door Claude gekozen. Geen teksten of namen van anderen overgenomen.
- **Kaart**: OpenStreetMap-tegels (© OpenStreetMap-bijdragers, ODbL), opgehaald tijdens het spelen. Leaflet 1.9.4 staat in `lib/` (BSD 2-Clause).
- **Code**: door Claude (AI) geschreven, volgens Sven.
- **Straatbeelden**: 360-graden panorama's van Mapillary (via de Mapillary API met een client token dat Sven zelf aanmaakt). Per beeld staat "Straatbeeld: Mapillary (CC BY-SA)" in het spel. Geen beelden in de repository.
