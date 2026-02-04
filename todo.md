# Spieleabend Online - TODO

## Phase 1: Datenbankschema & Spielelogik-Kern
- [x] Datenbankschema für Räume, Spieler, Spielsitzungen, Statistiken
- [x] Spielelogik-Kern für alle fünf Spiele (Bullshit, Schwimmen, Blackjack, Poker, UNO)
- [x] Regel-Management-System (Basis- und Hausregeln)
- [x] Benutzer-Authentifizierung und Raum-Zugriffskontrolle

## Phase 2: WebSocket-Infrastruktur
- [x] Socket.IO-Integration für Echtzeit-Kommunikation
- [x] Spielzug-Synchronisation zwischen Clients
- [x] Verbindungsabbruch-Handling und Re-join-Funktion
- [x] Raum-Broadcasting für Spielzug-Updates

## Phase 3: Lobby & Raum-Management
- [x] Raum-Erstellung mit Einladungslinks und Codes (tRPC Backend)
- [x] Raum-Beitritt für eingeladene Spieler (tRPC Backend)
- [x] Spieler-Verwaltung (Beitritte, Abgänge, Kicks) (tRPC Backend)
- [x] Regel-Check-System mit anpassbaren Hausregeln (tRPC Backend)
- [ ] Lobby-Dashboard UI mit Spiel-Auswahl
- [ ] Regel-Konfiguration UI

## Phase 4: Spielelogik-Implementierung
- [x] Bullshit (Schummeln) - Vollständige Spiellogik
- [x] Schwimmen (31) - Vollständige Spiellogik
- [x] Blackjack - Vollständige Spiellogik mit Dealer-AI
- [x] Poker (Texas Hold'em) - Vollständige Spiellogik
- [x] UNO - Vollständige Spiellogik

## Phase 5: UI/UX & Design
- [x] Spieleabend-Design-System (warme Holztöne, weiche Schatten)
- [x] Responsive Layout für Mobile, Tablet, Desktop
- [x] Lobby-Interface
- [ ] Spiel-Boards für alle fünf Spiele
- [ ] Spieler-Handanzeige und Kartenverwaltung
- [x] Regel-Konfiguration UI

## Phase 6: Virtuelle Hilfen & Features
- [ ] Poker: Hand-Stärke-Anzeige und Stärkebalken
- [ ] Blackjack: Automatische Punktzählung und Risiko-Hinweise
- [ ] Schwimmen: Beste Punktkombination anzeigen
- [ ] UNO: Visuelle Markierung spielbarer Karten
- [ ] Spaß-Punkte-System
- [ ] Gewinn-Statistik und Leaderboard

## Phase 7: Benachrichtigungen & Extras
- [ ] Push-Benachrichtigungen für Spielzug-Wechsel
- [ ] Benachrichtigungen für Spieleinladungen
- [ ] Benachrichtigungen für wichtige Spielereignisse
- [ ] KI-Spieler-System (optional, mit Schwierigkeitsgrad)

## Phase 8: Testing & Launch-Vorbereitung
- [ ] Unit-Tests für Spielelogik
- [ ] Integration-Tests für WebSocket-Kommunikation
- [ ] E2E-Tests für Spielabläufe
- [ ] Performance-Optimierung
- [ ] Browser-Kompatibilität testen
- [ ] Sicherheits-Audit
- [ ] Deployment-Vorbereitung

## Abgeschlossene Phasen
- [x] Projekt-Initialisierung mit web-db-user Template
- [x] Anforderungsanalyse
