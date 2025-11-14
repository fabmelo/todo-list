<?php
// Endpoint: POST /api/create_task.php
// Objetivo: Criar uma nova tarefa

require __DIR__ . '/common.php';

exigirMetodo(['POST']);
$db = obterDb();

$dados = obterJson();

// Validação dos campos obrigatórios
$titulo = sanitizarTexto($dados['title'] ?? '', 255);
$descricao = sanitizarTexto($dados['description'] ?? '', 2000);
$data = $dados['date'] ?? '';
$status = $dados['status'] ?? '';

if ($titulo === '') {
    erroResposta(400, 'Título é obrigatório');
}
if (!validarData($data)) {
    erroResposta(400, 'Data inválida. Use YYYY-MM-DD');
}
if (!validarStatus($status)) {
    erroResposta(400, 'Status inválido. Use: todo | in_progress | done');
}

$sql = 'INSERT INTO tasks (title, description, date, status) VALUES (?, ?, ?, ?)';
$stmt = $db->prepare($sql);
if (!$stmt) {
    erroResposta(500, 'Falha ao preparar INSERT', ['erro' => $db->error]);
}
$stmt->bind_param('ssss', $titulo, $descricao, $data, $status);

if (!$stmt->execute()) {
    erroResposta(500, 'Falha ao executar INSERT', ['erro' => $stmt->error]);
}

$id = $stmt->insert_id;
$stmt->close();

// Retornar recurso criado
jsonResposta(201, [
    'sucesso' => true,
    'data' => [
        'id' => (int)$id,
        'title' => $titulo,
        'description' => $descricao,
        'date' => $data,
        'status' => $status,
    ],
]);

?>

