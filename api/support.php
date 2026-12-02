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
    // Ensure `help_support` table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `help_support` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `subject` VARCHAR(255) NOT NULL,
            `clinic_id` INT NULL,
            `priority` TINYINT(4) NOT NULL DEFAULT 2,
            `status` TINYINT(4) NOT NULL DEFAULT 1,
            `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
            `last_updated` DATETIME NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    if ($method === 'GET') {
        $stmt = $pdo->query("
            SELECT 
                hs.id,
                hs.subject,
                hs.clinic_id,
                COALESCE(c.name, 'General Support') AS clinic_name,
                hs.priority,
                hs.status,
                hs.created_at,
                hs.last_updated
            FROM help_support hs
            LEFT JOIN medigo_clinic c ON c.id = hs.clinic_id
            ORDER BY hs.id DESC
        ");
        $rawTickets = $stmt->fetchAll();

        $tickets = [];
        $priorityMap = [1 => 'Low', 2 => 'Medium', 3 => 'High', 4 => 'Urgent'];
        $statusMap   = [1 => 'Open', 2 => 'In Progress', 3 => 'Resolved', 4 => 'Closed'];

        foreach ($rawTickets as $t) {
            $pVal = is_numeric($t['priority']) ? intval($t['priority']) : $t['priority'];
            $sVal = is_numeric($t['status']) ? intval($t['status']) : $t['status'];

            $pStr = is_int($pVal) ? ($priorityMap[$pVal] ?? 'Medium') : $pVal;
            $sStr = is_int($sVal) ? ($statusMap[$sVal] ?? 'Open') : $sVal;

            $tickets[] = [
                "id"            => intval($t['id']),
                "subject"       => $t['subject'],
                "clinic_id"     => $t['clinic_id'],
                "clinic_name"   => $t['clinic_name'],
                "priority_code" => $pVal,
                "priority"      => $pStr,
                "status_code"   => $sVal,
                "status"        => $sStr,
                "created_at"    => $t['created_at'],
                "last_updated"  => $t['last_updated']
            ];
        }

        // Fetch clinics for modal select
        $clinicsStmt = $pdo->query("SELECT id, name FROM medigo_clinic ORDER BY id ASC");
        $clinics = $clinicsStmt->fetchAll();

        echo json_encode([
            "status"  => "success",
            "tickets" => $tickets,
            "clinics" => $clinics
        ]);
        exit();

    } elseif ($method === 'POST') {
        $subject   = trim($input['subject'] ?? '');
        $clinic_id = isset($input['clinic_id']) && $input['clinic_id'] !== '' ? intval($input['clinic_id']) : null;
        $priority  = intval($input['priority'] ?? 2);
        $status    = intval($input['status'] ?? 1);

        if (empty($subject)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Ticket subject is required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            INSERT INTO help_support (subject, clinic_id, priority, status) 
            VALUES (:subject, :clinic_id, :priority, :status)
        ");
        $stmt->execute([
            ':subject'   => $subject,
            ':clinic_id' => $clinic_id,
            ':priority'  => $priority,
            ':status'    => $status
        ]);

        echo json_encode([
            "status"    => "success",
            "message"   => "Support ticket created successfully",
            "ticket_id" => $pdo->lastInsertId()
        ]);
        exit();

    } elseif ($method === 'PUT') {
        $id        = intval($input['id'] ?? $_GET['id'] ?? 0);
        $subject   = trim($input['subject'] ?? '');
        $clinic_id = isset($input['clinic_id']) && $input['clinic_id'] !== '' ? intval($input['clinic_id']) : null;
        $priority  = intval($input['priority'] ?? 2);
        $status    = intval($input['status'] ?? 1);

        if (!$id || empty($subject)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid Ticket ID and subject are required."]);
            exit();
        }

        $stmt = $pdo->prepare("
            UPDATE help_support 
            SET subject = :subject, clinic_id = :clinic_id, priority = :priority, status = :status, last_updated = NOW() 
            WHERE id = :id
        ");
        $stmt->execute([
            ':subject'   => $subject,
            ':clinic_id' => $clinic_id,
            ':priority'  => $priority,
            ':status'    => $status,
            ':id'        => $id
        ]);

        echo json_encode([
            "status"  => "success",
            "message" => "Support ticket updated successfully"
        ]);
        exit();

    } elseif ($method === 'DELETE') {
        $id = intval($input['id'] ?? $_GET['id'] ?? 0);

        if (!$id) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Ticket ID is required for deletion."]);
            exit();
        }

        $delStmt = $pdo->prepare("DELETE FROM help_support WHERE id = :id");
        $delStmt->execute([':id' => $id]);

        echo json_encode([
            "status"  => "success",
            "message" => "Support ticket deleted successfully"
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
