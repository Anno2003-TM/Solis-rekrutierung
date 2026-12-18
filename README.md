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
