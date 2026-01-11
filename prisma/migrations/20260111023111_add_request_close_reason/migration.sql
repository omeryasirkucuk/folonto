-- Add closeReason, closedAt, closedBy to RecommendationRequest
ALTER TABLE "RecommendationRequest" ADD COLUMN IF NOT EXISTS "closeReason" TEXT;
ALTER TABLE "RecommendationRequest" ADD COLUMN IF NOT EXISTS "closedAt" TIMESTAMP(3);
ALTER TABLE "RecommendationRequest" ADD COLUMN IF NOT EXISTS "closedBy" TEXT;
