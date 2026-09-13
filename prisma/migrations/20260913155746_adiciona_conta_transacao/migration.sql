-- CreateTable
CREATE TABLE `ContaPrograma` (
    `id` VARCHAR(191) NOT NULL,
    `titularId` VARCHAR(191) NOT NULL,
    `programaId` VARCHAR(191) NOT NULL,
    `saldoTotal` DOUBLE NOT NULL DEFAULT 0,
    `custoTotal` DOUBLE NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ContaPrograma_titularId_programaId_key`(`titularId`, `programaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Transacao` (
    `id` VARCHAR(191) NOT NULL,
    `contaProgramaId` VARCHAR(191) NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `quantidade` DOUBLE NOT NULL,
    `precoTotal` DOUBLE NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ContaPrograma` ADD CONSTRAINT `ContaPrograma_titularId_fkey` FOREIGN KEY (`titularId`) REFERENCES `Titular`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ContaPrograma` ADD CONSTRAINT `ContaPrograma_programaId_fkey` FOREIGN KEY (`programaId`) REFERENCES `ProgramaFidelidade`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transacao` ADD CONSTRAINT `Transacao_contaProgramaId_fkey` FOREIGN KEY (`contaProgramaId`) REFERENCES `ContaPrograma`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
