CREATE TYPE "public"."event_source" AS ENUM('API', 'Processor', 'POS', 'Monitor');--> statement-breakpoint
CREATE TYPE "public"."event_status" AS ENUM('received', 'approved', 'declined', 'timeout', 'delayed', 'recovered');--> statement-breakpoint
CREATE TYPE "public"."incident_status" AS ENUM('open', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('approved', 'declined');--> statement-breakpoint
CREATE TYPE "public"."payment_scenario" AS ENUM('recovered', 'declined', 'slow');--> statement-breakpoint
CREATE TABLE "incidents" (
	"id" varchar(30) PRIMARY KEY NOT NULL,
	"payment_reference" varchar(10) NOT NULL,
	"title" text NOT NULL,
	"status" "incident_status" NOT NULL,
	"cashier_impact" text NOT NULL,
	"evidence" text NOT NULL,
	"cause" text NOT NULL,
	"resolution" text NOT NULL,
	"regression_test" text NOT NULL,
	"created_at" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment_events" (
	"id" varchar(40) PRIMARY KEY NOT NULL,
	"payment_reference" varchar(10) NOT NULL,
	"sequence" integer NOT NULL,
	"occurred_at" timestamp (3) with time zone NOT NULL,
	"source" "event_source" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"status" "event_status" NOT NULL,
	"request_id" varchar(60) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"reference" varchar(10) PRIMARY KEY NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" varchar(3) DEFAULT 'ZAR' NOT NULL,
	"merchant" varchar(120) NOT NULL,
	"receipt" varchar(40),
	"status" "payment_status" NOT NULL,
	"scenario" "payment_scenario" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp (3) with time zone NOT NULL,
	CONSTRAINT "payments_receipt_unique" UNIQUE("receipt"),
	CONSTRAINT "positive_amount" CHECK ("payments"."amount_cents" > 0),
	CONSTRAINT "demo_receipt_matches_status" CHECK (("payments"."status" = 'approved' AND "payments"."receipt" IS NOT NULL) OR ("payments"."status" = 'declined' AND "payments"."receipt" IS NULL)),
	CONSTRAINT "demo_scenario_matches_status" CHECK (("payments"."scenario" = 'declined') = ("payments"."status" = 'declined'))
);
--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_payment_reference_payments_reference_fk" FOREIGN KEY ("payment_reference") REFERENCES "public"."payments"("reference") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_payment_reference_payments_reference_fk" FOREIGN KEY ("payment_reference") REFERENCES "public"."payments"("reference") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "incident_payment_idx" ON "incidents" USING btree ("payment_reference");--> statement-breakpoint
CREATE UNIQUE INDEX "event_sequence_unique" ON "payment_events" USING btree ("payment_reference","sequence");--> statement-breakpoint
CREATE INDEX "event_timeline_idx" ON "payment_events" USING btree ("payment_reference","occurred_at","sequence");