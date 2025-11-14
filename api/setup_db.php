<?php
// Endpoint: GET /api/setup_db.php
// Objetivo: Criar banco de dados e tabela 'tasks' se não existirem

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

$host = getenv('DB_HOST') ?: 'localhost';
$base = getenv('DB_NAME') ?: 'todo_db';
$usuario = getenv('DB_USER') ?: 'root';
$senha = getenv('DB_PASS') ?: '';

function out(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Conectar sem selecionar DB
$link = new mysqli($host, $usuario, $senha);
if ($link->connect_errno) {
    out(500, ['sucesso' => false, 'erro' => 'Falha ao conectar ao MySQL', 'detalhes' => $link->connect_error]);
}

// Criar DB
$sqlDb = "CREATE DATABASE IF NOT EXISTS `$base` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
if (!$link->query($sqlDb)) {
    out(500, ['sucesso' => false, 'erro' => 'Falha ao criar banco', 'detalhes' => $link->error]);
}

// Selecionar DB
if (!$link->select_db($base)) {
    out(500, ['sucesso' => false, 'erro' => 'Falha ao selecionar banco', 'detalhes' => $link->error]);
}

// Criar tabela tasks
$sqlTable = <<<SQL
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  date DATE NOT NULL,
  status ENUM('todo','in_progress','done') NOT NULL DEFAULT 'todo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;

if (!$link->query($sqlTable)) {
    out(500, ['sucesso' => false, 'erro' => 'Falha ao criar tabela', 'detalhes' => $link->error]);
}

// Índices
$link->query("CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(date)");
$link->query("CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)");

out(200, ['sucesso' => true, 'mensagem' => 'Banco e tabela prontos', 'banco' => $base]);

?>

