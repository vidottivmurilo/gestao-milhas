-- AlterTable
ALTER TABLE `transacao` ADD COLUMN `loteOperacaoId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `LoteOperacao` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'ABERTO',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Venda` (
    `id` VARCHAR(191) NOT NULL,
    `loteOperacaoId` VARCHAR(191) NOT NULL,
    `contaProgramaId` VARCHAR(191) NOT NULL,
    `quantidade` DOUBLE NOT NULL,
    `precoVenda` DOUBLE NOT NULL,
    `custoNaData` DOUBLE NOT NULL,
    `lucro` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Transacao` ADD CONSTRAINT `Transacao_loteOperacaoId_fkey` FOREIGN KEY (`loteOperacaoId`) REFERENCES `LoteOperacao`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Venda` ADD CONSTRAINT `Venda_loteOperacaoId_fkey` FOREIGN KEY (`loteOperacaoId`) REFERENCES `LoteOperacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Venda` ADD CONSTRAINT `Venda_contaProgramaId_fkey` FOREIGN KEY (`contaProgramaId`) REFERENCES `ContaPrograma`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
