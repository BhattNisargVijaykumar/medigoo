<?php
/**
 * Medigo Database Connection Configuration
 * Handles both Local Development (XAMPP/WAMP) and Live Production environment.
 */

// Enable CORS for frontend requests
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Content-Type: application/json; charset=UTF-8");
}

// Handle preflight OPTIONS request
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Function to load environment variables from .env file if available
function loadEnv($path) {
    if (file_exists($path)) {
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            if (strpos(trim($line), '#') === 0) continue;
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value);
            if (!array_key_exists($name, $_SERVER) && !array_key_exists($name, $_ENV)) {
                putenv(sprintf('%s=%s', $name, $value));
                $_ENV[$name] = $value;
                $_SERVER[$name] = $value;
            }
        }
    }
}

// Load .env file from api directory if it exists
loadEnv(__DIR__ . '/../.env');

// Environment Detection & Connection Configuration
$isLocalhost = (php_sapi_name() === 'cli')
               || in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1']) 
               || strpos($_SERVER['HTTP_HOST'] ?? '', 'localhost') !== false;

if (getenv('DB_HOST')) {
    // 1. Environment variables set (recommended for Live deployment or custom settings)
    $db_host = getenv('DB_HOST');
    $db_name = getenv('DB_NAME');
    $db_user = getenv('DB_USER');
    $db_pass = getenv('DB_PASS');
    $db_port = getenv('DB_PORT') ?: '3306';
} elseif ($isLocalhost) {
    // 2. Local Environment (XAMPP / WAMP / phpMyAdmin default settings)
    $db_host = '127.0.0.1';
    $db_name = 'medigoo';
    $db_user = 'root';
    $db_pass = ''; // Default XAMPP MySQL password is empty
    $db_port = '3306';
} else {
    // 3. Live Production Server (Fallback / Default production credentials)
    $db_host = 'localhost'; 
    $db_name = 'your_live_db_name';
    $db_user = 'your_live_db_user';
    $db_pass = 'your_live_db_password';
    $db_port = '3306';
}

// PDO Database Connection Setup
try {
    $dsn = "mysql:host={$db_host};port={$db_port};dbname={$db_name};charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
} catch (PDOException $e) {
    if ($db_name === 'medigoo') {
        try {
            $dsnFallback = "mysql:host={$db_host};port={$db_port};dbname=medigo;charset=utf8mb4";
            $pdo = new PDO($dsnFallback, $db_user, $db_pass, $options);
        } catch (PDOException $ex) {
            $pdo = null;
        }
    }
    if (!isset($pdo) || !$pdo) {
        if (php_sapi_name() !== 'cli') {
            http_response_code(500);
            echo json_encode([
                "status"  => "error",
                "message" => "Database connection failed: " . $e->getMessage()
            ]);
            exit();
        } else {
            die("Database connection failed: " . $e->getMessage() . "\n");
        }
    }
}
