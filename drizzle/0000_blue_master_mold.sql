CREATE TYPE "public"."order_status" AS ENUM('pending', 'completed', 'failed', 'refunded');--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" text NOT NULL,
	"diamonds" integer NOT NULL,
	"package_id" text NOT NULL,
	"price_usd" real NOT NULL,
	"currency" text DEFAULT 'USD',
	"amount_paid" real,
	"full_name" text,
	"email" text,
	"phone" text,
	"country" text,
	"card_last4" text,
	"card_type" text,
	"status" "order_status" DEFAULT 'pending' NOT NULL,
	"notes" text,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
