<?php
require_once __DIR__ . '/config/db.php';

// Accept JSON payload or standard POST
$input = json_decode(file_get_contents("php://input"), true) ?: $_POST;

$email       = trim($input['email'] ?? '');
$password    = trim($input['password'] ?? '');
$role_id_req = isset($input['role_id']) ? intval($input['role_id']) : null;
$role_slug   = trim($input['role_slug'] ?? '');

// Map role slug to role_id
$role_map = [
    'admin'       => 2,
    'doctor'      => 3,
    'reception'   => 4,
    'patient'     => 5,
    'pharmacy'    => 6
];

if (!$role_id_req && !empty($role_slug) && isset($role_map[$role_slug])) {
    $role_id_req = $role_map[$role_slug];
}

// Validation
if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        "status"  => "error",
        "message" => "Email and password are required."
    ]);
    exit();
}

try {
    // 1. Fetch user by email from `medigo_users` table
    $stmt = $pdo->prepare("
        SELECT u.*, r.role as role_slug, r.name as role_name 
        FROM medigo_users u 
        LEFT JOIN medigo_role r ON u.role_id = r.id 
        WHERE u.email = :email 
        LIMIT 1
    ");
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode([
            "status"  => "error",
            "message" => "Invalid email or password."
        ]);
        exit();
    }

    // 2. Validate Role ID condition
    // For Admin (role_id 2), allow both role_id 1 (super admin) and role_id 2 (admin)
    $user_role_id = intval($user['role_id']);
    if ($role_id_req !== null) {
        $is_admin_match = ($role_id_req === 2 && ($user_role_id === 1 || $user_role_id === 2));
        $is_exact_match = ($user_role_id === $role_id_req);

        if (!$is_admin_match && !$is_exact_match) {
            http_response_code(403);
            echo json_encode([
                "status"        => "error",
                "message"       => "Access Denied: Your account does not have permission for this portal."
            ]);
            exit();
        }
    }

    // 3. Validate Hashed Password (supports both `hashed_password` and `password` column names)
    $storedPass = $user['hashed_password'] ?? $user['password'] ?? '';
    $password_valid = password_verify($password, $storedPass);

    // Fallback check for raw plain-text imported passwords (and automatically hash them)
    if (!$password_valid && $password === $storedPass) {
        $password_valid = true;
        // Upgrade legacy password to secure BCRYPT hash
        $new_hash = password_hash($password, PASSWORD_BCRYPT);
        $passCol = isset($user['hashed_password']) ? 'hashed_password' : 'password';
        $updateStmt = $pdo->prepare("UPDATE medigo_users SET {$passCol} = :hash WHERE id = :id");
        $updateStmt->execute([':hash' => $new_hash, ':id' => $user['id']]);
    }

    if (!$password_valid) {
        http_response_code(401);
        echo json_encode([
            "status"  => "error",
            "message" => "Invalid email or password."
        ]);
        exit();
    }

    // 4. SERVER-SIDE REDIRECTION & ROLE EVALUATION (PHP Security Logic)
    // Server computes authoritative redirect URL and target portal slug based on user's database role_id
    $redirect_url = '/admin';
    $portal_slug = 'admin';

    switch ($user_role_id) {
        case 1:
            $redirect_url = '/';
            $portal_slug = 'superadmin';
            break;
        case 2:
            $redirect_url = '/admin';
            $portal_slug = 'admin';
            break;
        case 3:
            $redirect_url = '/doctor';
            $portal_slug = 'doctor';
            break;
        case 4:
            $redirect_url = '/reception';
            $portal_slug = 'reception';
            break;
        case 5:
            $redirect_url = '/patient';
            $portal_slug = 'patient';
            break;
        case 6:
            $redirect_url = '/pharmacy';
            $portal_slug = 'pharmacy';
            break;
    }

    unset($user['hashed_password']);
    unset($user['password']); // Never expose password in response
    $session_token = bin2hex(random_bytes(32));

    echo json_encode([
        "status"        => "success",
        "message"       => "Login successful",
        "token"         => $session_token,
        "redirect_url"  => $redirect_url,
        "portal_slug"   => $portal_slug,
        "user"          => [
            "id"          => $user['id'],
            "name"        => $user['name'] ?? $user['username'] ?? explode('@', $user['email'])[0],
            "email"       => $user['email'],
            "role_id"     => $user_role_id,
            "role_slug"   => $user['role_slug'] ?? '',
            "role_name"   => $user['role_name'] ?? ''
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
