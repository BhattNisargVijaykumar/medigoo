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
    // 1. Ensure `medigo_role` table exists with original 3 columns
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `medigo_role` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `role` VARCHAR(50) NOT NULL UNIQUE,
            `name` VARCHAR(100) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    if ($method === 'GET') {
        $stmt = $pdo->query("
            SELECT 
                r.id,
                r.role,
                r.name,
                CONCAT(r.name, ' Portal') AS access_portal,
                COUNT(u.id) AS user_count
            FROM medigo_role r
            LEFT JOIN medigo_users u ON u.role_id = r.id
            GROUP BY r.id, r.role, r.name
            ORDER BY r.id ASC
        ");
        $roles = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "roles"  => $roles
        ]);
        exit();

    } elseif ($method === 'POST') {
        $name     = trim($input['name'] ?? '');
        $role_key = trim($input['role'] ?? strtolower(str_replace(' ', '_', $name)));

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Role name is required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            INSERT INTO medigo_role (role, name) 
            VALUES (:role, :name)
        ");
        $stmt->execute([
            ':role' => $role_key,
            ':name' => $name
        ]);

        echo json_encode([
            "status"  => "success",
            "message" => "Role created successfully",
            "role_id" => $pdo->lastInsertId()
        ]);
        exit();

    } elseif ($method === 'PUT') {
        $id       = intval($input['id'] ?? $_GET['id'] ?? 0);
        $name     = trim($input['name'] ?? '');
        $role_key = trim($input['role'] ?? strtolower(str_replace(' ', '_', $name)));

        if (!$id || empty($name)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid Role ID and name are required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            UPDATE medigo_role 
            SET role = :role, name = :name 
            WHERE id = :id
        ");
        $stmt->execute([
            ':role' => $role_key,
            ':name' => $name,
            ':id'   => $id
        ]);

        echo json_encode([
            "status"  => "success",
            "message" => "Role updated successfully"
        ]);
        exit();

    } elseif ($method === 'DELETE') {
        $id = intval($input['id'] ?? $_GET['id'] ?? 0);

        if (!$id) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Role ID is required for deletion."]);
            exit();
        }

        $delStmt = $pdo->prepare("DELETE FROM medigo_role WHERE id = :id");
        $delStmt->execute([':id' => $id]);

        echo json_encode([
            "status"  => "success",
            "message" => "Role deleted successfully"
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
