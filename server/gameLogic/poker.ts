import { Card, Player, PokerGameState } from "./types";
import { Deck } from "./deck";

export enum HandRank {
  HighCard = 0,
  OnePair = 1,
  TwoPair = 2,
  ThreeOfAKind = 3,
  Straight = 4,
  Flush = 5,
  FullHouse = 6,
  FourOfAKind = 7,
  StraightFlush = 8,
  RoyalFlush = 9,
}

export interface Hand {
  rank: HandRank;
  name: string;
  kickers: number[];
}

export class PokerGame {
  private gameState: PokerGameState;
  private deck: Deck;

  constructor(players: Player[], rules: Record<string, boolean | string> = {}) {
    this.deck = new Deck(2);
    this.gameState = {
      gameType: "poker",
      players,
      currentPlayerIndex: 0,
      status: "setup",
      rules,
      deck: this.deck.drawCards(0),
      playerHands: new Map(),
      communityCards: [],
      pot: 0,
      bets: new Map(),
      currentBet: 0,
      round: "preflop",
      foldedPlayers: new Set(),
    };

    players.forEach((p) => {
      this.gameState.playerHands.set(p.id, []);
      this.gameState.bets.set(p.id, 0);
    });
  }

  startGame(): void {
    this.gameState.status = "playing";
    this.dealHoleCards();
  }

  private dealHoleCards(): void {
    for (const player of this.gameState.players) {
      const cards = this.deck.drawCards(2);
      this.gameState.playerHands.set(player.id, cards);
    }
    this.gameState.round = "preflop";
  }

  getHandStrength(playerId: number): { rank: HandRank; name: string } {
    const holeCards = this.gameState.playerHands.get(playerId) || [];
    const allCards = [...holeCards, ...this.gameState.communityCards];

    if (allCards.length < 5) {
      return { rank: HandRank.HighCard, name: "High Card" };
    }

    const hand = this.evaluateHand(allCards.slice(0, 5));
    return { rank: hand.rank, name: hand.name };
  }

  private evaluateHand(cards: Card[]): Hand {
    const sorted = this.sortCardsByValue(cards);

    if (this.isRoyalFlush(sorted)) {
      return { rank: HandRank.RoyalFlush, name: "Royal Flush", kickers: [] };
    }
    if (this.isStraightFlush(sorted)) {
      return { rank: HandRank.StraightFlush, name: "Straight Flush", kickers: [] };
    }
    if (this.isFourOfAKind(sorted)) {
      return { rank: HandRank.FourOfAKind, name: "Four of a Kind", kickers: [] };
    }
    if (this.isFullHouse(sorted)) {
      return { rank: HandRank.FullHouse, name: "Full House", kickers: [] };
    }
    if (this.isFlush(sorted)) {
      return { rank: HandRank.Flush, name: "Flush", kickers: [] };
    }
    if (this.isStraight(sorted)) {
      return { rank: HandRank.Straight, name: "Straight", kickers: [] };
    }
    if (this.isThreeOfAKind(sorted)) {
      return { rank: HandRank.ThreeOfAKind, name: "Three of a Kind", kickers: [] };
    }
    if (this.isTwoPair(sorted)) {
      return { rank: HandRank.TwoPair, name: "Two Pair", kickers: [] };
    }
    if (this.isOnePair(sorted)) {
      return { rank: HandRank.OnePair, name: "One Pair", kickers: [] };
    }

    return { rank: HandRank.HighCard, name: "High Card", kickers: [] };
  }

  private sortCardsByValue(cards: Card[]): Card[] {
    const rankValues: Record<string, number> = {
      A: 14,
      K: 13,
      Q: 12,
      J: 11,
      "10": 10,
      "9": 9,
      "8": 8,
      "7": 7,
      "6": 6,
      "5": 5,
      "4": 4,
      "3": 3,
      "2": 2,
    };

    return [...cards].sort((a, b) => rankValues[b.rank] - rankValues[a.rank]);
  }

