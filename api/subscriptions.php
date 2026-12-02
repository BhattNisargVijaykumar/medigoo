<?php
require_once __DIR__ . '/config/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$input = json_decode(file_get_contents("php://input"), true) ?: $_POST;

if (isset($input['_method'])) {
    $method = strtoupper($input['_method']);
} elseif (isset($_GET['action'])) {
    if ($_GET['action'] === 'delete') $method = 'DELETE';
    elseif ($_GET['action'] === 'update') $method = 'PUT';
}

try {
    // 1. Ensure `subscription_plan` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `subscription_plan` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(255) NOT NULL,
            `description` TEXT NULL,
            `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
            `is_popular` TINYINT(4) NOT NULL DEFAULT 0,
            `is_active` TINYINT(4) NOT NULL DEFAULT 1
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 2. Ensure `subscription_plan_details` table exists with FK to `subscription_plan`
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

    if ($method === 'GET') {
        // Fetch all plans joined with subscription_plan_details
        $stmt = $pdo->query("
            SELECT 
                sp.id,
                sp.name,
                sp.description,
                sp.is_popular,
                sp.is_active,
                spd.id AS detail_id,
                spd.subscription_plan_id,
                COALESCE(spd.duration_months, 1) AS duration_months,
                COALESCE(spd.actual_price, 0) AS actual_price,
                COALESCE(spd.offer_price, 0) AS offer_price,
                COALESCE(spd.is_active, sp.is_active) AS detail_is_active
            FROM subscription_plan sp
            LEFT JOIN subscription_plan_details spd ON spd.subscription_plan_id = sp.id
            ORDER BY sp.id ASC
        ");
        $plans = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "plans"  => $plans
        ]);
        exit();

    } elseif ($method === 'POST') {
        $name            = trim($input['name'] ?? '');
        $code            = trim($input['code'] ?? strtolower(str_replace(' ', '_', $name)));
        $description     = trim($input['description'] ?? '');
        $offer_price     = intval($input['offer_price'] ?? $input['price'] ?? 0);
        $actual_price    = intval($input['actual_price'] ?? intval($offer_price * 1.5));
        $duration_months = intval($input['duration_months'] ?? 1);
        $is_popular      = isset($input['is_popular']) ? intval($input['is_popular']) : 0;
        $is_active       = isset($input['is_active']) ? intval($input['is_active']) : 1;

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Plan name is required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            INSERT INTO subscription_plan (name, code, description, is_popular, is_active) 
            VALUES (:name, :code, :description, :is_popular, :is_active)
        ");
        $stmt->execute([
            ':name'        => $name,
            ':code'        => $code,
            ':description' => $description,
            ':is_popular'  => $is_popular,
            ':is_active'   => $is_active
        ]);

        $plan_id = $pdo->lastInsertId();

        // Insert into subscription_plan_details (exact 6 columns)
        $detailStmt = $pdo->prepare("
            INSERT INTO subscription_plan_details (subscription_plan_id, duration_months, actual_price, offer_price, is_active) 
            VALUES (:subscription_plan_id, :duration_months, :actual_price, :offer_price, :is_active)
        ");
        $detailStmt->execute([
            ':subscription_plan_id' => $plan_id,
            ':duration_months'      => $duration_months,
            ':actual_price'         => $actual_price,
            ':offer_price'          => $offer_price,
            ':is_active'            => $is_active
        ]);

        echo json_encode([
            "status"  => "success",
            "message" => "Subscription plan created successfully",
            "plan_id" => $plan_id
        ]);
        exit();

    } elseif ($method === 'PUT') {
        $id              = intval($input['id'] ?? $_GET['id'] ?? 0);
        $name            = trim($input['name'] ?? '');
        $code            = trim($input['code'] ?? strtolower(str_replace(' ', '_', $name)));
        $description     = trim($input['description'] ?? '');
        $offer_price     = intval($input['offer_price'] ?? $input['price'] ?? 0);
        $actual_price    = intval($input['actual_price'] ?? 0);
        $duration_months = intval($input['duration_months'] ?? 1);
        $is_popular      = isset($input['is_popular']) ? intval($input['is_popular']) : 0;
        $is_active       = isset($input['is_active']) ? intval($input['is_active']) : 1;

        if (!$id || empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid Plan ID and name are required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            UPDATE subscription_plan 
            SET name = :name, code = :code, description = :description, is_popular = :is_popular, is_active = :is_active 
            WHERE id = :id
        ");
        $stmt->execute([
            ':name'        => $name,
            ':code'        => $code,
            ':description' => $description,
            ':is_popular'  => $is_popular,
            ':is_active'   => $is_active,
            ':id'          => $id
        ]);

        // Check if detail row exists
        $checkStmt = $pdo->prepare("SELECT id FROM subscription_plan_details WHERE subscription_plan_id = :id");
        $checkStmt->execute([':id' => $id]);
        $hasDetail = $checkStmt->fetch();

        if ($hasDetail) {
            $updDetail = $pdo->prepare("
                UPDATE subscription_plan_details 
                SET duration_months = :duration_months,
                    actual_price = :actual_price,
                    offer_price = :offer_price,
                    is_active = :is_active
                WHERE subscription_plan_id = :id
            ");
            $updDetail->execute([
                ':duration_months' => $duration_months,
                ':actual_price'    => $actual_price,
                ':offer_price'     => $offer_price,
                ':is_active'       => $is_active,
                ':id'              => $id
            ]);
        } else {
            $insDetail = $pdo->prepare("
                INSERT INTO subscription_plan_details (subscription_plan_id, duration_months, actual_price, offer_price, is_active) 
                VALUES (:id, :duration_months, :actual_price, :offer_price, :is_active)
            ");
            $insDetail->execute([
                ':id'              => $id,
                ':duration_months' => $duration_months,
                ':actual_price'    => $actual_price,
                ':offer_price'     => $offer_price,
                ':is_active'       => $is_active
            ]);
        }

        echo json_encode([
            "status"  => "success",
            "message" => "Subscription plan updated successfully"
        ]);
        exit();

    } elseif ($method === 'DELETE') {
        $id = intval($input['id'] ?? $_GET['id'] ?? 0);

        if (!$id) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Plan ID is required for deletion."]);
            exit();
        }

        $delStmt = $pdo->prepare("DELETE FROM subscription_plan WHERE id = :id");
        $delStmt->execute([':id' => $id]);

        echo json_encode([
            "status"  => "success",
            "message" => "Subscription plan deleted successfully"
        ]);
        exit();
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}



