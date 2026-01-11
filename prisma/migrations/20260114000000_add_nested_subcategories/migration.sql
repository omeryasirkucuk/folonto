-- AlterTable
ALTER TABLE "Subcategory" ADD COLUMN IF NOT EXISTS "parentSubcategoryId" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Subcategory_parentSubcategoryId_idx" ON "Subcategory"("parentSubcategoryId");

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_parentSubcategoryId_fkey" FOREIGN KEY ("parentSubcategoryId") REFERENCES "Subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
