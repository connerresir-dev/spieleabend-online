import { UNOCard, Player, UNOGameState } from "./types";
import { UNODeck } from "./deck";

export class UNOGame {
  private gameState: UNOGameState;
  private deck: UNODeck;

  constructor(players: Player[], rules: Record<string, boolean | string> = {}) {
    this.deck = new UNODeck();
    this.gameState = {
      gameType: "uno",
      players,
      currentPlayerIndex: 0,
      status: "setup",
      rules,
      deck: [],
      discardPile: [],
      playerHands: new Map(),
      drawPending: 0,
      direction: "clockwise",
    };

    players.forEach((p) => {
      this.gameState.playerHands.set(p.id, []);
    });
  }

  startGame(): void {
    this.gameState.status = "playing";

    // Deal 7 cards to each player
    for (const player of this.gameState.players) {
      const cards = this.deck.drawCards(7);
      this.gameState.playerHands.set(player.id, cards);
    }

    // Start with a card from the deck
    let startCard = this.deck.drawCard();
    while (startCard && startCard.color === "wild") {
      this.gameState.deck.push(startCard);
      this.deck.shuffle();
      startCard = this.deck.drawCard();
    }

    if (startCard) {
      this.gameState.discardPile.push(startCard);
      if (startCard.color !== "wild") {
        this.gameState.currentColor = startCard.color;
      }
    }
  }

  playCard(playerId: number, card: UNOCard, chosenColor?: string): boolean {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand) return false;

    const cardIndex = hand.findIndex((c) => c.color === card.color && c.value === card.value);
    if (cardIndex === -1) return false;

    // Check if card is playable
    if (!this.isPlayable(card)) return false;

    // Remove card from hand
    hand.splice(cardIndex, 1);

    // Add to discard pile
    this.gameState.discardPile.push(card);

    // Handle card effects
    this.handleCardEffect(card, chosenColor);

    // Check for UNO
    if (hand.length === 1) {
      // Player should call UNO
    }

    // Check for win
    if (hand.length === 0) {
      this.gameState.status = "finished";
      this.gameState.winner = this.gameState.players.find((p) => p.id === playerId);
    } else {
      this.nextPlayer();
    }

    return true;
  }

  private isPlayable(card: UNOCard): boolean {
    const topCard = this.gameState.discardPile[this.gameState.discardPile.length - 1];
    if (!topCard) return true;

    if (card.color === "wild") return true;
    if (card.color === topCard.color) return true;
    if (card.value === topCard.value) return true;

    return false;
  }

  private handleCardEffect(card: UNOCard, chosenColor?: string): void {
    switch (card.value) {
      case "skip":
        this.nextPlayer();
        break;
      case "reverse":
        this.gameState.direction = this.gameState.direction === "clockwise" ? "counterclockwise" : "clockwise";
        break;
      case "draw2":
        this.gameState.drawPending += 2;
        this.nextPlayer();
        break;
      case "wild":
        if (chosenColor) {
          this.gameState.currentColor = chosenColor;
        }
        break;
      case "draw4":
        this.gameState.drawPending += 4;
        if (chosenColor) {
          this.gameState.currentColor = chosenColor;
        }
        this.nextPlayer();
        break;
    }
  }

  drawCard(playerId: number): void {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand) return;

    const drawCount = this.gameState.drawPending > 0 ? this.gameState.drawPending : 1;
    const drawnCards = this.deck.drawCards(drawCount);
    hand.push(...drawnCards);

    this.gameState.drawPending = 0;
    this.nextPlayer();
  }

  private nextPlayer(): void {
    if (this.gameState.direction === "clockwise") {
      this.gameState.currentPlayerIndex = (this.gameState.currentPlayerIndex + 1) % this.gameState.players.length;
    } else {
      this.gameState.currentPlayerIndex =
        (this.gameState.currentPlayerIndex - 1 + this.gameState.players.length) % this.gameState.players.length;
    }
  }

  getPlayableCards(playerId: number): UNOCard[] {
    const hand = this.gameState.playerHands.get(playerId) || [];
    return hand.filter((card) => this.isPlayable(card));
  }

  getPlayerHand(playerId: number): UNOCard[] {
    return this.gameState.playerHands.get(playerId) || [];
  }

  getGameState(): UNOGameState {
    return this.gameState;
  }
}
