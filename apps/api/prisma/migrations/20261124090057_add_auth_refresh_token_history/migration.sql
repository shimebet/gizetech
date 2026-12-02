-- CreateTable
CREATE TABLE `auth_refresh_token_history` (
    `id` VARCHAR(191) NOT NULL,
    `sessionId` VARCHAR(36) NOT NULL,
    `tokenDigest` CHAR(64) NOT NULL,
    `consumedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `auth_refresh_token_history_tokenDigest_key`(`tokenDigest`),
    INDEX `auth_refresh_token_history_sessionId_consumedAt_idx`(`sessionId`, `consumedAt`),
    INDEX `auth_refresh_token_history_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `auth_refresh_token_history` ADD CONSTRAINT `auth_refresh_token_history_sessionId_fkey` FOREIGN KEY (`sessionId`) REFERENCES `auth_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

