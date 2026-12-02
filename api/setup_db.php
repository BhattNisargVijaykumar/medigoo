<?php
require_once __DIR__ . '/config/db.php';

try {
    // 1. Ensure `medigo_role` table exists with original 3 columns
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `medigo_role` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `role` VARCHAR(50) NOT NULL UNIQUE,
            `name` VARCHAR(100) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $roles = [
        [1, 'super_admin', 'Super Admin'],
        [2, 'admin', 'Admin'],
        [3, 'doctor', 'Doctor'],
        [4, 'reception', 'Reception'],
        [5, 'patient', 'Patient'],
        [6, 'pharmacy', 'Pharmacy'],
        [7, 'clinic', 'Clinic']
    ];

    $roleStmt = $pdo->prepare("
        INSERT INTO `medigo_role` (`id`, `role`, `name`) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);
    ");
    foreach ($roles as $r) {
        $roleStmt->execute($r);
    }

    // 2. Ensure `medigo_users` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `medigo_users` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(100) NULL,
            `email` VARCHAR(150) NOT NULL UNIQUE,
            `hashed_password` VARCHAR(255) NOT NULL,
            `role_id` INT NOT NULL,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (`role_id`) REFERENCES `medigo_role`(`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");



    // 3. Ensure `medigo_clinic` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `medigo_clinic` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(150) NOT NULL,
            `slug` VARCHAR(100) NULL,
            `email` VARCHAR(150) NULL,
            `phone` VARCHAR(50) NULL,
            `plan` VARCHAR(50) DEFAULT 'Standard',
            `city` VARCHAR(100) NULL,
            `status` VARCHAR(20) DEFAULT 'Active',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 4. Ensure `subscription_plan` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `subscription_plan` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(100) NOT NULL UNIQUE,
            `price` DECIMAL(10,2) DEFAULT 0.00,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 5. Ensure `clinic_subscription` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `clinic_subscription` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `clinic_id` INT NOT NULL,
            `plan_id` INT NULL,
            `plan` VARCHAR(50) DEFAULT 'Standard',
            `status` VARCHAR(20) DEFAULT 'active',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 6. Ensure `subscription_plan_details` table exists with FK to `subscription_plan` (Strict 6 columns)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `subscription_plan_details` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `subscription_plan_id` INT NOT NULL,
            `duration_months` INT NOT NULL DEFAULT 1,
            `actual_price` INT NOT NULL DEFAULT 0,
            `offer_price` INT NOT NULL DEFAULT 0,
            `is_active` TINYINT(4) NOT NULL DEFAULT 1,
            FOREIGN KEY (`subscription_plan_id`) REFERENCES `subscription_plan`(`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    echo json_encode([
        "status" => "success",
        "message" => "Database schema (medigo_role, medigo_users, medigo_clinic, subscription_plan, clinic_subscription, subscription_plan_details) successfully verified!"
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
