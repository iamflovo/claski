# Mitmachen

Die Karte lebt von den Daten in `data/skills.json`. Einen Skill hinzufügen heißt, einen Eintrag zu ergänzen.

## Regeln für Einträge

1. **Nur, was du gelesen hast.** Setze `status` auf `gelesen` und trage in `gelesen` das Datum ein, an dem du die README geöffnet hast. Stammt etwas nur aus einer Rangliste, nimm `rangliste` und `gelesen: null`. Trage in `aufgenommen` das Datum ein, an dem der Eintrag dazukam. `signale` und `wachstum` bleiben leer (`[]` und `null`), die berechnet `npm run refresh`.
2. **Eigene Worte.** `kurz`, `idee` und `erklaerung` schreibst du selbst. Keine Textblöcke aus der README kopieren.
3. **Beispielanfragen sind Vorschläge.** Das Feld `beispiel` ist dein Vorschlag, kein Zitat. Ist unklar, wie man den Skill anspricht, lass es `null`.
4. **Zahlen mit Datum.** `stars` ist in Tausend (8,9k = `8.9`), unter 1000 mit drei Nachkommastellen. Unbekannt = `null`. Die Sterne werden wöchentlich automatisch aktualisiert.
5. **Fokus.** Nur echte Skills, Plugins, Mods, Themes und Sammlungen bekommen `fokus: true`. Reine Werkzeuge, archivierte Projekte und Unklares bekommen `fokus: false` und einen `grund`.
6. **Vorsicht nennen.** Braucht der Skill API-Schlüssel, führt er Code aus oder gibt es Lizenz-Besonderheiten, schreibe es in `hinweise` und `mehr`.

## Ablauf

```bash
npm run build      # prüft die Daten und baut dist/index.html
npm run serve      # ansehen unter http://localhost:8080
```

Öffne die Seite im Browser. Schlägt die Prüfung fehl, nennt sie Eintrag und Feld.

## Felder

Die Pflichtfelder und erlaubten Werte stehen in `data/schema.json`. Zwecke: mods, marketing, social, texte, design, video, visual, recherche, office, dev, security, skills, extra. Der erste Zweck bestimmt die Insel auf der Karte und das Icon. Erlaubte Typen: skill, sammlung, plugin, werkzeug, mod, theme.

## Routen

`data/routes.json` enthält Abfolgen von Skills mit einem Satz, warum der Schritt an dieser Stelle steht. Jede `skill`-ID muss in `skills.json` existieren.
