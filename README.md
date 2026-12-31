# companion-module-wackervt-jingleplayer

**Deutsch** · [English below](#english)

Bitfocus-Companion-Modul für den **Wacker-VT Jingle Player** (Modulversion 0.2.1).

## Installation
1. Auf der Release-Seite die Datei `companion-module-wackervt-jingleplayer_vX.Y.Z.tgz` herunterladen: https://github.com/Wacker-VT/companion-module-wackervt-jingleplayer/releases/latest (die Prüfsumme steht in `SHA256SUMS.txt`).
2. In Companion: **Modules → Import module package** und die `.tgz` auswählen.
3. **Connections → Add connection → „Wacker-VT: Jingle Player“**, die **IP-Adresse des Rechners mit dem Player** eintragen, Port **61012** (Standard).

Das Modul ist (noch) nicht im offiziellen Bitfocus-Verzeichnis; die Installation erfolgt über das Paket.

## Funktionen
- Verbindung per TCP, Tasten werden automatisch erkannt.
- Presets für jede Taste (nach Bank), Panic, Stop all jingles, Master-Lautstärke, Bankwechsel, Listen-Player.
- Aktionen, Rückmeldungen (Feedbacks) und Variablen: siehe `companion/HELP.md`.

## Kompatibilität
Modul 0.2.1 passt zum Jingle Player ab **0.11.0**; Gegenstück ist die öffentliche Player-Version (GPLv3, mit ASIO®-Ausgabe): https://github.com/Wacker-VT/Wacker-VT-Jingleplayer. Gebaut gegen Companion 5.1, Modul-API 2.2 (`@companion-module/base` 2.0.4), Node 22. Eine Mindestversion von Companion wird nicht vorgeschrieben.

## Selbst bauen
```
yarn install
yarn package
```

## Lizenz und Haftung
Dieses Modul steht unter der **MIT-Lizenz** (Datei `LICENSE`). Der Jingle Player selbst ist ein eigenes Programm unter der **GPLv3**; das Modul spricht nur per TCP mit ihm.
Die Software ist kostenlos und befindet sich in Entwicklung. Sie ist nicht für sicherheitskritische Anwendungen vorgesehen. Bitte vor jedem Einsatz ausführlich testen. Die Haftung ist auf Vorsatz und grobe Fahrlässigkeit sowie auf Schäden an Leben, Körper und Gesundheit und auf zwingende gesetzliche Fälle beschränkt. Für die abgespielten Inhalte, auch urheberrechtlich (zum Beispiel GEMA-pflichtige Musik), sind die Nutzer selbst verantwortlich. Es werden keine Audioinhalte Dritter mitgeliefert.
Lizenzen der Abhängigkeiten: `THIRD-PARTY-LICENSES.txt` (beim Release erzeugt, liegt dem Release bei).

<img src="https://raw.githubusercontent.com/Wacker-VT/Wacker-VT-Jingleplayer/main/assets/asio-compatible-logo.png" alt="ASIO Compatible" width="70"/>

ASIO is a registered trademark of Steinberg Media Technologies GmbH.

Wartung: Stefan Wacker, stefan@wacker-vt.de · Hersteller: Wacker-VT

---

## English

Bitfocus Companion module for the **Wacker-VT Jingle Player** (module version 0.2.1).

### Installation
1. Download `companion-module-wackervt-jingleplayer_vX.Y.Z.tgz` from the latest release: https://github.com/Wacker-VT/companion-module-wackervt-jingleplayer/releases/latest (checksum in `SHA256SUMS.txt`).
2. In Companion: **Modules → Import module package** and select the `.tgz`.
3. **Connections → Add connection → "Wacker-VT: Jingle Player"**, enter the **IP address of the computer running the player**, port **61012** (default).

The module is not (yet) in the official Bitfocus directory; install it from the package.

### Features
- TCP connection, buttons are discovered automatically.
- Presets for every button (by bank), panic, stop all jingles, master volume, bank switching, list player.
- Actions, feedbacks and variables: see `companion/HELP.md`.

### Compatibility
Module 0.2.1 fits Jingle Player **0.11.0 or newer**; the intended counterpart is the public player release (GPLv3, with ASIO® output): https://github.com/Wacker-VT/Wacker-VT-Jingleplayer. Built against Companion 5.1, module API 2.2 (`@companion-module/base` 2.0.4), Node 22. No minimum Companion version is required.

### Build
```
yarn install
yarn package
```

### License and liability
This module is licensed under the **MIT License** (file `LICENSE`). The Jingle Player itself is a separate program under the **GPLv3**; the module only talks to it over TCP.
The software is free of charge and still in development. It is not intended for safety-critical use. Please test thoroughly before every use. Liability is limited to intent and gross negligence, to injury to life, body or health, and to cases required by mandatory law. Users are responsible for the content they play, including copyright (for example music subject to licensing fees). No third-party audio content is included.
Licenses of dependencies: `THIRD-PARTY-LICENSES.txt` (generated at release time, attached to the release).

<img src="https://raw.githubusercontent.com/Wacker-VT/Wacker-VT-Jingleplayer/main/assets/asio-compatible-logo.png" alt="ASIO Compatible" width="70"/>

ASIO is a registered trademark of Steinberg Media Technologies GmbH.

Maintainer: Stefan Wacker, stefan@wacker-vt.de · Manufacturer: Wacker-VT
