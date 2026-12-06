-- AlterEnum
ALTER TYPE "EstadoProjeto" ADD VALUE 'Recusado';

-- AlterTable
ALTER TABLE "Projeto" ADD COLUMN     "motivoRecusa" TEXT;
