# Spelbende voor Homey

Met deze Homey-app kun je Spelbende-spellen gebruiken in je Flows. Het spel blijft gewoon op de tv en de telefoons draaien; Homey luistert alleen mee via de spelcode.

## Wat je ermee kunt

Triggers in Flows:

- **Een spel is gestart**: geeft de naam van het spel. Bijvoorbeeld: dan de woonkamer dimmen.
- **Een ronde is voorbij**: geeft de spelnaam en het rondenummer. Bijvoorbeeld: de ledstrip even groen laten knipperen.
- **Een spel is voorbij**: geeft de spelnaam, de winnaar en het aantal punten. Bijvoorbeeld: een lichtshow voor de winnaar.

Lampen, rolluiken en andere acties zet je zelf in Homey klaar, met de gewone Flow-acties.

## Eerst weten

- Een Homey Pro met firmware 12.3 of nieuwer. De app is niet getest op Homey Cloud.
- Een spelcode: de 4 letters die op de tv van Spelbende staan.
- Het spel en Homey hebben internet nodig.
- Er gaat niets van Homey naar het spel. De app leest alleen mee.

## Installeren (door Sven zelf, met zijn eigen Homey-account)

1. Installeer de Homey-CLI op je computer: `npm install -g homey`
2. Log in met je eigen Athom-account: `homey login`
3. Ga in deze map (`homey/`) en installeer de app op je Homey: `homey app install`
4. Open in de Homey-app **Apps → Spelbende → Instellingen** en vul de spelcode in van de tv.
5. Maak een Flow, bijvoorbeeld: *Als* Spelbende: een spel is gestart *Dan* woonkamerlampen dimmen.

Elke avond een nieuwe spelcode? Vul hem dan opnieuw in bij de instellingen. Zonder code doet de app niets.

## Controleren

- `npm run validate` controleert de app (werkt zonder inloggen).
- Gaat een trigger niet af? Controleer de spelcode en of het spel op de tv draait.

## Nog niet in deze versie

- Een dashboardwidget met de tussenstand.
- Een actie "start spelavond" vanuit Homey. Dat vraagt een wijziging in de website.
