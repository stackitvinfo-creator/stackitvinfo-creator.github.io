# MK Forge Games

Die [Studioseite](https://stackitvinfo-creator.github.io/) läuft als statische Website auf GitHub Pages. HTML, CSS, JavaScript, Schriften, Screenshots und Videos liegen im Repository. Für den Betrieb sind weder ein Serverprozess noch eine externe API oder ein zusätzlicher Build-Dienst nötig.

## Änderungen und Vorschau

1. Texte in `source/{de,en,fr,it,pl,ru}.json` bearbeiten. Die gemeinsame Seitenvorlage liegt in `source/build.mjs`.
2. Mit `node source/build.mjs` die sechs HTML-Dateien aktualisieren. Node benötigt keine zusätzlichen Pakete.
3. Mit `node source/check.mjs` die lokalen Verweise prüfen. `index.html` direkt im Browser öffnen oder im Projektverzeichnis `python -m http.server 8000 --bind 127.0.0.1` ausführen und [die lokale Seite](http://127.0.0.1:8000/) öffnen.
4. Vor der Veröffentlichung auch die Handyansicht, die Trailer, die Bildergalerien, die App-Vorschau und die Zielseiten der Testlinks prüfen. GitHub Pages veröffentlicht den Inhalt des Hauptverzeichnisses auf `main`.

## Spielupdates

Neue Beiträge oben in `source/updates.json` eintragen. Zu jedem Eintrag gehören eine eindeutige ID, das Spiel und das Beitragsdatum. Für die kompakte Ansicht den Eintrag mit Vorschaubild, Laufzeit und X-Beitrag als Vorlage nehmen. Für ein großes Update gibt es die Variante mit zwei Spielgrafiken, Versionsnummer und Startzeit im Trailer in Sekunden.

Für eine Galerie enthält `screens` zwei Dateinamen aus `media/`. Die Vorlage `katzenhai-0-1-21` zeigt die beiden Android-Aufnahmen von Mios Tipps beim Abtauchen und auf dem Rückweg. Der Menüpfad unter `path` lässt sich aufklappen. Ein optionaler `introLink` beim neuesten Beitrag eines Spiels verlinkt diesen oben im Titelbereich.

In jeder Sprachdatei unter `news` die Texte mit derselben ID ergänzen. Anschließend die HTML-Dateien neu erzeugen und prüfen. Ein direkter Verweis auf einen Beitrag ist über seine ID möglich, etwa `#katzenhai-0-1-20`.

## Vom Playtest zu Google Play

Erst nach der öffentlichen Freigabe in `releases.js` beim betreffenden Spiel `url` durch den bestätigten Google-Play-Link ersetzen und `store` auf `true` setzen. Danach die HTML-Dateien wie oben aktualisieren. Das Ziel gilt auch für das Ende einer Deep-Dive-Runde. Es gibt keine zeitgesteuerte Umstellung.

## Katzenhai im Browser

[Deep Dive](https://stackitvinfo-creator.github.io/deep-dive/) startet die Spielrunde aus Katzenhai 0.1.20 (Android Code 30) mit Godot 4.7.1. Die Strecke verlängert sich während der Runde. Mit dem letzten Herz endet der Tauchgang. Ziehen und die Pfeiltasten steuern Lampi. Bei einem Tabwechsel pausiert das Spiel.

- Erst beim Öffnen werden die Engine und das Spielpaket geladen (zusammen rund 77 MB vor Übertragungskompression). Zum Testen HTTPS oder den lokalen Server oben verwenden. Der Browser braucht WebGL 2. Bei fehlender Unterstützung sind Trailer und Testlink verfügbar.
- Der Web-Einstieg öffnet direkt Deep Dive. Der Spielstand bleibt im Arbeitsspeicher. Es gibt keine Anmeldung, Käufe, Werbung, Video-Wiederbelebung oder Online-Rangliste. Die russische Seite verwendet im Spiel die englischen Texte.
- `deep-dive/main.pck` enthält die kompilierten Ressourcen. Das Web-Template läuft ohne Threads. Den zusammengehörigen Satz aus `main.js`, `main.wasm` und beiden Audio-Worklets mit der Godot-Lizenz belassen. Bei einem neuen Export die Dateigrößen in `dive.js` aktualisieren und die Runde bis zum Ende einschließlich Neustart prüfen.
- Das alte Lesezeichen `/arena/` führt zur Drone-Harvest-Spielkarte.

## Inhalte

- **Katzenhai** verwendet den Winterhafen, Mio, Lampi und weitere Spielgrafiken aus 0.1.20. Der Trailer und die vier Screenshots stammen aus dieser Version.
- **Drone Harvest** zeigt die Kratersteppe, die Kabine und das Logo aus dem Spiel. Die Galerie zeigt die Android-Ansicht und die zugehörigen Menüaufnahmen vom Dezember 2026.
- **PureRecord** verwendet sechs offizielle Store-Ansichten der Version 1.1.0. Die klickbare Vorschau unter `purerecord/` zeigt die Bedienung ohne Zugriff auf Mikrofon, Dateien oder Bildschirm. Für Polnisch und Russisch erscheinen die Bildschirmfotos auf Englisch.
- Bestehende Archivclips sind über die datierten Beiträge erreichbar. Videos werden erst beim Öffnen geladen.
- Die Schriftlizenzen für Manrope und Londrina Solid liegen in `fonts/`. Die Datenschutzhinweise der drei Projekte haben eigene GitHub-Pages-Adressen. Die Datei `app-ads.txt` bleibt im Hauptverzeichnis.
