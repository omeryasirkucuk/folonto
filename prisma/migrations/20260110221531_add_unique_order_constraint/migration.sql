-- CreateIndex: Only enforce uniqueness for active categories
-- This ensures no two active categories can have the same order
CREATE UNIQUE INDEX "unique_order_per_active" ON "Category"("order") WHERE "isActive" = true;
