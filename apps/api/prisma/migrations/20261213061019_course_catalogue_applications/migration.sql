-- AlterTable
ALTER TABLE `course` ADD COLUMN `admissionsOpen` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `audience` TEXT NULL,
    ADD COLUMN `classMinutes` INTEGER NULL,
    ADD COLUMN `classesPerWeek` INTEGER NULL,
    ADD COLUMN `faqs` JSON NULL,
    ADD COLUMN `highlights` JSON NULL,
    ADD COLUMN `onlinePriceCents` INTEGER NULL,
    ADD COLUMN `physicalPriceCents` INTEGER NULL,
    ADD COLUMN `tools` JSON NULL,
    ADD COLUMN `totalDays` INTEGER NULL;

-- AlterTable
ALTER TABLE `module` ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `durationText` VARCHAR(100) NULL,
    ADD COLUMN `outcomes` JSON NULL;

-- CreateTable
CREATE TABLE `AdmissionApplication` (
    `id` VARCHAR(191) NOT NULL,
    `courseId` VARCHAR(191) NULL,
    `batchId` VARCHAR(191) NULL,
    `mode` ENUM('ONLINE', 'PHYSICAL', 'HYBRID') NULL,
    `fullName` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(40) NOT NULL,
    `city` VARCHAR(120) NULL,
    `education` VARCHAR(255) NULL,
    `note` TEXT NULL,
    `status` ENUM('NEW', 'CONTACTED', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'NEW',
    `staffNote` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AdmissionApplication_status_createdAt_idx`(`status`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AdmissionApplication` ADD CONSTRAINT `AdmissionApplication_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `Course`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdmissionApplication` ADD CONSTRAINT `AdmissionApplication_batchId_fkey` FOREIGN KEY (`batchId`) REFERENCES `Batch`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
