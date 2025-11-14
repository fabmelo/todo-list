<?php
// Endpoint: PUT/PATCH /api/update_task.php
// Objetivo: Atualizar campos de uma tarefa existente

require __DIR__ . '/common.php';

exigirMetodo(['PUT', 'PATCH']);
$db = obterDb();

$dados = obterJson();

$id = isset($dados['id']) ? (int)$dados['id'] : 0;
if ($id <= 0) {
    erroResposta(400, 'ID da tarefa é obrigatório e deve ser positivo');
}

// Campos opcionais para atualização
$titulo = array_key_exists('title', $dados) ? sanitizarTexto($dados['title'], 255) : null;
$descricao = array_key_exists('description', $dados) ? sanitizarTexto($dados['description'], 2000) : null;
$data = array_key_exists('date', $dados) ? $dados['date'] : null;
$status = array_key_exists('status', $dados) ? $dados['status'] : null;

$campos = [];
$tipos = '';
$valores = [];

if ($titulo !== null) { $campos[] = 'title = ?'; $tipos .= 's'; $valores[] = $titulo; }
if ($descricao !== null) { $campos[] = 'description = ?'; $tipos .= 's'; $valores[] = $descricao; }
if ($data !== null) {
    if (!validarData($data)) { erroResposta(400, 'Data inválida. Use YYYY-MM-DD'); }
    $campos[] = 'date = ?'; $tipos .= 's'; $valores[] = $data;
}
if ($status !== null) {
    if (!validarStatus($status)) { erroResposta(400, 'Status inválido. Use: todo | in_progress | done'); }
    $campos[] = 'status = ?'; $tipos .= 's'; $valores[] = $status;
}

if (empty($campos)) {
    erroResposta(400, 'Nenhum campo para atualizar');
}

$sql = 'UPDATE tasks SET ' . implode(', ', $campos) . ' WHERE id = ?';
$tipos .= 'i';
$valores[] = $id;

$stmt = $db->prepare($sql);
if (!$stmt) {
    erroResposta(500, 'Falha ao preparar UPDATE', ['erro' => $db->error]);
}

// bind_param exige argumentos separados; usar unpack
$stmt->bind_param($tipos, ...$valores);

if (!$stmt->execute()) {
    erroResposta(500, 'Falha ao executar UPDATE', ['erro' => $stmt->error]);
}

if ($stmt->affected_rows === 0) {
    erroResposta(404, 'Tarefa não encontrada');
}

$stmt->close();
$db->close();

jsonResposta(200, [
    'sucesso' => true,
    'data' => [
        'id' => $id,
        'atualizado' => array_keys(array_filter([
            'title' => $titulo !== null,
            'description' => $descricao !== null,
            'date' => $data !== null,
            'status' => $status !== null,
        ])),
    ],
]);

?>

