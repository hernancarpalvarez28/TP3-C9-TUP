/*
  Warnings:

  - You are about to drop the column `materias` on the `Alumno` table. All the data in the column will be lost.
  - You are about to drop the column `materia` on the `Profesor` table. All the data in the column will be lost.
  - You are about to drop the column `modalidades` on the `Profesor` table. All the data in the column will be lost.
  - Added the required column `materiaId` to the `Profesor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `modalidad` to the `Profesor` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Alumno" DROP COLUMN "materias";

-- AlterTable
ALTER TABLE "Profesor" DROP COLUMN "materia",
DROP COLUMN "modalidades",
ADD COLUMN     "materiaId" INTEGER NOT NULL,
ADD COLUMN     "modalidad" "Modalidad" NOT NULL;

-- CreateTable
CREATE TABLE "Materia" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Materia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AlumnoToMateria" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AlumnoToMateria_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Materia_nombre_key" ON "Materia"("nombre");

-- CreateIndex
CREATE INDEX "_AlumnoToMateria_B_index" ON "_AlumnoToMateria"("B");

-- AddForeignKey
ALTER TABLE "Profesor" ADD CONSTRAINT "Profesor_materiaId_fkey" FOREIGN KEY ("materiaId") REFERENCES "Materia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AlumnoToMateria" ADD CONSTRAINT "_AlumnoToMateria_A_fkey" FOREIGN KEY ("A") REFERENCES "Alumno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AlumnoToMateria" ADD CONSTRAINT "_AlumnoToMateria_B_fkey" FOREIGN KEY ("B") REFERENCES "Materia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
