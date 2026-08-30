CREATE TABLE `user_access_controls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`blocked` boolean NOT NULL DEFAULT false,
	`blockReason` varchar(500),
	`blockedAt` timestamp,
	`blockedByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_access_controls_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_access_controls_email_unique` UNIQUE(`email`)
);
