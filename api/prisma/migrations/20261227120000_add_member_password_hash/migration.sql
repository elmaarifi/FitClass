-- AlterTable
ALTER TABLE "Member" ADD COLUMN "passwordHash" TEXT;

-- Existing rows receive an empty placeholder, which the seed replaces with a bcrypt hash.
UPDATE "Member" SET "passwordHash" = '' WHERE "passwordHash" IS NULL;

-- AlterTable
ALTER TABLE "Member" ALTER COLUMN "passwordHash" SET NOT NULL;
