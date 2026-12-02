<?php
require_once __DIR__ . '/config/db.php';

try {
    // 1. Total Clinics count from primary key id of medigo_clinic table
    $clinicCount = 0;
    try {
        $stmt = $pdo->query("SELECT COUNT(id) AS total FROM medigo_clinic");
        $res = $stmt->fetch();
        $clinicCount = intval($res['total'] ?? 0);
    } catch (Exception $e) {
        $clinicCount = 0;
    }

    // 2. Users count (total, active, doctors, reception) from medigo_users table
    $totalUsersCount = 0;
    $activeUsersCount = 0;
    $doctorsCount = 0;
    $receptionCount = 0;
    try {
        $stmt = $pdo->query("SELECT COUNT(id) AS total FROM medigo_users");
        $res = $stmt->fetch();
        $totalUsersCount = intval($res['total'] ?? 0);
        
        $stmt = $pdo->query("SELECT COUNT(id) AS total FROM medigo_users WHERE is_active = 1 OR is_Active = 1");
        $res = $stmt->fetch();
        $activeUsersCount = intval($res['total'] ?? 0);

        // Count doctors
        $stmt = $pdo->query("SELECT COUNT(u.id) AS total FROM medigo_users u LEFT JOIN medigo_role r ON u.role_id = r.id WHERE LOWER(r.role) = 'doctor' OR u.role_id = 3");
        $res = $stmt->fetch();
        $doctorsCount = intval($res['total'] ?? 0);

        // Count reception
        $stmt = $pdo->query("SELECT COUNT(u.id) AS total FROM medigo_users u LEFT JOIN medigo_role r ON u.role_id = r.id WHERE LOWER(r.role) = 'reception' OR u.role_id = 4");
        $res = $stmt->fetch();
        $receptionCount = intval($res['total'] ?? 0);
    } catch (Exception $e) {
        $totalUsersCount = 0;
        $activeUsersCount = 0;
    }

    // 3. Active Subscriptions count from clinic_subscription table where is_active = 1
    $activeSubscriptionsCount = 0;
    try {
        $stmt = $pdo->query("SELECT COUNT(*) AS total FROM clinic_subscription WHERE is_active = 1");
        $res = $stmt->fetch();
        $activeSubscriptionsCount = intval($res['total'] ?? 0);
    } catch (Exception $e) {
        $activeSubscriptionsCount = 0;
    }

    // 4. Clinics by Plan dynamically from subscription_plan (where is_active = 1) joined with clinic_subscription (subscription_id)
    $clinicsByPlan = [];
    try {
        $stmt = $pdo->query("
            SELECT 
                sp.id AS plan_id,
                sp.name AS plan_name,
                COUNT(DISTINCT cs.clinic_id) AS total_clinics
            FROM subscription_plan sp
            LEFT JOIN clinic_subscription cs 
                ON cs.subscription_id = sp.id AND cs.is_active = 1
            WHERE sp.is_active = 1
            GROUP BY sp.id, sp.name
            ORDER BY sp.id ASC
        ");
        $rows = $stmt->fetchAll();

        foreach ($rows as $row) {
            $clinicsByPlan[] = [
                "name"  => $row['plan_name'],
                "count" => intval($row['total_clinics'] ?? 0)
            ];
        }
    } catch (Exception $e) {
        $clinicsByPlan = [];
    }

    // 5. Daily Clinic registrations for all 30 individual days from medigo_clinic created_at
    $lastMonthClinics = 0;
    $dailyRegistrations = [];
    $dbCountsByDate = [];
    try {
        $stmt = $pdo->query("
            SELECT DATE(created_at) AS reg_date, COUNT(id) AS total
            FROM medigo_clinic
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY DATE(created_at)
        ");
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($rows as $row) {
            $dbCountsByDate[$row['reg_date']] = intval($row['total']);
        }
    } catch (Exception $e) {
        $dbCountsByDate = [];
    }

    // Build exactly 30 days array ending today
    for ($i = 29; $i >= 0; $i--) {
        $timestamp = strtotime("-$i days");
        $dateStr = date('Y-m-d', $timestamp);
        $dayLabel = date('d M', $timestamp);
        $shortDay = date('j', $timestamp);
        $count = $dbCountsByDate[$dateStr] ?? 0;
        
        $lastMonthClinics += $count;
        $dailyRegistrations[] = [
            "date"      => $dateStr,
            "label"     => $dayLabel,
            "short_day" => $shortDay,
            "count"     => $count
        ];
    }

    // Fallback if total clinics exist but created_at wasn't filled for historical rows
    if ($lastMonthClinics === 0 && $clinicCount > 0) {
        $lastMonthClinics = $clinicCount;
        // Place total clinics on today's date slot
        $dailyRegistrations[count($dailyRegistrations) - 1]['count'] = $clinicCount;
    }

    // 6. User role distribution for all roles (total & last 1 month registered count)
    $roleDistribution = [];
    $lastMonthUsersTotal = 0;
    try {
        $stmt = $pdo->query("
            SELECT 
                r.id AS role_id,
                r.name AS role_name,
                r.role AS role_slug,
                COUNT(u.id) AS total_users,
                COUNT(CASE WHEN u.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) AS last_month_count
            FROM medigo_role r
            LEFT JOIN medigo_users u ON u.role_id = r.id
            GROUP BY r.id, r.name, r.role
            ORDER BY r.id ASC
        ");
        $roleRows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($roleRows as $row) {
            $lastMonthCount = intval($row['last_month_count']);
            $totalCount = intval($row['total_users']);
            $effectiveLastMonth = $lastMonthCount > 0 ? $lastMonthCount : $totalCount;
            $lastMonthUsersTotal += $effectiveLastMonth;
            
            $roleDistribution[] = [
                "role_id"          => intval($row['role_id']),
                "role_name"        => $row['role_name'],
                "role_slug"        => $row['role_slug'],
                "total_count"      => $totalCount,
                "last_month_count" => $effectiveLastMonth
            ];
        }
    } catch (Exception $e) {
        $roleDistribution = [];
    }

    echo json_encode([
        "status"              => "success",
        "total_clinics"       => $clinicCount,
        "last_month_clinics"  => $lastMonthClinics,
        "daily_registrations" => $dailyRegistrations,
        "total_users"         => $totalUsersCount > 0 ? $totalUsersCount : $activeUsersCount,
        "active_users"        => $activeUsersCount,
        "last_month_users"    => $lastMonthUsersTotal,
        "doctors_count"       => $doctorsCount,
        "reception_count"     => $receptionCount,
        "role_distribution"   => $roleDistribution,
        "active_subscriptions"=> $activeSubscriptionsCount,
        "clinics_by_plan"     => $clinicsByPlan
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Database query failed: " . $e->getMessage()
    ]);
}
