# Derde-partij software, lettertypes en diensten

Deze lijst geeft per onderdeel de licentie en wat dat betekent voor commercieel gebruik. Controleer de licentieteksten bij de bron voordat je de app verkoopt of licentieert.

## Bestanden in de repository

| Onderdeel | Bestand | Versie | Licentie | Commercieel gebruik |
|---|---|---|---|---|
| supabase-js (Supabase JavaScript-client) | `lib/supabase.js` | 2.45.4 (bundel; bevat gotrue-js 2.65.0) | MIT | Toegestaan, met vermelding van de licentietekst |
| Supabase realtime-stub | `lib/591.supabase.js` | onderdeel van de supabase-bundel | MIT | Idem |
| QR Code Generator for JavaScript (Kazuhiko Arase) | `lib/qrcode.js` | 2009, ongewijzigd volgens de kop | MIT | Toegestaan, met vermelding van de copyrightkop en licentie |

### Licentietekst MIT (voor supabase-js en qrcode-generator)

De MIT-licentie staat in de bronbestanden zelf of in de repository van het project. Bij verspreiding van de bestanden moet de copyrightkop met de MIT-tekst mee. De kop van `lib/qrcode.js` bevat dit al.

Opmerking over het merk: de kop van `lib/qrcode.js` vermeldt dat "QR Code" een gedeponeerd handelsmerk is van DENSO WAVE INCORPORATED. Die naam gebruikt de app alleen als techniek, niet als merk.

## Lettertypes (Google Fonts, geladen in `index.html`)

| Lettertype | Licentie | Commercieel gebruik |
|---|---|---|
| Outfit | SIL Open Font License 1.1 | Toegestaan |
| DM Sans | SIL Open Font License 1.1 | Toegestaan |

## Externe diensten en streams (geen bestanden in de repository)

Deze onderdelen worden tijdens het gebruik van de app van buiten opgehaald. Ze vallen niet onder de MIT-licentie, maar onder de voorwaarden van de aanbieder.

| Dienst | Waar in de app | Risico |
|---|---|---|
| NPO-radio (Radio 1, Radio 2, 3FM, Radio 5) via icecast.omroep.nl | `app.js`, sfeerscherm | Hoog voor commercieel gebruik. Streams zijn eigendom van de omroep; hergebruik in een verkochte app heeft toestemming nodig. |
| Qmusic, Radio 538, Sky Radio via stream.qmusic.nl en streamtheworld.com | `app.js`, sfeerscherm | Hoog, zelfde reden. |
| Spotify-embed via open.spotify.com/embed | `app.js`, sfeerscherm | Middel. Spotify-embeds zijn bedoeld voor gebruik op websites met de Spotify-voorwaarden. Commercieel gebruik of een eigen Spotify-integratie vraagt om een aparte afspraak. |
| YouTube-zoeklink | `app.js`, Hitlijn | Laag. Alleen een link naar een zoekopdracht, geen afspelen in de app. |
| Supabase Realtime (Broadcast) | `app.js` | Laag tot middel. Draait nu op een gratis project. Controleer de Supabase-voorwaarden en de limieten van het abonnement voordat de app commercieel wordt. |
| Google Fonts API | `index.html` | Laag. |

## Geen derde-partij bestanden

- Emoji zijn Unicode-tekens. Ze worden door het besturingssysteem getekend. Er zitten geen emoji-afbeeldingen in de repository.
- Er zijn geen geluidsbestanden, afbeeldingen of muziek in de repository. Geluid komt uit de radio-streams en Spotify hierboven.

## Zangbende: YouTube-speler

Voor karaoke toont de tv een video die spelers zelf kiezen via de ingesloten YouTube-speler (`youtube-nocookie.com`). Spelbende kopieert of bewaart niets van die video's. Het gebruik valt onder de voorwaarden van YouTube; bij openbaar of commercieel gebruik moet dat apart worden beoordeeld.

## Waar op aarde?: Leaflet, OpenStreetMap en Wikimedia Commons

- **Leaflet 1.9.4** (`lib/leaflet.js`, `lib/leaflet.css`): BSD 2-Clause. Licentie in `lib/LICENSE-leaflet.txt`. https://leafletjs.com
- **Kaarttegels**: OpenStreetMap, © OpenStreetMap-bijdragers, ODbL. https://www.openstreetmap.org/copyright
- **Foto's**: Wikimedia Commons. Elke foto heeft een eigen licentie (vaak Creative Commons). Maker en licentie staan in het spel bij de foto. https://commons.wikimedia.org

## Waar op aarde?: Mapillary

- **Mapillary JS 4.1.2** (`lib/mapillary.js`, `lib/mapillary.css`): MIT. Licentie in `lib/LICENSE-mapillary-js.txt`. https://github.com/mapillary/mapillary-js
- **Straatbeelden**: Mapillary, CC BY-SA. https://www.mapillary.com
