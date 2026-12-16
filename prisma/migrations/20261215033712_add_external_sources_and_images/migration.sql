/*
  Warnings:

  - A unique constraint covering the columns `[ebird_code]` on the table `species` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "TextStatus" AS ENUM ('NO_TEXT', 'AI_UNREVIEWED', 'REVIEWED');

-- AlterTable
ALTER TABLE "species" ADD COLUMN     "ebird_code" TEXT,
ADD COLUMN     "gbif_key" INTEGER,
ADD COLUMN     "inaturalist_taxon_id" INTEGER,
ADD COLUMN     "text_source_license" TEXT,
ADD COLUMN     "text_source_title" TEXT,
ADD COLUMN     "text_source_url" TEXT,
ADD COLUMN     "text_status" "TextStatus" NOT NULL DEFAULT 'NO_TEXT';

-- AlterTable
ALTER TABLE "species_regions" ALTER COLUMN "occurrence_type" DROP NOT NULL;

-- CreateTable
CREATE TABLE "species_images" (
    "id" SERIAL NOT NULL,
    "species_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "attribution" TEXT NOT NULL,
    "license_code" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "source_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "species_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "species_images_species_id_url_key" ON "species_images"("species_id", "url");

-- CreateIndex
CREATE UNIQUE INDEX "species_ebird_code_key" ON "species"("ebird_code");

-- AddForeignKey
ALTER TABLE "species_images" ADD CONSTRAINT "species_images_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE ON UPDATE CASCADE;
