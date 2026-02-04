CREATE TABLE `game_invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`invitedUserId` int NOT NULL,
	`invitedByUserId` int NOT NULL,
	`inviteStatus` enum('pending','accepted','declined','expired') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `game_invitations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `game_players` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`userId` int NOT NULL,
	`position` int NOT NULL,
	`isAI` int NOT NULL DEFAULT 0,
	`aiDifficulty` enum('easy','medium','hard'),
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`leftAt` timestamp,
	`playerStatus` enum('active','inactive','left','kicked') NOT NULL DEFAULT 'active',
	CONSTRAINT `game_players_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `game_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(8) NOT NULL,
	`name` varchar(128) NOT NULL,
	`gameType` enum('bullshit','schwimmen','blackjack','poker','uno') NOT NULL,
	`ownerId` int NOT NULL,
	`status` enum('waiting','playing','finished') NOT NULL DEFAULT 'waiting',
	`maxPlayers` int NOT NULL,
	`currentPlayers` int NOT NULL DEFAULT 0,
	`isPrivate` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `game_rooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `game_rooms_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `game_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`ruleName` varchar(128) NOT NULL,
	`isEnabled` int NOT NULL DEFAULT 1,
	`ruleValue` text,
	CONSTRAINT `game_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `game_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`gameNumber` int NOT NULL,
	`startedAt` timestamp,
	`endedAt` timestamp,
	`winnerId` int,
	`gameState` text,
	`sessionStatus` enum('setup','playing','finished') NOT NULL DEFAULT 'setup',
	CONSTRAINT `game_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `player_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalGamesPlayed` int NOT NULL DEFAULT 0,
	`totalWins` int NOT NULL DEFAULT 0,
	`totalLosses` int NOT NULL DEFAULT 0,
	`funPoints` int NOT NULL DEFAULT 0,
	`bullshitWins` int NOT NULL DEFAULT 0,
	`schwimmenWins` int NOT NULL DEFAULT 0,
	`blackjackWins` int NOT NULL DEFAULT 0,
	`pokerWins` int NOT NULL DEFAULT 0,
	`unoWins` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `player_stats_id` PRIMARY KEY(`id`),
	CONSTRAINT `player_stats_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `game_invitations` ADD CONSTRAINT `game_invitations_roomId_game_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `game_rooms`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_invitations` ADD CONSTRAINT `game_invitations_invitedUserId_users_id_fk` FOREIGN KEY (`invitedUserId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_invitations` ADD CONSTRAINT `game_invitations_invitedByUserId_users_id_fk` FOREIGN KEY (`invitedByUserId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_players` ADD CONSTRAINT `game_players_roomId_game_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `game_rooms`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_players` ADD CONSTRAINT `game_players_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_rooms` ADD CONSTRAINT `game_rooms_ownerId_users_id_fk` FOREIGN KEY (`ownerId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_rules` ADD CONSTRAINT `game_rules_roomId_game_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `game_rooms`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_sessions` ADD CONSTRAINT `game_sessions_roomId_game_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `game_rooms`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `game_sessions` ADD CONSTRAINT `game_sessions_winnerId_users_id_fk` FOREIGN KEY (`winnerId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `player_stats` ADD CONSTRAINT `player_stats_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;