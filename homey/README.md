# Spelbende voor Homey

Met deze Homey-app kun je Spelbende-spellen gebruiken in je Flows. Het spel blijft gewoon op de tv en de telefoons draaien; Homey luistert alleen mee via de spelcode.

## Wat je ermee kunt

Triggers in Flows:

- **Een spel is gestart**: geeft de naam van het spel. Bijvoorbeeld: dan de woonkamer dimmen.
- **Een ronde is voorbij**: geeft de spelnaam en het rondenummer. Bijvoorbeeld: de ledstrip even groen laten knipperen.
- **Een spel is voorbij**: geeft de spelnaam, de winnaar en het aantal punten. Bijvoorbeeld: een lichtshow voor de winnaar.

Flow-actie:

- **Stel de Spelbende-code in**: zet de spelcode met een Flow, zodat je de app-instellingen niet steeds hoeft aan te passen. Handig als eerste stap van een Flow voor de spelavond.

Dashboardwidget:

- **Spelstand**: toont de spelcode, het lopende spel, het rondenummer en de top 3. Voeg hem toe via je Homey-dashboard, kies "Spelbende" en "Spelstand". Hij ververst zelf elke paar seconden.

## Voorbeeld-Flows

Die maak je in de Homey-app zelf. Lampen kies je daar, want die verschillen per huis:

- **Spelavond**: *Als* Spelbende: een spel is gestart → *Dan* woonkamerlampen dimmen naar 30%.
- **Ronde klaar**: *Als* Spelbende: een ronde is voorbij → *Dan* ledstrip kort wit laten knipperen.
- **Winnaar**: *Als* Spelbende: een spel is voorbij → *Dan* ledstrip op groen, lampen even aan en uit (lichtshow).
- **Code instellen**: *Als* ... (bijvoorbeeld een knop of tijd) → *Dan* Stel de Spelbende-code in, met de code van de tv.

Lampen met een ledstrip kunnen iets achterlopen op het spel. Daarom reageren deze Flows per ronde en niet op elke gebeurtenis.

## Eerst weten

- Een Homey Pro met firmware 12.3 of nieuwer (de widget vraagt 12.3). De app is niet getest op Homey Cloud.
- Een spelcode: de 4 letters die op de tv van Spelbende staan.
- Het spel en Homey hebben internet nodig.
- Er gaat niets van Homey naar het spel. De app leest alleen mee.

## Installeren (door Sven zelf, met zijn eigen Homey-account)

1. Installeer de Homey-CLI op je computer: `npm install -g homey` en daarna in deze map `npm install`
2. Log in met je eigen Athom-account: `homey login`
3. Installeer de app op je Homey: `homey app install`
4. Open in de Homey-app **Apps → Spelbende → Instellingen** en vul de spelcode in van de tv. Of gebruik de Flow-actie *Stel de Spelbende-code in*.
5. Voeg de widget toe aan je dashboard en maak een Flow uit de voorbeelden hierboven.

Elke avond een nieuwe spelcode? Vul hem opnieuw in, of laat een Flow hem zetten. Zonder code doet de app niets.

## Controleren

- `npm run validate` controleert de app (werkt zonder inloggen).
- Gaat een trigger niet af? Controleer de spelcode en of het spel op de tv draait.

## Nog niet in deze versie

- Een dashboardwidget met de tussenstand.
- Een actie "start spelavond" vanuit Homey. Dat vraagt een wijziging in de website.
