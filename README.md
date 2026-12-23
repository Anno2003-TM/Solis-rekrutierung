# [SOLX] Solis – Rekrutierungs-Tool

Web-Tool für die Rekrutierer des WoT-Clans [SOLX] Solis (EU).

- **Spieler prüfen:** bis zu 100 Namen auf einmal gegen unsere Anforderungen (DPG auf T10-Meta-Panzern, Siegrate, Aktivität, Spielsprache Deutsch, clanlos oder Clan inaktiv)
- **Clans durchsuchen:** Aktivität fremder Clans prüfen, Mitglieder inaktiver Clans checken
- **Gemeinsame Kandidatenliste:** Status, wer hat angeschrieben, Notizen (Supabase)
- **Nachrichten-Vorlagen** zum Anschreiben

## Einrichtung
1. `supabase-setup.sql` im Supabase SQL Editor ausführen (vorher den Clan-Schlüssel eintragen).
2. In `index.html` oben im Script `CFG` ausfüllen: Wargaming Application-ID, Supabase Project URL, anon key.
3. Jeder Rekrutierer trägt in „Einstellungen“ seinen WoT-Namen und den Clan-Schlüssel ein.

Daten: offizielle Wargaming-API (api.worldoftanks.eu).

## Aufbau der Seite

- `index.html`: nur das HTML-Gerüst
- `app.js`: die ganze Seitenlogik. Nach Änderungen die Versionsnummer in `<script src="app.js?v=...">` in index.html hochsetzen, sonst laden Browser die alte Datei aus dem Cache.
- `solis.css`: Design (gleiches Prinzip mit `?v=`)

## Wie der Scout deutsche Clans erkennt

Die Regeln stehen in `scout/german.mjs`. Der Text (Name, Motto, Beschreibung) entscheidet zuerst, dazu kommt die Sprache, die der Clan im Wargaming-Clanportal eingestellt hat („Wir sprechen“). Ein bekannter Clan fällt nur raus, wenn das Portal kein Deutsch nennt und der Text nicht überwiegend deutsch ist. Pro Lauf werden bis zu 3.000 Clans im Portal nachgeschlagen und in `data/clan-langs.json` gemerkt.

## Gemeinsame Clan-Anforderungen

`supabase-clan-requirements.sql` einmal im SQL Editor des bestehenden Projekts ausführen. Die Migration ändert weder Kandidaten noch das Clan-Passwort. Startwert 2.500 T10-DPG. In **Einstellungen → Clan-Anforderungen** werden Änderungen ausdrücklich für alle gespeichert; gleichzeitige Änderungen werden erkannt. Der bestehende Clan-Schlüssel berechtigt zum Lesen und Speichern, der eingegebene WoT-Name ist keine separate Authentifizierung. Der Scout liest ausschließlich öffentliche numerische Suchgrenzen ohne Clan-Passwort. Gelockerte Suchgrenzen werden nach dem nächsten vollständigen Lauf wirksam; weiterhin gelten technische Vorfilter des Scouts (z. B. Mindest-Gefechte gesamt und Gesamt-DPG).

## Seiten-Test

Bei jeder Änderung an `index.html`, `*.js` oder `*.css` läuft der GitHub-Workflow
„Seiten-Test“ (`.github/workflows/page-test.yml`). Er lädt die Seite mit Testdaten,
klickt alle Reiter durch und schlägt bei JavaScript-Fehlern fehl. Lokal:
`python3 -m http.server 8765` und dann `node tests/smoke.cjs`.

## Reihenfolge der SQL-Dateien

Bei einer Neueinrichtung: `supabase-setup.sql`, `supabase-recruitment-workflow.sql`,
`supabase-membership-sync.sql`, `supabase-clan-requirements.sql`. Wird
`supabase-recruitment-workflow.sql` später noch einmal ausgeführt, danach auch
`supabase-membership-sync.sql` erneut ausführen, weil beide dieselbe Schutzfunktion anlegen.
