import { Card, Player, BullshitGameState } from "./types";
import { Deck } from "./deck";

export class BullshitGame {
  private gameState: BullshitGameState;
  private deck: Deck;

  constructor(players: Player[], rules: Record<string, boolean | string> = {}) {
    this.deck = new Deck(1);
    this.gameState = {
      gameType: "bullshit",
      players,
      currentPlayerIndex: 0,
      status: "setup",
      rules,
      deck: [],
      discardPile: [],
      playerHands: new Map(),
      currentClaim: null,
      challengedPlayer: null,
    };

    players.forEach((p) => {
      this.gameState.playerHands.set(p.id, []);
    });
  }

  startGame(): void {
    this.gameState.status = "playing";

    // Distribute all cards evenly
    const allCards = this.deck.drawCards(52);
    const cardsPerPlayer = Math.floor(allCards.length / this.gameState.players.length);

    for (let i = 0; i < this.gameState.players.length; i++) {
      const playerCards = allCards.slice(i * cardsPerPlayer, (i + 1) * cardsPerPlayer);
      this.gameState.playerHands.set(this.gameState.players[i].id, playerCards);
    }

    // Start with player 0
    this.gameState.currentPlayerIndex = 0;
  }

  playCards(playerId: number, cards: Card[], claim: { rank: string; count: number }): boolean {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand) return false;

    // Remove cards from hand
    for (const card of cards) {
      const index = hand.findIndex((c) => c.rank === card.rank && c.suit === card.suit);
      if (index !== -1) {
        hand.splice(index, 1);
      }
    }

    // Add cards to discard pile
    this.gameState.discardPile.push(...cards);

    // Set current claim
    this.gameState.currentClaim = claim;

    // Check if player has no cards left (wins)
    if (hand.length === 0) {
      this.gameState.status = "finished";
      this.gameState.winner = this.gameState.players.find((p) => p.id === playerId);
      return true;
    }

    return true;
  }

  callBullshit(challengerId: number): void {
    if (!this.gameState.currentClaim) return;

    // Check if claim is true
    const claim = this.gameState.currentClaim;
    const discardedCards = this.gameState.discardPile.slice(-claim.count);

    let truthCount = 0;
    for (const card of discardedCards) {
      if (card.rank === claim.rank) {
        truthCount++;
      }
    }

    const isTruth = truthCount === claim.count;

    if (isTruth) {
      // Challenger was wrong - they take the pile
      const challengerHand = this.gameState.playerHands.get(challengerId) || [];
      challengerHand.push(...this.gameState.discardPile);
      this.gameState.playerHands.set(challengerId, challengerHand);
    } else {
      // Player was lying - they take the pile
      const playerHand = this.gameState.playerHands.get(this.gameState.players[this.gameState.currentPlayerIndex].id) || [];
      playerHand.push(...this.gameState.discardPile);
      this.gameState.playerHands.set(this.gameState.players[this.gameState.currentPlayerIndex].id, playerHand);
    }

    // Clear discard pile and reset claim
    this.gameState.discardPile = [];
    this.gameState.currentClaim = null;

    // Check for eliminated players
    const activePlayers = this.gameState.players.filter((p) => {
      const hand = this.gameState.playerHands.get(p.id);
      return hand && hand.length > 0;
    });

    if (activePlayers.length === 1) {
      this.gameState.status = "finished";
      this.gameState.winner = activePlayers[0];
    } else {
      // Next player's turn
      this.nextPlayer();
    }
  }

  private nextPlayer(): void {
    let nextIndex = (this.gameState.currentPlayerIndex + 1) % this.gameState.players.length;

    // Skip players with no cards
    while (nextIndex !== this.gameState.currentPlayerIndex) {
      const hand = this.gameState.playerHands.get(this.gameState.players[nextIndex].id);
      if (hand && hand.length > 0) {
        break;
      }
      nextIndex = (nextIndex + 1) % this.gameState.players.length;
    }

    this.gameState.currentPlayerIndex = nextIndex;
  }

  getPlayerHand(playerId: number): Card[] {
    return this.gameState.playerHands.get(playerId) || [];
  }

  getGameState(): BullshitGameState {
    return this.gameState;
  }

  getCurrentClaim(): { rank: string; count: number } | null {
    return this.gameState.currentClaim;
  }

  getDiscardPileSize(): number {
    return this.gameState.discardPile.length;
  }
}
