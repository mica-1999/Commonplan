-- CreateEnum
CREATE TYPE "EstadoProjeto" AS ENUM ('EmPlaneamento', 'EmValidacao', 'AguardaAprovacao', 'EmInstalacao', 'Entregue');

-- AlterTable
ALTER TABLE "Utilizador" ADD COLUMN     "empresa" TEXT;

-- CreateTable
CREATE TABLE "Projeto" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "estado" "EstadoProjeto" NOT NULL DEFAULT 'EmPlaneamento',
    "largura" DOUBLE PRECISION NOT NULL,
    "comprimento" DOUBLE PRECISION NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "clienteId" TEXT NOT NULL,
    "gestorId" TEXT NOT NULL,

    CONSTRAINT "Projeto_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Projeto" ADD CONSTRAINT "Projeto_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Projeto" ADD CONSTRAINT "Projeto_gestorId_fkey" FOREIGN KEY ("gestorId") REFERENCES "Utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
