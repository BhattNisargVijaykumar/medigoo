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
        // Fetch all users joined with role
        $stmt = $pdo->query("
            SELECT 
                u.id,
                u.email,
                u.role_id,
                u.is_active,
                u.created_at,
                r.role AS role_slug,
                r.name AS role_name
            FROM medigo_users u
            LEFT JOIN medigo_role r ON r.id = u.role_id
            ORDER BY u.id ASC
        ");
        $rawUsers = $stmt->fetchAll();

        $users = [];
        $totalUsers = count($rawUsers);
        $adminCount = 0;
        $doctorCount = 0;
        $receptionCount = 0;
        $patientCount = 0;
        $pharmacyCount = 0;
        $inactiveCount = 0;

        foreach ($rawUsers as $u) {
            $roleId = intval($u['role_id']);
            $isAct = intval($u['is_active']);

            if ($isAct === 0) {
                $inactiveCount++;
            }
            if ($roleId === 1 || $roleId === 2) {
                $adminCount++;
            } elseif ($roleId === 3) {
                $doctorCount++;
            } elseif ($roleId === 4) {
                $receptionCount++;
            } elseif ($roleId === 5) {
                $patientCount++;
            } elseif ($roleId === 6) {
                $pharmacyCount++;
            }

            // Derive display name from email prefix
            $emailPrefix = explode('@', $u['email'])[0];
            $displayName = ucwords(str_replace(['.', '_', '-'], ' ', $emailPrefix));

            $users[] = [
                "id"         => intval($u['id']),
                "name"       => $displayName,
                "email"      => $u['email'],
                "role_id"    => $roleId,
                "role_slug"  => $u['role_slug'] ?? '',
                "role_name"  => $u['role_name'] ?? 'User',
                "is_active"  => $isAct,
                "created_at" => $u['created_at']
            ];
        }

        echo json_encode([
            "status" => "success",
            "users"  => $users,
            "counts" => [
                "all"       => $totalUsers,
                "admins"    => $adminCount,
                "doctors"   => $doctorCount,
                "reception" => $receptionCount,
                "patient"   => $patientCount,
                "pharmacy"  => $pharmacyCount,
                "inactive"  => $inactiveCount
            ]
        ]);
        exit();

    } elseif ($method === 'POST') {
        $email     = trim($input['email'] ?? '');
        $password  = trim($input['password'] ?? '123456');
        $role_id   = intval($input['role_id'] ?? 2);
        $is_active = isset($input['is_active']) ? intval($input['is_active']) : 1;

        if (empty($email)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Email is required."]);
            exit();
        }

        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        $stmt = $pdo->prepare("
            INSERT INTO medigo_users (email, hashed_password, role_id, is_active) 
            VALUES (:email, :hash, :role_id, :is_active)
        ");
        $stmt->execute([
            ':email'     => $email,
            ':hash'      => $hashedPassword,
            ':role_id'   => $role_id,
            ':is_active' => $is_active
        ]);

        echo json_encode([
            "status"  => "success",
            "message" => "User created successfully",
            "user_id" => $pdo->lastInsertId()
        ]);
        exit();

    } elseif ($method === 'PUT') {
        $id        = intval($input['id'] ?? $_GET['id'] ?? 0);
        $email     = trim($input['email'] ?? '');
        $role_id   = intval($input['role_id'] ?? 2);
        $is_active = isset($input['is_active']) ? intval($input['is_active']) : 1;
        $password  = trim($input['password'] ?? '');

        if (!$id || empty($email)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid User ID and email are required."]);
            exit();
        }

        if (!empty($password)) {
            $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("
                UPDATE medigo_users 
                SET email = :email, hashed_password = :hash, role_id = :role_id, is_active = :is_active 
                WHERE id = :id
            ");
            $stmt->execute([
                ':email'     => $email,
                ':hash'      => $hashedPassword,
                ':role_id'   => $role_id,
                ':is_active' => $is_active,
                ':id'        => $id
            ]);
        } else {
            $stmt = $pdo->prepare("
                UPDATE medigo_users 
                SET email = :email, role_id = :role_id, is_active = :is_active 
                WHERE id = :id
            ");
            $stmt->execute([
                ':email'     => $email,
                ':role_id'   => $role_id,
                ':is_active' => $is_active,
                ':id'        => $id
            ]);
        }

        echo json_encode([
            "status"  => "success",
            "message" => "User details updated successfully"
        ]);
        exit();

    } elseif ($method === 'DELETE') {
        $id = intval($input['id'] ?? $_GET['id'] ?? 0);

        if (!$id) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "User ID is required for deletion."]);
            exit();
        }

        $delStmt = $pdo->prepare("DELETE FROM medigo_users WHERE id = :id");
        $delStmt->execute([':id' => $id]);

        echo json_encode([
            "status"  => "success",
            "message" => "User deleted successfully"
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
