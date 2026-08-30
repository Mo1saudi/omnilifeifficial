CREATE TABLE `support_replies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feedbackId` int NOT NULL,
	`recipientEmail` varchar(320) NOT NULL,
	`adminUserId` int NOT NULL,
	`message` text NOT NULL,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `support_replies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `support_replies_feedback_created_idx` ON `support_replies` (`feedbackId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `support_replies_recipient_read_idx` ON `support_replies` (`recipientEmail`,`readAt`);