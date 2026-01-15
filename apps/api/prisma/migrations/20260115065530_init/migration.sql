-- CreateEnum
CREATE TYPE "TechState" AS ENUM ('not_started', 'submitted', 'received', 'failed');

-- CreateEnum
CREATE TYPE "ApprovalState" AS ENUM ('pending', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "OperationalState" AS ENUM ('in_progress', 'resolved', 'unresolved');

-- CreateEnum
CREATE TYPE "PublicState" AS ENUM ('received', 'in_progress', 'resolved', 'unresolved', 'hidden');

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "locationText" TEXT NOT NULL,
    "locationLat" DOUBLE PRECISION NOT NULL,
    "locationLng" DOUBLE PRECISION NOT NULL,
    "contactEmail" TEXT,
    "contactWhatsapp" TEXT,
    "contactConsent" BOOLEAN NOT NULL,
    "techState" "TechState" NOT NULL DEFAULT 'received',
    "approvalState" "ApprovalState" NOT NULL DEFAULT 'pending',
    "operationalState" "OperationalState" NOT NULL DEFAULT 'in_progress',
    "publicState" "PublicState" NOT NULL DEFAULT 'received',
    "internalSubreason" TEXT,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Report_approvalState_operationalState_idx" ON "Report"("approvalState", "operationalState");

-- CreateIndex
CREATE INDEX "Report_type_idx" ON "Report"("type");

-- CreateIndex
CREATE INDEX "Report_createdAt_idx" ON "Report"("createdAt");
