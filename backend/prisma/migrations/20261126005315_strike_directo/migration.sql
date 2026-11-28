/*
  Warnings:

  - Added the required column `alumnoId` to the `Strike` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recintoId` to the `Strike` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Strike" DROP CONSTRAINT "Strike_verificacionId_fkey";

-- AlterTable
ALTER TABLE "Strike" ADD COLUMN     "alumnoId" INTEGER NOT NULL,
ADD COLUMN     "recintoId" INTEGER NOT NULL,
ALTER COLUMN "verificacionId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Strike_alumnoId_vigente_idx" ON "Strike"("alumnoId", "vigente");

-- AddForeignKey
ALTER TABLE "Strike" ADD CONSTRAINT "Strike_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Usuario"("usuarioId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Strike" ADD CONSTRAINT "Strike_recintoId_fkey" FOREIGN KEY ("recintoId") REFERENCES "Recinto"("recintoId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Strike" ADD CONSTRAINT "Strike_verificacionId_fkey" FOREIGN KEY ("verificacionId") REFERENCES "Verificacion"("verificacionId") ON DELETE SET NULL ON UPDATE CASCADE;
