// Core game types and interfaces

export type GameType = "bullshit" | "schwimmen" | "blackjack" | "poker" | "uno";

export interface Card {
  suit: "hearts" | "diamonds" | "clubs" | "spades";
  rank: "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A";
}

export interface UNOCard {
  color: "red" | "yellow" | "green" | "blue" | "wild";
  value: "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "skip" | "reverse" | "draw2" | "wild" | "draw4";
}

export interface Player {
  id: number;
  name: string;
  isAI: boolean;
  aiDifficulty?: "easy" | "medium" | "hard";
}

export interface GameState {
  gameType: GameType;
  players: Player[];
  currentPlayerIndex: number;
  status: "setup" | "playing" | "finished";
  winner?: Player;
  rules: Record<string, boolean | string>;
}

// Bullshit specific types
export interface BullshitGameState extends GameState {
  deck: Card[];
  discardPile: Card[];
  playerHands: Map<number, Card[]>;
  currentClaim: { rank: string; count: number } | null;
  challengedPlayer: number | null;
}

// Schwimmen specific types
export interface SchwimmenGameState extends GameState {
  deck: Card[];
  playerHands: Map<number, Card[]>;
  tableCards: Card[];
  lives: Map<number, number>;
  knockedPlayer: number | null;
}

// Blackjack specific types
export interface BlackjackGameState extends GameState {
  deck: Card[];
  playerHands: Map<number, Card[]>;
  dealerHand: Card[];
  bets: Map<number, number>;
  playerScores: Map<number, number>;
  dealerScore: number;
}

// Poker specific types
export interface PokerGameState extends GameState {
  deck: Card[];
  playerHands: Map<number, Card[]>;
  communityCards: Card[];
  pot: number;
  bets: Map<number, number>;
  currentBet: number;
  round: "preflop" | "flop" | "turn" | "river" | "showdown";
  foldedPlayers: Set<number>;
}

// UNO specific types
export interface UNOGameState extends GameState {
  deck: UNOCard[];
  discardPile: UNOCard[];
  playerHands: Map<number, UNOCard[]>;
  currentColor?: string;
  drawPending: number;
  direction: "clockwise" | "counterclockwise";
}

export interface GameAction {
  playerId: number;
  action: string;
  payload?: any;
  timestamp: number;
}

export interface GameResult {
  winner: Player;
  players: Array<{ player: Player; position: number; points?: number }>;
  duration: number;
}
