-- AlterTable
ALTER TABLE "Objeto" ADD COLUMN     "entregadoPorAlumnoId" INTEGER;

-- AddForeignKey
ALTER TABLE "Objeto" ADD CONSTRAINT "Objeto_entregadoPorAlumnoId_fkey" FOREIGN KEY ("entregadoPorAlumnoId") REFERENCES "Usuario"("usuarioId") ON DELETE SET NULL ON UPDATE CASCADE;