  private isRoyalFlush(cards: Card[]): boolean {
    return this.isStraightFlush(cards) && cards[0].rank === "A";
  }

  private isStraightFlush(cards: Card[]): boolean {
    return this.isFlush(cards) && this.isStraight(cards);
  }

  private isFourOfAKind(cards: Card[]): boolean {
    const ranks = cards.map((c) => c.rank);
    return ranks.filter((r) => ranks.filter((x) => x === r).length === 4).length > 0;
  }

  private isFullHouse(cards: Card[]): boolean {
    const ranks = cards.map((c) => c.rank);
    const hasThree = ranks.some((r) => ranks.filter((x) => x === r).length === 3);
    const hasTwo = ranks.some((r) => ranks.filter((x) => x === r).length === 2);
    return hasThree && hasTwo;
  }

  private isFlush(cards: Card[]): boolean {
    const suits = cards.map((c) => c.suit);
    return suits.every((s) => s === suits[0]);
  }

  private isStraight(cards: Card[]): boolean {
    const rankValues: Record<string, number> = {
      A: 14,
      K: 13,
      Q: 12,
      J: 11,
      "10": 10,
      "9": 9,
      "8": 8,
      "7": 7,
      "6": 6,
      "5": 5,
      "4": 4,
      "3": 3,
      "2": 2,
    };

    const values = cards.map((c) => rankValues[c.rank]).sort((a, b) => b - a);
    for (let i = 0; i < values.length - 1; i++) {
      if (values[i] - values[i + 1] !== 1) return false;
    }
    return true;
  }

  private isThreeOfAKind(cards: Card[]): boolean {
    const ranks = cards.map((c) => c.rank);
    return ranks.some((r) => ranks.filter((x) => x === r).length === 3);
  }

  private isTwoPair(cards: Card[]): boolean {
    const ranks = cards.map((c) => c.rank);
    const pairs = ranks.filter((r) => ranks.filter((x) => x === r).length === 2);
    return new Set(pairs).size === 2;
  }

  private isOnePair(cards: Card[]): boolean {
    const ranks = cards.map((c) => c.rank);
    return ranks.some((r) => ranks.filter((x) => x === r).length === 2);
  }

  playerAction(playerId: number, action: "fold" | "check" | "call" | "raise" | "allIn", amount?: number): void {
    const player = this.gameState.players.find((p) => p.id === playerId);
    if (!player) return;

    switch (action) {
      case "fold":
        this.gameState.foldedPlayers.add(playerId);
        break;
      case "check":
        // No action needed
        break;
      case "call":
        const currentBet = this.gameState.bets.get(playerId) || 0;
        this.gameState.bets.set(playerId, this.gameState.currentBet);
        this.gameState.pot += this.gameState.currentBet - currentBet;
        break;
      case "raise":
        if (amount) {
          this.gameState.bets.set(playerId, amount);
          this.gameState.currentBet = amount;
          this.gameState.pot += amount - (this.gameState.bets.get(playerId) || 0);
        }
        break;
      case "allIn":
        // All remaining chips go in
        break;
    }

    this.nextPlayer();
  }

  private nextPlayer(): void {
    let nextIndex = (this.gameState.currentPlayerIndex + 1) % this.gameState.players.length;
    while (this.gameState.foldedPlayers.has(this.gameState.players[nextIndex].id)) {
      nextIndex = (nextIndex + 1) % this.gameState.players.length;
    }
    this.gameState.currentPlayerIndex = nextIndex;
  }

  advanceRound(): void {
    switch (this.gameState.round) {
      case "preflop":
        this.gameState.communityCards = this.deck.drawCards(3);
        this.gameState.round = "flop";
        break;
      case "flop":
        this.gameState.communityCards.push(...this.deck.drawCards(1));
        this.gameState.round = "turn";
        break;
      case "turn":
        this.gameState.communityCards.push(...this.deck.drawCards(1));
        this.gameState.round = "river";
        break;
      case "river":
        this.gameState.round = "showdown";
        break;
    }
  }

  getGameState(): PokerGameState {
    return this.gameState;
  }
}
