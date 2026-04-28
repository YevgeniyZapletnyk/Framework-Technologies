CREATE TABLE IF NOT EXISTS `items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`done` boolean NOT NULL DEFAULT false,
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'low',
	`dueDate` varchar(32) NOT NULL DEFAULT '',
	`image` varchar(255),
	CONSTRAINT `items_id` PRIMARY KEY(`id`)
);
