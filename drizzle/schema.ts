import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Game Rooms - Private spaces for playing card games
 */
export const gameRooms = mysqlTable("game_rooms", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 8 }).notNull().unique(), // 6-8 char invite code
  name: varchar("name", { length: 128 }).notNull(),
  gameType: mysqlEnum("gameType", ["bullshit", "schwimmen", "blackjack", "poker", "uno"]).notNull(),
  ownerId: int("ownerId").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["waiting", "playing", "finished"]).default("waiting").notNull(),
  maxPlayers: int("maxPlayers").notNull(),
  currentPlayers: int("currentPlayers").default(0).notNull(),
  isPrivate: int("isPrivate").default(1).notNull(), // 1 = true, 0 = false
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GameRoom = typeof gameRooms.$inferSelect;
export type InsertGameRoom = typeof gameRooms.$inferInsert;

/**
 * Game Players - Track players in each room
 */
export const gamePlayers = mysqlTable("game_players", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().references(() => gameRooms.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  position: int("position").notNull(), // Seat position at table
  isAI: int("isAI").default(0).notNull(), // 1 = AI player, 0 = human
  aiDifficulty: mysqlEnum("aiDifficulty", ["easy", "medium", "hard"]),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  leftAt: timestamp("leftAt"),
  status: mysqlEnum("playerStatus", ["active", "inactive", "left", "kicked"]).default("active").notNull(),
});

export type GamePlayer = typeof gamePlayers.$inferSelect;
export type InsertGamePlayer = typeof gamePlayers.$inferInsert;

/**
 * Game Sessions - Track individual game sessions
 */
export const gameSessions = mysqlTable("game_sessions", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().references(() => gameRooms.id, { onDelete: "cascade" }),
  gameNumber: int("gameNumber").notNull(), // Which game in the room (1st, 2nd, etc)
  startedAt: timestamp("startedAt"),
  endedAt: timestamp("endedAt"),
  winnerId: int("winnerId").references(() => users.id, { onDelete: "set null" }),
  gameState: text("gameState"), // JSON serialized game state
  status: mysqlEnum("sessionStatus", ["setup", "playing", "finished"]).default("setup").notNull(),
});

export type GameSession = typeof gameSessions.$inferSelect;
export type InsertGameSession = typeof gameSessions.$inferInsert;

/**
 * Game Rules - Custom rules for each room
 */
export const gameRules = mysqlTable("game_rules", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().references(() => gameRooms.id, { onDelete: "cascade" }),
  ruleName: varchar("ruleName", { length: 128 }).notNull(), // e.g., "stack_on_uno", "3_aces_31"
  isEnabled: int("isEnabled").default(1).notNull(),
  ruleValue: text("ruleValue"), // Optional value for rule (e.g., multiplier)
});

export type GameRule = typeof gameRules.$inferSelect;
export type InsertGameRule = typeof gameRules.$inferInsert;

/**
 * Player Statistics - Track wins, losses, and fun points
 */
export const playerStats = mysqlTable("player_stats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  totalGamesPlayed: int("totalGamesPlayed").default(0).notNull(),
  totalWins: int("totalWins").default(0).notNull(),
  totalLosses: int("totalLosses").default(0).notNull(),
  funPoints: int("funPoints").default(0).notNull(), // Virtual fun points
  bullshitWins: int("bullshitWins").default(0).notNull(),
  schwimmenWins: int("schwimmenWins").default(0).notNull(),
  blackjackWins: int("blackjackWins").default(0).notNull(),
  pokerWins: int("pokerWins").default(0).notNull(),
  unoWins: int("unoWins").default(0).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlayerStats = typeof playerStats.$inferSelect;
export type InsertPlayerStats = typeof playerStats.$inferInsert;

/**
 * Game Invitations - Track invites sent to players
 */
export const gameInvitations = mysqlTable("game_invitations", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull().references(() => gameRooms.id, { onDelete: "cascade" }),
  invitedUserId: int("invitedUserId").notNull().references(() => users.id, { onDelete: "cascade" }),
  invitedByUserId: int("invitedByUserId").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: mysqlEnum("inviteStatus", ["pending", "accepted", "declined", "expired"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type GameInvitation = typeof gameInvitations.$inferSelect;
export type InsertGameInvitation = typeof gameInvitations.$inferInsert;