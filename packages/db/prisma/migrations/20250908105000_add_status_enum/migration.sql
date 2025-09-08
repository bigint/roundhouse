-- CreateEnum Status
DO $$ BEGIN
  CREATE TYPE "public"."Status" AS ENUM ('NEW', 'TRIAGED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AlterTable: add status with default and backfill from triaged
ALTER TABLE "public"."Thread"
ADD COLUMN IF NOT EXISTS "status" "public"."Status" NOT NULL DEFAULT 'NEW';

-- Backfill: triaged=true -> status=TRIAGED
UPDATE "public"."Thread" SET "status" = 'TRIAGED' WHERE "triaged" = TRUE;

-- Drop old triaged column if it exists
DO $$ BEGIN
  ALTER TABLE "public"."Thread" DROP COLUMN IF EXISTS "triaged";
EXCEPTION
  WHEN undefined_column THEN null;
END $$;

