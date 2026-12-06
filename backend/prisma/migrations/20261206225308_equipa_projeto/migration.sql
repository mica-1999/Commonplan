-- CreateTable
CREATE TABLE "ProjetoMembro" (
    "projetoId" TEXT NOT NULL,
    "utilizadorId" TEXT NOT NULL,
    "adicionadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjetoMembro_pkey" PRIMARY KEY ("projetoId","utilizadorId")
);

-- AddForeignKey
ALTER TABLE "ProjetoMembro" ADD CONSTRAINT "ProjetoMembro_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjetoMembro" ADD CONSTRAINT "ProjetoMembro_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "Utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
