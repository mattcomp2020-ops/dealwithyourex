ALTER TABLE `contact_message` ADD `handled_at` integer;--> statement-breakpoint
ALTER TABLE `user` ADD `role` text DEFAULT 'client' NOT NULL;