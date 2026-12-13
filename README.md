# MK Forge Games

Die [Studioseite](https://stackitvinfo-creator.github.io/) läuft als statische Website auf GitHub Pages. HTML, CSS, JavaScript, Schriften, Screenshots und Videos liegen im Repository. Für den Betrieb sind weder ein Serverprozess noch eine externe API oder ein zusätzlicher Build-Dienst nötig.

## Änderungen und Vorschau

1. Texte in `source/{de,en,fr,it,pl,ru}.json` bearbeiten. Die gemeinsame Seitenvorlage liegt in `source/build.mjs`.
2. Mit `node source/build.mjs` die sechs HTML-Dateien aktualisieren. Node benötigt keine zusätzlichen Pakete.
3. Mit `node source/check.mjs` die lokalen Verweise prüfen. `index.html` direkt im Browser öffnen oder im Projektverzeichnis `python -m http.server 8000 --bind 127.0.0.1` ausführen und [die lokale Seite](http://127.0.0.1:8000/) öffnen.
4. Vor der Veröffentlichung auch die Handyansicht, die Trailer, beide Spiele, die App-Vorschau und die Zielseiten der Testlinks prüfen. GitHub Pages veröffentlicht den Inhalt des Hauptverzeichnisses auf `main`.

## Spielupdates

Neue Beiträge oben in `source/updates.json` eintragen. Zu jedem Eintrag gehören eine eindeutige ID, das Spiel, das Beitragsdatum und ein Video aus `media/`. Für die kompakte Ansicht den Eintrag mit Vorschaubild, Laufzeit und X-Beitrag als Vorlage nehmen. Für ein großes Update gibt es die Variante mit zwei Spielgrafiken, Versionsnummer und Startzeit im Trailer in Sekunden.

In jeder Sprachdatei unter `news` die Texte mit derselben ID ergänzen. Anschließend die HTML-Dateien neu erzeugen und prüfen. Ein direkter Verweis auf einen Beitrag ist über seine ID möglich, etwa `#katzenhai-0-1-20`.

## Vom Playtest zu Google Play

Erst nach der öffentlichen Freigabe in `releases.js` beim betreffenden Spiel `url` durch den bestätigten Google-Play-Link ersetzen und `store` auf `true` setzen. Danach die HTML-Dateien wie oben aktualisieren. Beide Spiele verwenden auf der Spielkarte und am Ende ihrer Browserdemo das jeweilige Ziel. Es gibt keine zeitgesteuerte Umstellung.

## Inhalte

- **Katzenhai** verwendet den Winterhafen, Mio, Lampi und weitere Spielgrafiken aus 0.1.20. Der Trailer und die vier Screenshots stammen aus dieser Version. Die kurze Browser-Challenge unter `deep-dive/` endet am Bronzeziel von 250 Metern oder beim Verlust aller Herzen. Sie enthält keine Werbung und keine Fortsetzung gegen ein Werbevideo. Herzfische können während der Runde Herzen geben. Die Demo hat keinen Ton, kein Konto und keinen Zugriff auf Android-Spielstände. Die Steuerung funktioniert mit Ziehen und den Pfeiltasten.
- **Drone Harvest** zeigt die Kratersteppe, die Kabine und das Logo aus dem Spiel. Die Galerie zeigt die Android-Ansicht und die zugehörigen Menüaufnahmen vom Dezember 2026. Die [Arena](https://stackitvinfo-creator.github.io/arena/) ist eine eigenständige 2D-Browserfassung des Förderbeckens. Sie startet mit einer MG-Drohne. Die 20 verkürzten Wellen folgen der Reihenfolge der Gegnerfamilien und Bosse im Spiel. Kartengröße, Gegnerzahlen, Werte und Auswahlmöglichkeiten sind für die Proberunde angepasst. Es gibt keine Werbung, Käufe, Konten oder Übertragung von Fortschritten in die App.
- **PureRecord** verwendet sechs offizielle Store-Ansichten der Version 1.1.0. Die klickbare Vorschau unter `purerecord/` zeigt die Bedienung ohne Zugriff auf Mikrofon, Dateien oder Bildschirm. Für Polnisch und Russisch erscheinen die Bildschirmfotos auf Englisch.
- Bestehende Archivclips sind über die datierten Beiträge erreichbar. Videos werden erst beim Öffnen geladen.
- Die Schriftlizenzen für Manrope, Londrina Solid und Oxanium liegen in `fonts/`. Die Datenschutzhinweise der drei Projekte haben eigene GitHub-Pages-Adressen. Die Datei `app-ads.txt` bleibt im Hauptverzeichnis.

## Drone Harvest im Browser

Laufen mit WASD, Pfeiltasten oder Ziehen auf dem Spielfeld. Für das Jetpack die Leertaste oder die Jetpack-Taste halten. Q oder die Lasertaste aktiviert den Speziallaser. P pausiert die Runde, 1 bis 3 wählen Karten aus. Die Simulation in `arena/run.js` läuft in festen Zeitschritten. `arena/draw.js` zeichnet die Szene. Menüs, Eingabe und Audio liegen in `arena/arena.js`, die sechs Übersetzungen in `arena/languages.js`. Die Arena wird nur beim Öffnen geladen.

Grafiken, Figuren und Animationen stammen aus dem aktuellen Android-Spielstand vom Dezember 2026. Die 2D-Ansichten der Modelle wurden für die Demo in Blender gerendert. Die Drohnenbilder, Geländeoberflächen und Symbole wurden für den Browser komprimiert. Die Projektmodelle von MK Forge Games wurden unter anderem mit Tripo und Blender erstellt. Für den Moorwächter gilt der Hinweis „Model created with Meshy“ von [Meshy LLC](https://www.meshy.ai/). Das Modell wurde für das Spiel weiterbearbeitet und als WebP gerendert. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) gilt für das Ausgangsmodell bei Erstellung im Free-Tarif.

Die Effekte verwenden eigene Klänge von MK Forge Games sowie bearbeitete Aufnahmen aus [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) und [Interface Sounds](https://kenney.nl/assets/interface-sounds) von Kenney, beide unter [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Die Demo enthält keine Musik.
