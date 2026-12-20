CREATE TABLE `planner_entries` (
	`owner` text NOT NULL,
	`key` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`owner`, `key`)
);
