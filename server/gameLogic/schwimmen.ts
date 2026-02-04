import { Card, Player, SchwimmenGameState } from "./types";
import { Deck, getCardPoints } from "./deck";

export class SchwimmenGame {
  private gameState: SchwimmenGameState;
  private deck: Deck;

  constructor(players: Player[], rules: Record<string, boolean | string> = {}) {
    this.deck = new Deck(1);
    this.gameState = {
      gameType: "schwimmen",
      players,
      currentPlayerIndex: 0,
      status: "setup",
      rules,
      deck: [],
      playerHands: new Map(),
      tableCards: [],
      lives: new Map(),
      knockedPlayer: null,
    };

    players.forEach((p) => {
      this.gameState.playerHands.set(p.id, []);
      this.gameState.lives.set(p.id, 3);
    });
  }

  startGame(): void {
    this.gameState.status = "playing";

    // Deal 3 cards to each player
    for (const player of this.gameState.players) {
      const cards = this.deck.drawCards(3);
      this.gameState.playerHands.set(player.id, cards);
    }

    // Deal 3 cards to the table
    this.gameState.tableCards = this.deck.drawCards(3);
  }

  calculateScore(cards: Card[]): number {
    // Check for 31 (three cards of same suit)
    const bysuit = this.groupBySuit(cards);
    for (const suit of Object.values(bysuit)) {
      if (suit.length === 3) {
        return 31;
      }
    }

    // Check for 30.5 (three cards of same value)
    const byValue = this.groupByValue(cards);
    for (const value of Object.values(byValue)) {
      if (value.length === 3) {
        return 30.5;
      }
    }

    // Calculate best score for a suit
    let bestScore = 0;
    for (const suit of Object.values(bysuit)) {
      const score = suit.reduce((sum, card) => sum + getCardPoints(card.rank), 0);
      if (score > bestScore) {
        bestScore = score;
      }
    }

    return bestScore;
  }

  private groupBySuit(cards: Card[]): Record<string, Card[]> {
    const grouped: Record<string, Card[]> = {};
    for (const card of cards) {
      if (!grouped[card.suit]) {
        grouped[card.suit] = [];
      }
      grouped[card.suit].push(card);
    }
    return grouped;
  }

  private groupByValue(cards: Card[]): Record<string, Card[]> {
    const grouped: Record<string, Card[]> = {};
    for (const card of cards) {
      if (!grouped[card.rank]) {
        grouped[card.rank] = [];
      }
      grouped[card.rank].push(card);
    }
    return grouped;
  }

  getBestCombination(playerId: number): { score: number; description: string } {
    const hand = this.gameState.playerHands.get(playerId) || [];
    const score = this.calculateScore(hand);

    if (score === 31) {
      return { score, description: "31 Punkte!" };
    } else if (score === 30.5) {
      return { score, description: "30.5 Punkte!" };
    } else {
      return { score, description: `${score} Punkte` };
    }
  }

  playerExchangeCards(playerId: number, handCardIndices: number[], tableCardIndices: number[]): void {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand) return;

    // Exchange cards
    for (let i = 0; i < handCardIndices.length; i++) {
      const handIdx = handCardIndices[i];
      const tableIdx = tableCardIndices[i];

      if (handIdx >= 0 && handIdx < hand.length && tableIdx >= 0 && tableIdx < this.gameState.tableCards.length) {
        [hand[handIdx], this.gameState.tableCards[tableIdx]] = [
          this.gameState.tableCards[tableIdx],
          hand[handIdx],
        ];
      }
    }

    this.nextPlayer();
  }

  playerKnock(playerId: number): void {
    this.gameState.knockedPlayer = playerId;
    this.nextPlayer();
  }

  playerPass(playerId: number): void {
    this.nextPlayer();
  }

  private nextPlayer(): void {
    this.gameState.currentPlayerIndex = (this.gameState.currentPlayerIndex + 1) % this.gameState.players.length;

    // Check if we've completed a round after the knock
    if (
      this.gameState.knockedPlayer !== null &&
      this.gameState.currentPlayerIndex === this.gameState.players.findIndex((p) => p.id === this.gameState.knockedPlayer)
    ) {
      this.endRound();
    }
  }

  private endRound(): void {
    // Calculate scores for all players
    const scores: Array<{ playerId: number; score: number }> = [];

    for (const player of this.gameState.players) {
      const hand = this.gameState.playerHands.get(player.id) || [];
      const score = this.calculateScore(hand);
      scores.push({ playerId: player.id, score });
    }

    // Find player with lowest score
    const loser = scores.reduce((min, current) => (current.score < min.score ? current : min));

    // Reduce lives
    const lives = this.gameState.lives.get(loser.playerId) || 3;
    this.gameState.lives.set(loser.playerId, lives - 1);

    // Check if game is over
    const activePlayers = this.gameState.players.filter((p) => (this.gameState.lives.get(p.id) || 0) > 0);
    if (activePlayers.length === 1) {
      this.gameState.status = "finished";
      this.gameState.winner = activePlayers[0];
    } else {
      // Start new round
      this.startGame();
      this.gameState.knockedPlayer = null;
    }
  }

  getGameState(): SchwimmenGameState {
    return this.gameState;
  }

  getPlayerScore(playerId: number): number {
    const hand = this.gameState.playerHands.get(playerId) || [];
    return this.calculateScore(hand);
  }

  getPlayerLives(playerId: number): number {
    return this.gameState.lives.get(playerId) || 0;
  }
}
