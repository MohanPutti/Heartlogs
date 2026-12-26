-- AlterTable
ALTER TABLE `Entry` MODIFY `title` VARCHAR(2048) NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE `User` ADD COLUMN `encRecoveryWrappedKey` TEXT NULL,
    ADD COLUMN `encSalt` VARCHAR(191) NULL,
    ADD COLUMN `encWrappedKey` TEXT NULL,
    ADD COLUMN `plusUntil` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `PlusOrder` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `plan` VARCHAR(191) NOT NULL,
    `amount` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'created',
    `razorpayOrderId` VARCHAR(191) NOT NULL,
    `razorpayPaymentId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PlusOrder_razorpayOrderId_key`(`razorpayOrderId`),
    INDEX `PlusOrder_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PlusOrder` ADD CONSTRAINT `PlusOrder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
