# 🎲 Spieleabend Online

Eine interaktive Web-Plattform für Kartenspiele mit Freunden in privaten Räumen. Spiele Bullshit, Schwimmen, Blackjack, Poker und UNO in Echtzeit mit Freunden!

## 🚀 Schnell starten

**⚡ [KLICK HIER: START_HERE.md](./START_HERE.md) - Nur 3 Schritte!**

Oder: [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Connerresir/spieleabend-online)

## Features

✨ **5 Kartenspiele**
- 🎭 Bullshit (Schummeln) - bis zu 10 Spieler
- 🏊 Schwimmen (31) - bis zu 9 Spieler
- 🎰 Blackjack - bis zu 8 Spieler
- ♠️ Poker (Texas Hold'em) - bis zu 8 Spieler
- 🌈 UNO - bis zu 10 Spieler

🎮 **Gameplay**
- Private Räume mit Einladungscodes
- Echtzeit-Multiplayer über WebSockets
- Anpassbare Hausregeln pro Raum
- Virtuelle Hilfen für Anfänger
- Spaß-Punkte und Statistiken

🎨 **Design**
- Spieleabend-Ästhetik mit warmen Holztönen
- Vollständig responsive (Mobile, Tablet, Desktop)
- Moderne Benutzeroberfläche
- Dunkler und heller Modus

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, TypeScript
- **Backend**: Express.js, tRPC 11, Node.js
- **Datenbank**: MySQL mit Drizzle ORM
- **Echtzeit**: Socket.IO für WebSocket-Kommunikation
- **Auth**: Manus OAuth

## Installation

### Voraussetzungen
- Node.js 18+
- pnpm (oder npm)
- MySQL-Datenbank

### Lokale Entwicklung

```bash
# Repository klonen
git clone https://github.com/Connerresir/spieleabend-online.git
cd spieleabend-online

# Dependencies installieren
pnpm install

# Umgebungsvariablen konfigurieren
cp .env.example .env.local

# Datenbank-Migrationen ausführen
pnpm db:push

# Entwicklungsserver starten
pnpm dev
```

Die App läuft dann auf `http://localhost:5173`

## Deployment

### Render.com (empfohlen)

Siehe [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md) für detaillierte Anleitung.

Kurz zusammengefasst:
1. Push zu GitHub unter `Connerresir/spieleabend-online`
2. Verbinden Sie Ihr GitHub mit Render.com
3. Erstellen Sie einen neuen Web Service
4. Konfigurieren Sie die Umgebungsvariablen
5. Deploy!

### Andere Plattformen

Die App kann auch auf folgenden Plattformen deployed werden:
- **Railway**: `railway up`
- **Vercel**: Nur Frontend (Backend benötigt Serverless-Anpassungen)
- **Heroku**: `git push heroku main`
- **Eigener Server**: `pnpm build && pnpm start`

## Spielregeln

### Bullshit (Schummeln)
Spieler legen verdeckt Karten ab und behaupten einen Wert. Wer "Bullshit" ruft, prüft die Lüge. Wer falsch liegt, nimmt den Stapel.

### Schwimmen (31)
Ziel: 31 Punkte sammeln (gleiche Farbe) oder 30,5 (gleicher Wert). Mit 3 Leben spielen - wer zuerst alle verliert, scheidet aus.

### Blackjack
Näher an 21 als der Dealer, ohne zu überschießen. Hit, Stand, Double Down, Split sind möglich.

### Poker (Texas Hold'em)
Klassisches Poker mit Blinds, Pre-Flop, Flop, Turn und River. Beste Hand gewinnt den Pot.

### UNO
Farbige Karten ablegen - Farbe auf Farbe, Zahl auf Zahl. Aktionskarten wie +2, +4, Skip und Reverse ändern das Spiel.

## Entwicklung

### Projektstruktur

```
├── client/                 # React Frontend
│   ├── src/
│   │   ├── pages/         # Seiten (Lobby, GameRoom, etc.)
│   │   ├── components/    # Wiederverwendbare Komponenten
│   │   ├── lib/           # Utilities und Hooks
│   │   └── App.tsx        # Haupt-App
│   └── index.html
├── server/                # Express Backend
│   ├── gameLogic/         # Spielelogik-Module
│   ├── routers/           # tRPC Router
│   ├── websocket.ts       # Socket.IO Setup
│   └── db.ts              # Datenbank-Queries
├── drizzle/               # Datenbank-Schema
└── shared/                # Gemeinsame Types
```

### Neue Features hinzufügen

1. **Datenbank-Schema** → `drizzle/schema.ts`
2. **Datenbank-Queries** → `server/db.ts`
3. **tRPC Procedures** → `server/routers/*.ts`
4. **Frontend-Komponenten** → `client/src/pages/` oder `client/src/components/`
5. **Tests** → `server/*.test.ts` oder `client/src/**/*.test.ts`

### Tests ausführen

```bash
# Alle Tests
pnpm test

# Mit Watch-Modus
pnpm test -- --watch

# Coverage
pnpm test -- --coverage
```

## Troubleshooting

### WebSocket-Verbindungsfehler
- Überprüfen Sie, dass Socket.IO auf dem Server läuft
- Stellen Sie sicher, dass CORS korrekt konfiguriert ist
- Überprüfen Sie die Browser-Konsole auf Fehler

### Datenbank-Fehler
- Überprüfen Sie die `DATABASE_URL` Umgebungsvariable
- Führen Sie `pnpm db:push` aus, um Migrationen zu aktualisieren
- Überprüfen Sie die Datenbank-Berechtigungen

### Authentifizierungsfehler
- Überprüfen Sie die OAuth-Konfiguration
- Stellen Sie sicher, dass alle erforderlichen Umgebungsvariablen gesetzt sind
- Löschen Sie Browser-Cookies und versuchen Sie erneut

## Lizenz

MIT

## Kontakt

Erstellt von Connerresir

---

**Viel Spaß beim Spielen! 🎉**
