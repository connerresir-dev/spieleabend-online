import { Card, UNOCard } from "./types";

export class Deck {
  private cards: Card[] = [];

  constructor(numDecks: number = 1) {
    this.createDeck(numDecks);
  }

  private createDeck(numDecks: number): void {
    const suits: Array<"hearts" | "diamonds" | "clubs" | "spades"> = ["hearts", "diamonds", "clubs", "spades"];
    const ranks: Array<"2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A"> = [
      "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A",
    ];

    for (let d = 0; d < numDecks; d++) {
      for (const suit of suits) {
        for (const rank of ranks) {
          this.cards.push({ suit, rank });
        }
      }
    }
    this.shuffle();
  }

  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  drawCard(): Card | undefined {
    return this.cards.pop();
  }

  drawCards(count: number): Card[] {
    const drawn: Card[] = [];
    for (let i = 0; i < count; i++) {
      const card = this.drawCard();
      if (card) drawn.push(card);
    }
    return drawn;
  }

  cardsRemaining(): number {
    return this.cards.length;
  }

  reset(numDecks: number = 1): void {
    this.cards = [];
    this.createDeck(numDecks);
  }
}

export class UNODeck {
  private cards: UNOCard[] = [];

  constructor() {
    this.createDeck();
  }

  private createDeck(): void {
    const colors: Array<"red" | "yellow" | "green" | "blue"> = ["red", "yellow", "green", "blue"];
    const numbers: Array<"0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"> = [
      "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
    ];
    const actionCards: Array<"skip" | "reverse" | "draw2"> = ["skip", "reverse", "draw2"];

    // Number cards (0-9): 1x of 0, 2x of 1-9 per color
    for (const color of colors) {
      this.cards.push({ color, value: "0" });
      for (const num of numbers.slice(1)) {
        this.cards.push({ color, value: num });
        this.cards.push({ color, value: num });
      }

      // Action cards: 2x per color
      for (const action of actionCards) {
        this.cards.push({ color, value: action });
        this.cards.push({ color, value: action });
      }
    }

    // Wild cards: 4x wild, 4x wild draw4
    for (let i = 0; i < 4; i++) {
      this.cards.push({ color: "wild", value: "wild" });
      this.cards.push({ color: "wild", value: "draw4" });
    }

    this.shuffle();
  }

  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  drawCard(): UNOCard | undefined {
    return this.cards.pop();
  }

  drawCards(count: number): UNOCard[] {
    const drawn: UNOCard[] = [];
    for (let i = 0; i < count; i++) {
      const card = this.drawCard();
      if (card) drawn.push(card);
    }
    return drawn;
  }

  cardsRemaining(): number {
    return this.cards.length;
  }

  reset(): void {
    this.cards = [];
    this.createDeck();
  }
}

export function getCardValue(rank: string): number {
  switch (rank) {
    case "A":
      return 11;
    case "K":
    case "Q":
    case "J":
      return 10;
    default:
      return parseInt(rank, 10);
  }
}

export function getCardPoints(rank: string): number {
  switch (rank) {
    case "A":
      return 11;
    case "K":
    case "Q":
    case "J":
      return 10;
    default:
      return parseInt(rank, 10);
  }
}
