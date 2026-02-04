import { GameType, Player, GameState } from "./types";
import { PokerGame } from "./poker";
import { BlackjackGame } from "./blackjack";
import { UNOGame } from "./uno";
import { SchwimmenGame } from "./schwimmen";
import { BullshitGame } from "./bullshit";

export class GameManager {
  private games: Map<number, any> = new Map(); // roomId -> game instance

  createGame(roomId: number, gameType: GameType, players: Player[], rules: Record<string, boolean | string> = {}): void {
    let game: any;

    switch (gameType) {
      case "poker":
        game = new PokerGame(players, rules);
        break;
      case "blackjack":
        game = new BlackjackGame(players, rules);
        break;
      case "uno":
        game = new UNOGame(players, rules);
        break;
      case "schwimmen":
        game = new SchwimmenGame(players, rules);
        break;
      case "bullshit":
        game = new BullshitGame(players, rules);
        break;
      default:
        throw new Error(`Unknown game type: ${gameType}`);
    }

    this.games.set(roomId, game);
  }

  getGame(roomId: number): any {
    return this.games.get(roomId);
  }

  startGame(roomId: number): void {
    const game = this.games.get(roomId);
    if (game && game.startGame) {
      game.startGame();
    }
  }

  getGameState(roomId: number): GameState | null {
    const game = this.games.get(roomId);
    if (game && game.getGameState) {
      return game.getGameState();
    }
    return null;
  }

  removeGame(roomId: number): void {
    this.games.delete(roomId);
  }

  hasGame(roomId: number): boolean {
    return this.games.has(roomId);
  }
}

export const gameManager = new GameManager();
