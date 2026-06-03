-- AlterTable
ALTER TABLE "auth"."organization" ADD COLUMN     "statementClientScope" TEXT NOT NULL DEFAULT 'overdue';
