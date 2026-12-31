# Spelbende

Gratis partyspellen voor de hele familie. Eén scherm (tv of laptop) toont het spel, iedereen speelt mee met de telefoon via een code of QR-code. Geen account of app nodig.

## Spellen

- **Weetjesrace**: quiz met vier antwoorden, sneller antwoorden = meer punten.
- **Krabbelkoning**: één speler tekent op de telefoon, de rest raadt.
- **Bluffen**: verzin een nep-antwoord en laat de anderen erin trappen.
- **Wie van ons?**: stem op wie het best bij de stelling past.
- **Schatten maar**: wie zit het dichtst bij het echte getal?
- **Hitlijn**: raad het jaar van een hit. Categorieën: pophits, foute hits, disco, dance & hardstyle, Nederlandstalig, kersthits, film & tv en per decennium.
- **Wie ben ik?**: raad welk personage jij bent met ja/nee-vragen. Voeg eigen personages toe, met foto.
- **Geheugenrace**: onthoud de volgorde van lichtjes en toetsen, elke ronde een stap langer.
- **Verhaaltjes maken**: schrijf om de beurt een zin (je ziet alleen de vorige) en stem daarna op de leukste.
- **Zinnen aanvullen**: kies de grappigste kaart voor de lege plek, in een gezellige en een pittige 18+-stand (eigen kaarten).
- **Raad de foto of het geluid**: wazige plaatjes, familiefoto's en nagemaakte geluiden.
- **Ondertitel de foto**, **Pinokkio** (waar of gelogen), **Verboden woord** en **Roddelronde** (wie schreef dit feitje?).
- **Zangbende** (karaoke): zing om de beurt met een YouTube-karaokevideo die je zelf kiest en plakt, met eigen tekst of een tekstbestand, of met een van onze eigen liedjes. De jury geeft sterren; met de microfoon van je telefoon krijg je bonuspunten. Er zit geen muziek of songtekst van anderen in Spelbende.
- **Wiebelwedstrijd** (dansspel): op het scherm verschijnen eigen verzonnen bewegingen op de maat van een eigen beat. Met de bewegingssensor van je telefoon in je hand meet het spel hoe goed je meedoet. Heeft je telefoon geen sensor, dan tik je mee op de maat.
- **Drankspellen (18+, aparte categorie)**: Ik heb nog nooit, Meerderheid drinkt, Wie is het meest…?, Koningskaarten, Categorieën en Waarheid of drinken.
- **Fotoronde**: spelers sturen een foto bij een opdracht. Iedereen kiest de grappigste; de foto's worden op de telefoon klein gemaakt en niet opgeslagen.
- **Eigen weetjesvragen**: in de host-instellingen voeg je eigen Weetjesrace-vragen toe of importeer je een tekstbestand (`vraag | goed | fout | fout | fout`).
- **Cadeaudobbel**: dobbelspel om cadeautjes, ronde 2 met wekker. Opdrachten zijn aan te passen.

Daarnaast is er een **sfeerscherm** met haardvuur, klok, radio (NPO, Qmusic, 538, Sky Radio) en een Spotify-speler.

## Spelen

1. Open de site op de tv of laptop en kies **Nieuw spel starten**.
2. Iedereen scant de QR-code of gaat naar dezelfde site en vult de code in.
3. De eerste speler is spelleider (★): speelt mee en kiest de spellen vanaf de telefoon. Klik op de tv op een naam om de ★ aan iemand anders te geven.

## Bordspellen bijhouden

Open `bordspel.html` op je telefoon (bijv. `https://mrchemicals21011.github.io/lolbank/bordspel.html`) om je bordspellen bij te houden: kies een spel, voer de spelers in en noteer de score per ronde. Na afronden komt de partij in de geschiedenis, met een ranglijst per speler. Er zijn zes uitgewerkte voorbeeldspellen (Monopoly, Catan, Ticket to Ride, Carcassonne, Rummikub, Uno) met een samenvatting van de gangbare scoretelling (niet van de fabrikant); eigen spellen voeg je toe op het tabblad Spellen. Alles blijft in deze browser; met **Exporteer** sla je een bestand op.

Wil je de stand op de tv: vul de tv-code in op je telefoon en open op de tv `bordspel.html?tv=CODE` (de code is dezelfde als de code die je invult).

## Avond en ranglijst

Op het scherm staat de knop **Avond & ranglijst**. Daar zie je wie wat won deze avond, de eindstand, een samenvatting om te delen, en de eeuwige ranglijst per familie. De eeuwige ranglijst (en de naam van je familie) blijft op dit apparaat bewaard; drankspellen tellen daar niet in mee.

Op het startscherm staat een **uitdaging van vandaag** en een lijst **Aanbevolen voor nu**, op basis van sfeer en de jongste speler.

## Toernooi

Kies op de tv de knop **Toernooi** (of op de telefoon van de spelleider "5 spellen achter elkaar"). Je speelt meerdere spellen achter elkaar, de punten tellen op, na elk spel komt een tussenstand met bewegende balken en pijltjes, en aan het eind een uitslag met podium, geluid en confetti.

## Makkelijk meedoen

Op het scherm staat een grote QR-code en een code van 4 letters. Telefoon scannen, naam aanpassen of laten staan, tik op Meedoen. Elk spel begint met een korte uitleg. De spelleider kan ook zelf meespelen op het scherm of op de eigen telefoon. Met de **Proefmodus** (`?demo`) speel je alles alleen uit met nepspelers.

## Beheer

Open `admin.html` (bijv. `https://mrchemicals21011.github.io/lolbank/admin.html`). Je stelt er een beheerderscode in; die staat alleen in de browser waarin je hem instelt, niet in de broncode.

- **Tv-kamers**: welke tv's open staan, de kamercode, het aantal spelers, het huidige spel of toernooi en wanneer de kamer voor het laatst iets liet horen.
- **Stop spel**: stopt het lopende spel of toernooi op één kamer, of op alle kamers tegelijk (twee klikken om te bevestigen).
- **Logboek**: kamers geopend en gesloten, spelers erbij en eraf, spellen en toernooien gestart en afgelopen, verbindingsproblemen en fouten. Het logboek staat in deze browser (laatste 500 regels) en is te downloaden als tekst.

Het beheerkanaal (`spelbende-beheer`) loopt via Supabase Realtime, net als de spelkanalen. Gebeurtenissen worden alleen gelogd terwijl de beheerpagina open staat.

## Homey

Wil je Spelbende aan je Homey koppelen (lampen en Flows bij een spel)? Zie [homey/README.md](homey/README.md). De website hoeft daarvoor niets te veranderen.

## Techniek

- Gewone statische site (HTML, CSS, JavaScript), gehost op GitHub Pages.
- Realtime verbinding tussen tv en telefoons via Supabase Realtime Broadcast (gratis abonnement, geen database-tabellen nodig).
- Alle vragen staan in `content.js` en zijn makkelijk aan te vullen.
- Stopopdrachten vanaf de beheerpagina zijn ondertekend. Maak in `admin.html` een beheersleutel aan en zet de openbare sleutel in `beheer-sleutel.js`. Tot die tijd stoppen de tv's niet via de beheerpagina.
- Lokaal testen zonder internet: `python3 -m http.server` en open `?local` in meerdere tabbladen.
