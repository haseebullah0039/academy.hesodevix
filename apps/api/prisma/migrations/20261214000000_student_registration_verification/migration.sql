-- AlterTable: registration identity, admin verification state and extended profile for students.
-- approvalStatus defaults to APPROVED so every existing student keeps access; new registrations are created as PENDING by the API.
ALTER TABLE `StudentProfile`
    ADD COLUMN `fatherName` VARCHAR(100) NULL,
    ADD COLUMN `cnic` VARCHAR(15) NULL,
    ADD COLUMN `approvalStatus` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
    ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `reviewedById` VARCHAR(191) NULL,
    ADD COLUMN `rejectionReason` VARCHAR(500) NULL,
    ADD COLUMN `province` VARCHAR(100) NULL,
    ADD COLUMN `postalCode` VARCHAR(20) NULL,
    ADD COLUMN `emergencyName` VARCHAR(100) NULL,
    ADD COLUMN `emergencyPhone` VARCHAR(30) NULL,
    ADD COLUMN `additionalInfo` TEXT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `StudentProfile_cnic_key` ON `StudentProfile`(`cnic`);

-- CreateIndex
CREATE INDEX `StudentProfile_approvalStatus_idx` ON `StudentProfile`(`approvalStatus`);
