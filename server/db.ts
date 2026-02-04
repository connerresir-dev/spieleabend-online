import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  gameRooms,
  InsertGameRoom,
  gamePlayers,
  InsertGamePlayer,
  gameSessions,
  InsertGameSession,
  gameRules,
  InsertGameRule,
  playerStats,
  InsertPlayerStats,
  gameInvitations,
  InsertGameInvitation,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Game Room Queries
 */
export async function createGameRoom(data: InsertGameRoom) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(gameRooms).values(data);
  return result;
}

export async function getGameRoomByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(gameRooms).where(eq(gameRooms.code, code)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getGameRoomById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(gameRooms).where(eq(gameRooms.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserGameRooms(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(gameRooms).where(eq(gameRooms.ownerId, userId));
  return result;
}

export async function updateGameRoom(id: number, data: Partial<InsertGameRoom>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(gameRooms).set(data).where(eq(gameRooms.id, id));
}

/**
 * Game Player Queries
 */
export async function addPlayerToRoom(data: InsertGamePlayer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(gamePlayers).values(data);
  return result;
}

export async function getRoomPlayers(roomId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(gamePlayers).where(eq(gamePlayers.roomId, roomId));
  return result;
}

export async function getPlayerStats(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(playerStats).where(eq(playerStats.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePlayerStats(userId: number, data: Partial<InsertPlayerStats>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getPlayerStats(userId);
  if (!existing) {
    await db.insert(playerStats).values({ userId, ...data });
  } else {
    await db.update(playerStats).set(data).where(eq(playerStats.userId, userId));
  }
}

/**
 * Game Session Queries
 */
export async function createGameSession(data: InsertGameSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(gameSessions).values(data);
  return result;
}

export async function updateGameSession(id: number, data: Partial<InsertGameSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(gameSessions).set(data).where(eq(gameSessions.id, id));
}

/**
 * Game Rules Queries
 */
export async function getRoomRules(roomId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(gameRules).where(eq(gameRules.roomId, roomId));
  return result;
}

export async function setRoomRule(data: InsertGameRule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(gameRules)
    .where(and(eq(gameRules.roomId, data.roomId), eq(gameRules.ruleName, data.ruleName)))
    .limit(1);
  
  if (existing.length > 0) {
    await db.update(gameRules).set(data).where(eq(gameRules.id, existing[0].id));
  } else {
    await db.insert(gameRules).values(data);
  }
}

/**
 * Invitation Queries
 */
export async function createInvitation(data: InsertGameInvitation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(gameInvitations).values(data);
  return result;
}

export async function getUserInvitations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(gameInvitations).where(eq(gameInvitations.invitedUserId, userId));
  return result;
}

export async function updateInvitation(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(gameInvitations).set({ status: status as any }).where(eq(gameInvitations.id, id));
}
