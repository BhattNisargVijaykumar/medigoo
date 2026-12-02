<?php
require_once __DIR__ . '/config/db.php';

$stmt = $pdo->query("
    SELECT 
        c.id,
        c.name,
        c.address AS location,
        c.phone_number,
        c.is_active,
        c.created_at,
        COALESCE(sp.name, 'N/A') AS plan_name
    FROM medigo_clinic c
    LEFT JOIN clinic_subscription cs ON cs.clinic_id = c.id AND cs.is_active = 1
    LEFT JOIN subscription_plan sp ON sp.id = cs.subscription_id
    GROUP BY c.id
    ORDER BY c.id ASC
");
print_r($stmt->fetchAll());
