<?php
// Endpoint: GET /api/get_tasks.php
// Objetivo: Listar tarefas por mês/ano (padrão: mês atual)

require __DIR__ . '/common.php';

exigirMetodo(['GET']);

$db = obterDb();

// Obter parâmetros de mês/ano com defaults
$mes = isset($_GET['month']) ? (int)$_GET['month'] : (int)date('n');
$ano = isset($_GET['year']) ? (int)$_GET['year'] : (int)date('Y');

if ($mes < 1 || $mes > 12) {
    erroResposta(400, 'Parâmetro month inválido');
}
if ($ano < 1970 || $ano > 2100) {
    erroResposta(400, 'Parâmetro year inválido');
}

// Calcular range de datas (primeiro e último dia do mês)
$inicio = sprintf('%04d-%02d-01', $ano, $mes);
$ultimoDia = (int)date('t', strtotime($inicio));
$fim = sprintf('%04d-%02d-%02d', $ano, $mes, $ultimoDia);

$sql = 'SELECT id, title, description, date, status FROM tasks WHERE date BETWEEN ? AND ? ORDER BY date ASC, id ASC';
$stmt = $db->prepare($sql);
if (!$stmt) {
    erroResposta(500, 'Falha ao preparar consulta', ['erro' => $db->error]);
}
$stmt->bind_param('ss', $inicio, $fim);

if (!$stmt->execute()) {
    erroResposta(500, 'Falha ao executar consulta', ['erro' => $stmt->error]);
}

$resultado = $stmt->get_result();
$tarefas = [];
while ($row = $resultado->fetch_assoc()) {
    // Converter para tipos apropriados
    $tarefas[] = [
        'id' => (int)$row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'date' => $row['date'],
        'status' => $row['status'],
    ];
}

$stmt->close();
$db->close();

jsonResposta(200, [
    'sucesso' => true,
    'filtro' => [
        'month' => $mes,
        'year' => $ano,
        'start' => $inicio,
        'end' => $fim,
    ],
    'data' => $tarefas,
]);

?>

