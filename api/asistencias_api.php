<?php
// api/asistencias_api.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once 'db_config.php';

$method = $_SERVER['REQUEST_METHOD'];

// -----------------------------------------------
// GET
// -----------------------------------------------
if ($method === 'GET') {
    // ?id_curso=X&fecha=YYYY-MM-DD  → returns enrolled students with their attendance state for that date
    // ?id_curso=X                   → returns summary per date for that course
    // no params                     → returns all attendance records (with student/course names)

    if (isset($_GET['id_curso']) && isset($_GET['fecha'])) {
        $id_curso = (int)$_GET['id_curso'];
        $fecha = $_GET['fecha'];

        // Get all enrolled students for the course, left-joining their attendance record for that date
        $stmt = $pdo->prepare("
            SELECT 
                a.id_alumno,
                a.nombre,
                a.apellido,
                a.dni,
                COALESCE(ast.estado, 'presente') AS estado,
                ast.observaciones,
                ast.id_asistencia
            FROM alumnos a
            INNER JOIN inscripciones i ON i.id_alumno = a.id_alumno AND i.id_curso = :id_curso AND i.estado = 'activa'
            LEFT JOIN asistencias ast ON ast.id_alumno = a.id_alumno AND ast.id_curso = :id_curso2 AND ast.fecha = :fecha
            ORDER BY a.apellido, a.nombre
        ");
        $stmt->execute([':id_curso' => $id_curso, ':id_curso2' => $id_curso, ':fecha' => $fecha]);
        echo json_encode($stmt->fetchAll());

    } elseif (isset($_GET['id_curso'])) {
        // Summary of dates for a course (historial)
        $id_curso = (int)$_GET['id_curso'];
        $stmt = $pdo->prepare("
            SELECT 
                ast.fecha,
                COUNT(*) AS total,
                SUM(ast.estado = 'presente') AS presentes,
                SUM(ast.estado = 'ausente') AS ausentes,
                SUM(ast.estado = 'justificado') AS justificados
            FROM asistencias ast
            WHERE ast.id_curso = :id_curso
            GROUP BY ast.fecha
            ORDER BY ast.fecha DESC
        ");
        $stmt->execute([':id_curso' => $id_curso]);
        echo json_encode($stmt->fetchAll());

    } else {
        // Full list for dashboard stats
        $stmt = $pdo->query("
            SELECT 
                ast.*,
                a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni,
                c.nombre AS curso_nombre
            FROM asistencias ast
            JOIN alumnos a ON a.id_alumno = ast.id_alumno
            JOIN cursos c ON c.id_curso = ast.id_curso
            ORDER BY ast.fecha DESC
        ");
        echo json_encode($stmt->fetchAll());
    }

// -----------------------------------------------
// POST  — bulk save attendance for a course+date
// -----------------------------------------------
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id_curso']) || !isset($data['fecha']) || !isset($data['registros'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Se requieren id_curso, fecha y registros.']);
        exit;
    }

    $id_curso = (int)$data['id_curso'];
    $fecha = $data['fecha'];
    $registros = $data['registros']; // array of {id_alumno, estado, observaciones?}

    try {
        $pdo->beginTransaction();

        $stmt = $pdo->prepare("
            INSERT INTO asistencias (id_alumno, id_curso, fecha, estado, observaciones)
            VALUES (:id_alumno, :id_curso, :fecha, :estado, :observaciones)
            ON DUPLICATE KEY UPDATE estado = VALUES(estado), observaciones = VALUES(observaciones)
        ");

        foreach ($registros as $r) {
            $stmt->execute([
                ':id_alumno'    => (int)$r['id_alumno'],
                ':id_curso'     => $id_curso,
                ':fecha'        => $fecha,
                ':estado'       => $r['estado'] ?? 'presente',
                ':observaciones'=> $r['observaciones'] ?? null,
            ]);
        }

        $pdo->commit();
        echo json_encode(['message' => 'Asistencia guardada correctamente.', 'total' => count($registros)]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Error al guardar: ' . $e->getMessage()]);
    }

// -----------------------------------------------
// DELETE — remove a single attendance record
// -----------------------------------------------
} elseif ($method === 'DELETE') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['id_asistencia'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Se requiere id_asistencia.']);
        exit;
    }
    $stmt = $pdo->prepare("DELETE FROM asistencias WHERE id_asistencia = :id");
    $stmt->execute([':id' => (int)$data['id_asistencia']]);
    echo json_encode(['message' => 'Registro eliminado.']);

} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido.']);
}
