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
    if ($method === 'GET') {
        // Query total count of clinics using primary key id
        $countStmt = $pdo->query("SELECT COUNT(id) AS total_clinics FROM medigo_clinic");
        $totalResult = $countStmt->fetch();
        $totalClinics = intval($totalResult['total_clinics'] ?? 0);

        // Fetch clinic records joined with clinic_subscription & subscription_plan
        $listStmt = $pdo->query("
            SELECT 
                c.id,
                c.name,
                c.address AS location,
                c.phone_number,
                c.is_active,
                c.created_at,
                COALESCE(sp.name, 'N/A') AS plan_name,
                cs.subscription_id
            FROM medigo_clinic c
            LEFT JOIN clinic_subscription cs ON cs.clinic_id = c.id AND cs.is_active = 1
            LEFT JOIN subscription_plan sp ON sp.id = cs.subscription_id
            GROUP BY c.id
            ORDER BY c.id ASC
        ");
        $clinics = $listStmt->fetchAll();

        // Also fetch active plans for dropdown select
        $plansStmt = $pdo->query("SELECT id, name FROM subscription_plan WHERE is_active = 1 ORDER BY id ASC");
        $plans = $plansStmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "total_clinics" => $totalClinics,
            "clinics" => $clinics,
            "plans" => $plans
        ]);
        exit();

    } elseif ($method === 'POST') {
        $name            = trim($input['name'] ?? '');
        $location        = trim($input['location'] ?? $input['city'] ?? '');
        $phone           = trim($input['phone'] ?? $input['phone_number'] ?? '');
        $status          = isset($input['is_active']) ? intval($input['is_active']) : 1;
        $subscription_id = isset($input['subscription_id']) && $input['subscription_id'] !== '' ? intval($input['subscription_id']) : null;

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Clinic name is required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            INSERT INTO medigo_clinic (name, address, phone_number, is_active) 
            VALUES (:name, :address, :phone, :is_active)
        ");
        $stmt->execute([
            ':name'      => $name,
            ':address'   => $location,
            ':phone'     => $phone,
            ':is_active' => $status
        ]);

        $newId = $pdo->lastInsertId();

        if ($subscription_id && $subscription_id > 0) {
            $subStmt = $pdo->prepare("
                INSERT INTO clinic_subscription (clinic_id, subscription_id, is_active) 
                VALUES (:clinic_id, :sub_id, 1)
            ");
            $subStmt->execute([
                ':clinic_id' => $newId,
                ':sub_id'    => $subscription_id
            ]);
        }

        $countStmt = $pdo->query("SELECT COUNT(id) AS total_clinics FROM medigo_clinic");
        $totalResult = $countStmt->fetch();

        echo json_encode([
            "status" => "success",
            "message" => "Clinic created successfully",
            "clinic_id" => $newId,
            "total_clinics" => intval($totalResult['total_clinics'] ?? 0)
        ]);
        exit();

    } elseif ($method === 'PUT') {
        $id              = intval($input['id'] ?? $_GET['id'] ?? 0);
        $name            = trim($input['name'] ?? '');
        $location        = trim($input['location'] ?? $input['city'] ?? '');
        $phone           = trim($input['phone'] ?? $input['phone_number'] ?? '');
        $status          = isset($input['is_active']) ? intval($input['is_active']) : 1;
        $subscription_id = isset($input['subscription_id']) && $input['subscription_id'] !== '' ? intval($input['subscription_id']) : null;

        if (!$id || empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid Clinic ID and name are required for update."]);
            exit();
        }

        $stmt = $pdo->prepare("
            UPDATE medigo_clinic 
            SET name = :name, address = :address, phone_number = :phone, is_active = :is_active 
            WHERE id = :id
        ");
        $stmt->execute([
            ':name'      => $name,
            ':address'   => $location,
            ':phone'     => $phone,
            ':is_active' => $status,
            ':id'        => $id
        ]);

        if ($subscription_id !== null) {
            // Deactivate previous subscriptions for this clinic
            $deactStmt = $pdo->prepare("UPDATE clinic_subscription SET is_active = 0 WHERE clinic_id = :clinic_id");
            $deactStmt->execute([':clinic_id' => $id]);

            if ($subscription_id > 0) {
                // Insert or activate selected subscription
                $subStmt = $pdo->prepare("
                    INSERT INTO clinic_subscription (clinic_id, subscription_id, is_active) 
                    VALUES (:clinic_id, :sub_id, 1)
                ");
                $subStmt->execute([
                    ':clinic_id' => $id,
                    ':sub_id'    => $subscription_id
                ]);
            }
        }

        echo json_encode([
            "status"  => "success",
            "message" => "Clinic details updated successfully"
        ]);
        exit();

    } elseif ($method === 'DELETE') {
        $id = intval($input['id'] ?? $_GET['id'] ?? 0);

        if (!$id) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Clinic ID is required for deletion."]);
            exit();
        }

        // Delete associated subscriptions
        $delSubStmt = $pdo->prepare("DELETE FROM clinic_subscription WHERE clinic_id = :id");
        $delSubStmt->execute([':id' => $id]);

        // Delete clinic record
        $delStmt = $pdo->prepare("DELETE FROM medigo_clinic WHERE id = :id");
        $delStmt->execute([':id' => $id]);

        echo json_encode([
            "status"  => "success",
            "message" => "Clinic deleted successfully"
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
