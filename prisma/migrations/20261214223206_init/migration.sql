-- CreateEnum
CREATE TYPE "ConservationStatus" AS ENUM ('NOT_EVALUATED', 'DATA_DEFICIENT', 'LEAST_CONCERN', 'NEAR_THREATENED', 'VULNERABLE', 'ENDANGERED', 'CRITICALLY_ENDANGERED', 'EXTINCT_IN_THE_WILD', 'EXTINCT');

-- CreateEnum
CREATE TYPE "OccurrenceType" AS ENUM ('RESIDENT', 'MIGRATORY', 'VAGRANT');

-- CreateTable
CREATE TABLE "species" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "common_name" TEXT NOT NULL,
    "scientific_name" TEXT NOT NULL,
    "description" TEXT,
    "habitat" TEXT,
    "diet" TEXT,
    "conservation_status" "ConservationStatus" NOT NULL DEFAULT 'NOT_EVALUATED',
    "physical_characteristics" TEXT,
    "behavior" TEXT,
    "reproduction" TEXT,
    "curiosities" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "species_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "species_regions" (
    "id" SERIAL NOT NULL,
    "species_id" INTEGER NOT NULL,
    "state" VARCHAR(2) NOT NULL,
    "occurrence_type" "OccurrenceType" NOT NULL,

    CONSTRAINT "species_regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identifications" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "identifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identification_results" (
    "id" SERIAL NOT NULL,
    "identification_id" INTEGER NOT NULL,
    "species_id" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "rank" INTEGER NOT NULL,

    CONSTRAINT "identification_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "species_slug_key" ON "species"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "species_scientific_name_key" ON "species"("scientific_name");

-- CreateIndex
CREATE INDEX "species_regions_state_idx" ON "species_regions"("state");

-- CreateIndex
CREATE UNIQUE INDEX "species_regions_species_id_state_key" ON "species_regions"("species_id", "state");

-- CreateIndex
CREATE INDEX "identification_results_species_id_idx" ON "identification_results"("species_id");

-- CreateIndex
CREATE UNIQUE INDEX "identification_results_identification_id_rank_key" ON "identification_results"("identification_id", "rank");

-- AddForeignKey
ALTER TABLE "species_regions" ADD CONSTRAINT "species_regions_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identification_results" ADD CONSTRAINT "identification_results_identification_id_fkey" FOREIGN KEY ("identification_id") REFERENCES "identifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "identification_results" ADD CONSTRAINT "identification_results_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
