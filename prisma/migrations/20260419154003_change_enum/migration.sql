/*
  Warnings:

  - The values [CHILD,TEENAGER,ADULT,SENIOR] on the enum `AgeGroup` will be removed. If these variants are still used in the database, this will fail.
  - The values [MALE,FEMALE] on the enum `Gender` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AgeGroup_new" AS ENUM ('child', 'teenager', 'adult', 'senior');
ALTER TABLE "Profile" ALTER COLUMN "age_group" TYPE "AgeGroup_new" USING ("age_group"::text::"AgeGroup_new");
ALTER TYPE "AgeGroup" RENAME TO "AgeGroup_old";
ALTER TYPE "AgeGroup_new" RENAME TO "AgeGroup";
DROP TYPE "public"."AgeGroup_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Gender_new" AS ENUM ('male', 'female');
ALTER TABLE "Profile" ALTER COLUMN "gender" TYPE "Gender_new" USING ("gender"::text::"Gender_new");
ALTER TYPE "Gender" RENAME TO "Gender_old";
ALTER TYPE "Gender_new" RENAME TO "Gender";
DROP TYPE "public"."Gender_old";
COMMIT;
