<?php
// Arquivo: api/common.php
// Objetivo: Utilitário comum para os endpoints (CORS, JSON, conexão MySQL, validação)

// Configuração de CORS e headers padrão
// Observação: Em produção, restrinja origens com uma lista explícita.
$origensPermitidas = ['*'];
$origem = $_SERVER['HTTP_ORIGIN'] ?? '*';
if (in_array('*', $origensPermitidas) || in_array($origem, $origensPermitidas, true)) {
    header('Access-Control-Allow-Origin: ' . ($origensPermitidas[0] === '*' ? '*' : $origem));
}
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=utf-8');

// Responder imediatamente preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Função: responder JSON com status e dados
function jsonResposta(int $status, array $dados): void {
    http_response_code($status);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Função: responder erro JSON padronizado
function erroResposta(int $status, string $mensagem, array $detalhes = []): void {
    jsonResposta($status, [
        'sucesso' => false,
        'erro' => [
            'mensagem' => $mensagem,
            'detalhes' => $detalhes,
        ],
    ]);
}

// Função: obter JSON do corpo da requisição como array
function obterJson(): array {
    $entrada = file_get_contents('php://input');
    if (!$entrada) {
        return [];
    }
    $dados = json_decode($entrada, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        erroResposta(400, 'JSON inválido', ['json_error' => json_last_error_msg()]);
    }
    return $dados ?? [];
}

// Função: validar método HTTP permitido
function exigirMetodo(array $metodos): void {
    $metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($metodo, $metodos, true)) {
        erroResposta(405, 'Método não permitido', ['permitidos' => $metodos]);
    }
}

// Função: conexão MySQL usando mysqli com configurações padrão do XAMPP
function obterDb(): mysqli {
    // Leitura de variáveis de ambiente com valores padrão
    $host = getenv('DB_HOST') ?: 'localhost';
    $base = getenv('DB_NAME') ?: 'todo_db';
    $usuario = getenv('DB_USER') ?: 'root';
    $senha = getenv('DB_PASS') ?: '';

    $mysqli = new mysqli($host, $usuario, $senha, $base);
    if ($mysqli->connect_errno) {
        erroResposta(500, 'Falha ao conectar ao banco', ['codigo' => $mysqli->connect_errno, 'erro' => $mysqli->connect_error]);
    }
    // Configurar charset para evitar problemas de acentuação
    if (!$mysqli->set_charset('utf8mb4')) {
        erroResposta(500, 'Falha ao configurar charset', ['erro' => $mysqli->error]);
    }
    return $mysqli;
}

// Funções auxiliares de validação
function validarStatus(string $status): bool {
    return in_array($status, ['todo', 'in_progress', 'done'], true);
}

function validarData(string $data): bool {
    // Aceita formato YYYY-MM-DD
    $dt = DateTime::createFromFormat('Y-m-d', $data);
    return $dt && $dt->format('Y-m-d') === $data;
}

function sanitizarTexto(?string $texto, int $max = 1000): string {
    $texto = trim((string)$texto);
    if (strlen($texto) > $max) {
        $texto = substr($texto, 0, $max);
    }
    return $texto;
}

?>

