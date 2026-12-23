<p align="center"><img src="assets/logo.svg" width="96" alt="Claski-Logo"></p>

<h1 align="center">Claski</h1>

<p align="center"><b>Der richtige Claude-Skill. Sofort gefunden.</b><br>
Skills, Plugins, Mods und Themes für Claude im Überblick: wofür jeder gut ist, die Idee dahinter, wie du ihn sicher einrichtest.</p>

<p align="center"><a href="https://iamflovo.github.io/claski/"><b>→ Claski öffnen</b></a></p>

<p align="center">
  <img src="assets/screenshots/iphone-start-hell.png" width="220" alt="Claski auf dem iPhone, Startseite hell">
  <img src="assets/screenshots/iphone-detail.png" width="220" alt="Detailseite eines Skills">
  <img src="assets/screenshots/iphone-karte.png" width="220" alt="Karte mit Verbindungen">
</p>

<p align="center"><img src="assets/screenshots/desktop-karte.png" width="720" alt="Karte am Desktop"></p>

## Was Claski kann

- **Entdecken:** Titelkarte zu Neuheiten, Regale „Frisch eingetroffen“, „Am beliebtesten“ und „Im Kommen“, Routen und alle Bereiche als Kacheln
- **Skills:** durchsuchbare Liste mit Filtern nach Bereich, Neu, Aufsteiger, Top und „Ohne Terminal“
- **Karte:** Nachtatlas mit leuchtenden Bereichen; Linien zeigen, welche Skills zusammen genutzt werden. Antippen zeigt alle Partner, Routen erscheinen als Pfad
- **Routen:** empfohlene Reihenfolgen für ein Ziel, zum Beispiel „Onlineshop & Marketing“ oder „Claude Code aufpimpen“
- **Finder:** zwei Fragen, drei passende Vorschläge
- **Detailseite** mit den Reitern *Was es kann*, *Idee*, *Einrichten* und *Prüfung*, inklusive Befehlen zum Kopieren und „Passt gut zu“ mit passenden Partnern
- **Mods & Themes:** eigener Bereich für Claude-Code-Mods und Desktop-Themes
- Merkliste, helles und dunkles Design, auf dem iPhone wie eine App bedienbar und auf den Homescreen legbar

Die ganze App ist **eine einzige HTML-Datei** ohne externe Abhängigkeiten. Schriften, Logo und Daten sind eingebettet, es werden keine Daten an Server gesendet. Die Merkliste liegt nur im Browser.

## Schnellstart

```bash
npm run build      # prüft die Daten und baut dist/index.html
npm run serve      # lokal ansehen unter http://localhost:8080
```

Benötigt wird nur Node.js ab Version 20. Es gibt keine Pakete zu installieren.

## Veröffentlichung

Jeder Push auf `main` baut die Seite, legt sie in den Zweig `gh-pages` und veröffentlicht sie unter **https://iamflovo.github.io/claski/**. Für einen eigenen Fork: unter **Settings → Pages** als Quelle den Zweig `gh-pages` wählen.

| Workflow | Was er tut |
|---|---|
| `pages.yml` | baut die Seite mit App-Manifest und Icons und legt sie in den Zweig `gh-pages` |
| `validate.yml` | prüft bei jedem Pull Request, ob die Daten gültig sind |
| `refresh.yml` | aktualisiert montags Sterne, Zuwächse und Signale und veröffentlicht die Seite neu |

`refresh.yml` schreibt die neuen Sterne direkt nach `main` und baut die Seite gleich neu. Du kannst ihn unter **Actions → Sterne aktualisieren → Run workflow** auch von Hand starten.

## Daten pflegen

| Datei | Inhalt |
|---|---|
| `data/skills.json` | alle Einträge |
| `data/routes.json` | die Routen |
| `data/skills.json` → `passt` | Paare, die gut zusammenpassen, jeweils mit Begründung |
| `data/verlauf.json` | Sterne-Verlauf der letzten 45 Tage, automatisch gepflegt |
| `data/skills.json` → `warnung` | Sicherheitshinweis auf der Startseite, läuft am Datum `bis` ab |
| `data/schema.json` | Pflichtfelder und erlaubte Werte |

Einen Eintrag hinzufügen: Eintrag ergänzen, `npm run build` ausführen. Die Regeln stehen in [CONTRIBUTING.md](CONTRIBUTING.md). Vorschläge gehen auch über ein Issue mit der Vorlage *Skill vorschlagen*.

## Wie verlässlich sind die Angaben?

Jeder Eintrag ist gekennzeichnet: **README gelesen** (mit Datum) oder **nur Rangliste**. Letztere stammen aus Ranglisten und Verzeichnissen und wurden nicht selbst nachgelesen; seit Version 1.4.0 gibt es davon keine mehr. „README gelesen“ heißt nicht, dass der Code geprüft oder getestet wurde. Beispielanfragen sind Vorschläge, keine Zitate. Sterne und Zuwächse sind Momentaufnahmen.

> **Sicherheit:** Skills, Plugins und Mods können Befehle auf deinem Rechner ausführen. Mods laufen mit deinen Rechten. Lies den Code, bevor du etwas installierst. Im Dezember 2026 standen in den Ranglisten von skills.sh Tausende gefälschte Skills mit Schadsoftware ([Meldung von Vercel](https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh)): Installiere nur über den genauen Projektnamen, nie nach Rangliste.

## Aufbau

```
data/          Inhalte (JSON)
src/           Oberfläche: index.html, style.css, app.js (ohne Framework)
scripts/       validate.mjs, build.mjs, refresh-stars.mjs
assets/        Logo, Favicon, App-Icons, Schriften, Vorschaubild, Screenshots
.github/       Workflows, Issue- und Pull-Request-Vorlagen
```

## Logo

Das Icon (ein C mit Funken) liegt als `assets/logo.svg`. In `assets/brand/` liegen der Schriftzug hell und dunkel sowie App-Icons in 512, 192, 180 und 32 Pixeln.

## Lizenzen

Code: MIT, siehe [LICENSE](LICENSE). Schriften: Bricolage Grotesque und IBM Plex Mono unter der SIL Open Font License 1.1 (Lizenztexte in `assets/fonts/`). Die verlinkten Skills, Plugins und Mods haben eigene Lizenzen und sind nicht Teil dieses Repositorys.

*Inoffizielles Projekt, nicht von Anthropic. „Claude“ ist eine Marke von Anthropic.*
