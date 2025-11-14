<?php
// Endpoint: DELETE /api/delete_task.php
// Objetivo: Remover uma tarefa por ID

require __DIR__ . '/common.php';

exigirMetodo(['DELETE']);
$db = obterDb();

// ID pode vir via JSON ou query string
$dados = obterJson();
$id = 0;
if (isset($dados['id'])) {
    $id = (int)$dados['id'];
} elseif (isset($_GET['id'])) {
    $id = (int)$_GET['id'];
}

if ($id <= 0) {
    erroResposta(400, 'ID da tarefa é obrigatório e deve ser positivo');
}

$sql = 'DELETE FROM tasks WHERE id = ?';
$stmt = $db->prepare($sql);
if (!$stmt) {
    erroResposta(500, 'Falha ao preparar DELETE', ['erro' => $db->error]);
}
$stmt->bind_param('i', $id);

if (!$stmt->execute()) {
    erroResposta(500, 'Falha ao executar DELETE', ['erro' => $stmt->error]);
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
        'removido' => true,
    ],
]);

?>

