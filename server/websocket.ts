import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import { gameManager } from "./gameLogic/gameManager";
import { getGameRoomById, getRoomPlayers, updateGameRoom, updateGameSession } from "./db";

export interface GameSocket extends Socket {
  userId?: number;
  roomId?: number;
}

export function setupWebSocket(httpServer: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      credentials: true,
    },
  });

  // Middleware for authentication
  io.use((socket: any, next: any) => {
    const userId = socket.handshake.auth.userId;
    const roomCode = socket.handshake.auth.roomCode;

    if (!userId) {
      return next(new Error("Authentication error"));
    }

    socket.userId = userId;
    next();
  });

  io.on("connection", (socket: any) => {
    console.log(`User ${socket.userId} connected:`, socket.id);

    // Join room
    socket.on("join_room", async (data: { roomCode: string; roomId: number }) => {
      const { roomCode, roomId } = data;
      const gameSocket = socket as GameSocket;
      gameSocket.roomId = roomId;

      // Join socket.io room
      socket.join(`room_${roomId}`);

      // Broadcast player joined
      io.to(`room_${roomId}`).emit("player_joined", {
        userId: socket.userId,
        timestamp: Date.now(),
      });

      // Send current game state to the joining player
      const gameState = gameManager.getGameState(roomId);
      if (gameState) {
        socket.emit("game_state", gameState);
      }

      console.log(`User ${socket.userId} joined room ${roomId}`);
    });

    // Game action
    socket.on("game_action", async (data: { roomId: number; action: string; payload: any }) => {
      const { roomId, action, payload } = data;

      const game = gameManager.getGame(roomId);
      if (!game) {
        socket.emit("error", { message: "Game not found" });
        return;
      }

      try {
        // Execute game action based on game type
        switch (action) {
          case "play_card":
            if (game.playCard) {
              game.playCard(socket.userId, payload.card, payload.chosenColor);
            }
            break;
          case "hit":
            if (game.playerHit) {
              game.playerHit(socket.userId);
            }
            break;
          case "stand":
            if (game.playerStand) {
              game.playerStand(socket.userId);
            }
            break;
          case "fold":
            if (game.playerAction) {
              game.playerAction(socket.userId, "fold");
            }
            break;
          case "call":
            if (game.playerAction) {
              game.playerAction(socket.userId, "call");
            }
            break;
          case "raise":
            if (game.playerAction) {
              game.playerAction(socket.userId, "raise", payload.amount);
            }
            break;
          case "exchange_cards":
            if (game.playerExchangeCards) {
              game.playerExchangeCards(socket.userId, payload.handIndices, payload.tableIndices);
            }
            break;
          case "knock":
            if (game.playerKnock) {
              game.playerKnock(socket.userId);
            }
            break;
          case "call_bullshit":
            if (game.callBullshit) {
              game.callBullshit(socket.userId);
            }
            break;
          case "draw_card":
            if (game.drawCard) {
              game.drawCard(socket.userId);
            }
            break;
        }

        // Broadcast updated game state
        const updatedState = game.getGameState();
        io.to(`room_${roomId}`).emit("game_state", updatedState);

        // Check if game is finished
        if (updatedState.status === "finished") {
          io.to(`room_${roomId}`).emit("game_finished", {
            winner: updatedState.winner,
            timestamp: Date.now(),
          });

          // Update database with game result
          await updateGameRoom(roomId, { status: "finished" });
        }
      } catch (error) {
        console.error("Game action error:", error);
        socket.emit("error", { message: "Action failed" });
      }
    });

    // Start game
    socket.on("start_game", async (data: { roomId: number }) => {
      const { roomId } = data;

      try {
        gameManager.startGame(roomId);
        const gameState = gameManager.getGameState(roomId);

        io.to(`room_${roomId}`).emit("game_started", {
          gameState,
          timestamp: Date.now(),
        });

        await updateGameRoom(roomId, { status: "playing" });
      } catch (error) {
        console.error("Start game error:", error);
        socket.emit("error", { message: "Failed to start game" });
      }
    });

    // Chat message
    socket.on("chat_message", (data: { roomId: number; message: string }) => {
      const { roomId, message } = data;

      io.to(`room_${roomId}`).emit("chat_message", {
        userId: socket.userId,
        message,
        timestamp: Date.now(),
      });
    });

    // Disconnect
    socket.on("disconnect", () => {
      if (socket.roomId) {
        io.to(`room_${socket.roomId}`).emit("player_left", {
          userId: socket.userId,
          timestamp: Date.now(),
        });
      }

      console.log(`User ${socket.userId} disconnected`);
    });

  // Reconnect
  socket.on("reconnect_attempt", (data: { roomId: number; userId: number }) => {
    const gameSocket = socket as GameSocket;
    gameSocket.roomId = data.roomId;
    gameSocket.userId = data.userId;

    socket.join(`room_${data.roomId}`);

    const gameState = gameManager.getGameState(data.roomId);
    if (gameState) {
      socket.emit("game_state", gameState);
    }

    io.to(`room_${data.roomId}`).emit("player_rejoined", {
      userId: data.userId,
      timestamp: Date.now(),
    });
  });
  });

  return io;
}
