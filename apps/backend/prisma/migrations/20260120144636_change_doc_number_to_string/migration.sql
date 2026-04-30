/*
  Warnings:

  - You are about to drop the column `acceptedAt` on the `org_invitations` table. All the data in the column will be lost.
  - You are about to drop the column `acceptedBy` on the `org_invitations` table. All the data in the column will be lost.
  - You are about to drop the column `cancelledAt` on the `org_invitations` table. All the data in the column will be lost.
  - You are about to drop the column `code` on the `org_invitations` table. All the data in the column will be lost.
  - You are about to drop the column `expiresAt` on the `org_invitations` table. All the data in the column will be lost.
  - You are about to drop the column `message` on the `org_invitations` table. All the data in the column will be lost.
  - Made the column `email` on table `org_invitations` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "org_invitations_code_idx";

-- DropIndex
DROP INDEX "org_invitations_code_key";

-- AlterTable
ALTER TABLE "movkar" ALTER COLUMN "MVNroDocumento" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "org_invitations" DROP COLUMN "acceptedAt",
DROP COLUMN "acceptedBy",
DROP COLUMN "cancelledAt",
DROP COLUMN "code",
DROP COLUMN "expiresAt",
DROP COLUMN "message",
ALTER COLUMN "email" SET NOT NULL;
