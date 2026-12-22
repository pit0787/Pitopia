# Mirror (Arbeitstitel)

Rollenspiel für das Handy im Querformat, läuft im Browser. Stand: erste spielbare Version vom 21.12.2026 mit Haus, Hütte, Dorf, Winterlandschaft und Frostwolf.

## Starten

Das Spiel braucht einen kleinen Webserver, ein Doppelklick auf `index.html` reicht nicht:

```
cd rpg
python3 -m http.server 8123
```

Danach http://localhost:8123 öffnen. Es gibt keinen Build-Schritt.

## Aufbau

- `index.html`, `css/`, `js/`: das Spiel. Name und Spielwerte stehen in `js/data.js`.
- `werkzeug/`: Hilfsskripte und Browser-Tests, für das Spielen nicht nötig.
- `LIZENZEN.txt`: Lizenzen der verwendeten Bibliotheken und Effekte.

Der Spielstand wird im Browser des Geräts gespeichert.
