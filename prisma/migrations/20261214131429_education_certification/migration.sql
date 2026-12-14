-- CreateEnum
CREATE TYPE "EducationKind" AS ENUM ('DEGREE', 'CERTIFICATION');

-- AlterTable
ALTER TABLE "Education" ADD COLUMN     "kind" "EducationKind" NOT NULL DEFAULT 'DEGREE',
ALTER COLUMN "startDate" DROP NOT NULL;
