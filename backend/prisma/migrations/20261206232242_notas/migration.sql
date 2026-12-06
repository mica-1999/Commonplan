-- CreateEnum
CREATE TYPE "EstadoNota" AS ENUM ('PorAtribuir', 'Atribuida', 'Recusada', 'Tratada');

-- CreateTable
CREATE TABLE "Nota" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "local" TEXT NOT NULL,
    "estado" "EstadoNota" NOT NULL DEFAULT 'PorAtribuir',
    "especialidade" "Especialidade",
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadaEm" TIMESTAMP(3) NOT NULL,
    "projetoId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "tecnicoId" TEXT,

    CONSTRAINT "Nota_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistoricoNota" (
    "id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notaId" INTEGER NOT NULL,
    "porId" TEXT,

    CONSTRAINT "HistoricoNota_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Nota" ADD CONSTRAINT "Nota_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nota" ADD CONSTRAINT "Nota_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nota" ADD CONSTRAINT "Nota_tecnicoId_fkey" FOREIGN KEY ("tecnicoId") REFERENCES "Utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricoNota" ADD CONSTRAINT "HistoricoNota_notaId_fkey" FOREIGN KEY ("notaId") REFERENCES "Nota"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricoNota" ADD CONSTRAINT "HistoricoNota_porId_fkey" FOREIGN KEY ("porId") REFERENCES "Utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;
