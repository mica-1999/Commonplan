-- DropForeignKey
ALTER TABLE "Projeto" DROP CONSTRAINT "Projeto_gestorId_fkey";

-- AlterTable
ALTER TABLE "Projeto" ALTER COLUMN "gestorId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Projeto" ADD CONSTRAINT "Projeto_gestorId_fkey" FOREIGN KEY ("gestorId") REFERENCES "Utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;
