import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createGameRoom,
  getGameRoomByCode,
  getGameRoomById,
  getUserGameRooms,
  updateGameRoom,
  addPlayerToRoom,
  getRoomPlayers,
  getRoomRules,
  setRoomRule,
  createGameSession,
  getPlayerStats,
  updatePlayerStats,
} from "../db";
import { gameManager } from "../gameLogic/gameManager";
import { nanoid } from "nanoid";

function generateRoomCode(): string {
  return nanoid(6).toUpperCase();
}

export const roomsRouter = router({
  createRoom: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(128),
        gameType: z.enum(["bullshit", "schwimmen", "blackjack", "poker", "uno"]),
        maxPlayers: z.number().min(2).max(10),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const code = generateRoomCode();

      await createGameRoom({
        code,
        name: input.name,
        gameType: input.gameType,
        ownerId: ctx.user.id,
        maxPlayers: input.maxPlayers,
        currentPlayers: 1,
        isPrivate: 1,
      });

      // Get the created room
      const room = await getGameRoomByCode(code);
      if (!room) {
        throw new Error("Failed to create room");
      }

      // Add owner as first player
      await addPlayerToRoom({
        roomId: room.id,
        userId: ctx.user.id,
        position: 0,
        isAI: 0,
      });

      return {
        roomId: room.id,
        code,
      };
    }),

  getRoomByCode: protectedProcedure.input(z.object({ code: z.string() })).query(async ({ input }) => {
    const room = await getGameRoomByCode(input.code);
    if (!room) {
      throw new Error("Room not found");
    }

    const players = await getRoomPlayers(room.id);
    const rules = await getRoomRules(room.id);

    return {
      ...room,
      players,
      rules,
    };
  }),

  joinRoom: protectedProcedure
    .input(z.object({ roomId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const room = await getGameRoomById(input.roomId);
      if (!room) {
        throw new Error("Room not found");
      }

      if (room.currentPlayers >= room.maxPlayers) {
        throw new Error("Room is full");
      }

      const players = await getRoomPlayers(input.roomId);
      const position = players.length;

      await addPlayerToRoom({
        roomId: input.roomId,
        userId: ctx.user.id,
        position,
        isAI: 0,
      });

      await updateGameRoom(input.roomId, {
        currentPlayers: room.currentPlayers + 1,
      });

      return { success: true };
    }),

  getMyRooms: protectedProcedure.query(async ({ ctx }) => {
    const rooms = await getUserGameRooms(ctx.user.id);
    return rooms;
  }),

  getRoomDetails: protectedProcedure.input(z.object({ roomId: z.number() })).query(async ({ input }) => {
    const room = await getGameRoomById(input.roomId);
    if (!room) {
      throw new Error("Room not found");
    }

    const players = await getRoomPlayers(input.roomId);
    const rules = await getRoomRules(input.roomId);

    return {
      ...room,
      players,
      rules,
    };
  }),

  setRules: protectedProcedure
    .input(
      z.object({
        roomId: z.number(),
        rules: z.record(z.string(), z.union([z.boolean(), z.string()])),
      })
    )
    .mutation(async ({ input }) => {
      for (const [ruleName, isEnabled] of Object.entries(input.rules)) {
        const ruleValue = typeof isEnabled === "string" ? isEnabled : undefined;
        const isEnabledValue = typeof isEnabled === "boolean" ? (isEnabled ? 1 : 0) : 1;
        await setRoomRule({
          roomId: input.roomId,
          ruleName,
          isEnabled: isEnabledValue,
          ruleValue,
        });
      }

      return { success: true };
    }),

  startGame: protectedProcedure
    .input(z.object({ roomId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const room = await getGameRoomById(input.roomId);
      if (!room) {
        throw new Error("Room not found");
      }

      if (room.ownerId !== ctx.user.id) {
        throw new Error("Only room owner can start the game");
      }

      const players = await getRoomPlayers(input.roomId);
      const rules = await getRoomRules(input.roomId);

      // Convert rules to object
      const rulesObj: Record<string, boolean | string> = {};
      for (const rule of rules) {
        rulesObj[rule.ruleName] = rule.ruleValue || (rule.isEnabled === 1);
      }

      // Create game instance
      const playerData = players.map((p) => ({
        id: p.userId,
        name: `Player ${p.position + 1}`,
        isAI: p.isAI === 1,
        aiDifficulty: p.aiDifficulty as any,
      }));

      gameManager.createGame(input.roomId, room.gameType as any, playerData, rulesObj);
      gameManager.startGame(input.roomId);

      // Create game session in database
      await createGameSession({
        roomId: input.roomId,
        gameNumber: 1,
        startedAt: new Date(),
        status: "playing",
      });

      await updateGameRoom(input.roomId, { status: "playing" });

      return { success: true };
    }),

  getGameState: protectedProcedure.input(z.object({ roomId: z.number() })).query(async ({ input }) => {
    const gameState = gameManager.getGameState(input.roomId);
    return gameState;
  }),

  getPlayerStats: protectedProcedure.query(async ({ ctx }) => {
    const stats = await getPlayerStats(ctx.user.id);
    if (!stats) {
      // Create default stats
      await updatePlayerStats(ctx.user.id, {
        totalGamesPlayed: 0,
        totalWins: 0,
        totalLosses: 0,
        funPoints: 0,
      });
      return await getPlayerStats(ctx.user.id);
    }
    return stats;
  }),
});
