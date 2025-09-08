-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "public"."Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AlterTable: add triaged and priority with defaults
ALTER TABLE "public"."Thread"
ADD COLUMN IF NOT EXISTS "triaged" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "priority" "public"."Priority" NOT NULL DEFAULT 'MEDIUM';

