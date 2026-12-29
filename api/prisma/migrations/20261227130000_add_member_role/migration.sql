--- CreateEnum
CREATE TYPE "Role" AS ENUM ('trainer', 'member');

-- AlterTable
ALTER TABLE "Member" ADD COLUMN "role" "Role" NOT NULL DEFAULT 'member';
