import { Card, Player, BlackjackGameState } from "./types";
import { Deck, getCardValue } from "./deck";

export class BlackjackGame {
  private gameState: BlackjackGameState;
  private deck: Deck;

  constructor(players: Player[], rules: Record<string, boolean | string> = {}) {
    this.deck = new Deck(4);
    this.gameState = {
      gameType: "blackjack",
      players,
      currentPlayerIndex: 0,
      status: "setup",
      rules,
      deck: [],
      playerHands: new Map(),
      dealerHand: [],
      bets: new Map(),
      playerScores: new Map(),
      dealerScore: 0,
    };

    players.forEach((p) => {
      this.gameState.playerHands.set(p.id, []);
      this.gameState.bets.set(p.id, 0);
      this.gameState.playerScores.set(p.id, 0);
    });
  }

  startGame(bets: Map<number, number>): void {
    this.gameState.status = "playing";
    this.gameState.bets = bets;

    // Deal initial cards
    for (const player of this.gameState.players) {
      const cards = this.deck.drawCards(2);
      this.gameState.playerHands.set(player.id, cards);
      this.gameState.playerScores.set(player.id, this.calculateScore(cards));
    }

    // Deal dealer cards
    this.gameState.dealerHand = this.deck.drawCards(2);
    this.gameState.dealerScore = this.calculateScore(this.gameState.dealerHand);
  }

  calculateScore(cards: Card[]): number {
    let score = 0;
    let aces = 0;

    for (const card of cards) {
      const value = getCardValue(card.rank);
      if (card.rank === "A") aces++;
      score += value;
    }

    // Adjust for aces
    while (score > 21 && aces > 0) {
      score -= 10;
      aces--;
    }

    return score;
  }

  playerHit(playerId: number): void {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand) return;

    const newCard = this.deck.drawCard();
    if (newCard) {
      hand.push(newCard);
      const score = this.calculateScore(hand);
      this.gameState.playerScores.set(playerId, score);

      if (score > 21) {
        // Player busts
        this.playerStand(playerId);
      }
    }
  }

  playerStand(playerId: number): void {
    this.nextPlayer();
  }

  playerDouble(playerId: number): void {
    const bet = this.gameState.bets.get(playerId) || 0;
    this.gameState.bets.set(playerId, bet * 2);
    this.playerHit(playerId);
    this.playerStand(playerId);
  }

  playerSplit(playerId: number): void {
    const hand = this.gameState.playerHands.get(playerId);
    if (!hand || hand.length !== 2 || hand[0].rank !== hand[1].rank) return;

    const secondCard = hand.pop();
    if (secondCard) {
      const newCard = this.deck.drawCard();
      if (newCard) {
        hand.push(newCard);
      }

      // Create second hand
      const secondHand = [secondCard];
      const newCard2 = this.deck.drawCard();
      if (newCard2) {
        secondHand.push(newCard2);
      }

      // For simplicity, we'll just update the current hand
      // In a real implementation, we'd track multiple hands per player
      this.gameState.playerScores.set(playerId, this.calculateScore(hand));
    }
  }

  dealerPlay(): void {
    // Dealer hits on 16 or less, stands on 17 or more
    while (this.gameState.dealerScore < 17) {
      const newCard = this.deck.drawCard();
      if (newCard) {
        this.gameState.dealerHand.push(newCard);
        this.gameState.dealerScore = this.calculateScore(this.gameState.dealerHand);
      }
    }
  }

  private nextPlayer(): void {
    let nextIndex = (this.gameState.currentPlayerIndex + 1) % this.gameState.players.length;
    this.gameState.currentPlayerIndex = nextIndex;

    // If all players have finished, dealer plays
    if (nextIndex === 0) {
      this.dealerPlay();
      this.endGame();
    }
  }

  getPlayerScore(playerId: number): number {
    return this.gameState.playerScores.get(playerId) || 0;
  }

  getDealerScore(): number {
    return this.gameState.dealerScore;
  }

  getPlayerHand(playerId: number): Card[] {
    return this.gameState.playerHands.get(playerId) || [];
  }

  getDealerHand(): Card[] {
    return this.gameState.dealerHand;
  }

  getGameState(): BlackjackGameState {
    return this.gameState;
  }

  private endGame(): void {
    this.gameState.status = "finished";
    this.calculateResults();
  }

  private calculateResults(): void {
    const dealerScore = this.gameState.dealerScore;

    for (const player of this.gameState.players) {
      const playerScore = this.gameState.playerScores.get(player.id) || 0;

      if (playerScore > 21) {
        // Player busts - loses
        continue;
      } else if (dealerScore > 21) {
        // Dealer busts - player wins
        this.gameState.winner = player;
      } else if (playerScore > dealerScore) {
        // Player has higher score - wins
        this.gameState.winner = player;
      } else if (playerScore === dealerScore) {
        // Push (tie)
        continue;
      }
      // Otherwise player loses
    }
  }
}
