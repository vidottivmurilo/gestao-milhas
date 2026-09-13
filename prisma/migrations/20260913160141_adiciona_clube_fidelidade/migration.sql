-- AlterTable
ALTER TABLE `contaprograma` ADD COLUMN `clubeId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `ClubeFidelidade` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `programaId` VARCHAR(191) NOT NULL,
    `custoMensal` DOUBLE NOT NULL,
    `pontosMensais` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ClubeFidelidade` ADD CONSTRAINT `ClubeFidelidade_programaId_fkey` FOREIGN KEY (`programaId`) REFERENCES `ProgramaFidelidade`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ContaPrograma` ADD CONSTRAINT `ContaPrograma_clubeId_fkey` FOREIGN KEY (`clubeId`) REFERENCES `ClubeFidelidade`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
