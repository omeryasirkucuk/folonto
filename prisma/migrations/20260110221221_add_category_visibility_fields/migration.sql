-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "showInPostForm" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showOnHomepage" BOOLEAN NOT NULL DEFAULT true;
