<?php
require_once 'db_config.php';

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $id_curso = $_GET['id_curso'] ?? null;
        $sql = "
            SELECT i.*,
                   a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni,
                   c.nombre AS curso_nombre
            FROM inscripciones i
            JOIN alumnos a ON i.id_alumno = a.id_alumno
            JOIN cursos c ON i.id_curso = c.id_curso
        ";
        $params = [];
        if ($id_curso) {
            $sql .= " WHERE i.id_curso = ?";
            $params[] = $id_curso;
        }
        $sql .= " ORDER BY i.fecha_creacion DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->id_alumno) || empty($data->id_curso)) {
            http_response_code(400);
            echo json_encode(["error" => "Se requiere id_alumno e id_curso."]);
            break;
        }
        $stmt = $pdo->prepare("INSERT INTO inscripciones (id_alumno, id_curso, fecha_inscripcion, estado, observaciones) VALUES (?, ?, ?, ?, ?)");
        try {
            $stmt->execute([
                $data->id_alumno,
                $data->id_curso,
                $data->fecha_inscripcion ?? date('Y-m-d'),
                $data->estado ?? 'activa',
                $data->observaciones ?? null
            ]);
            http_response_code(201);
            echo json_encode(["message" => "Inscripción registrada.", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(400);
            echo json_encode(["error" => "El alumno ya está inscripto en ese curso."]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->id_inscripcion) || empty($data->estado)) {
            http_response_code(400);
            echo json_encode(["error" => "Se requiere id_inscripcion y estado."]);
            break;
        }
        $stmt = $pdo->prepare("UPDATE inscripciones SET estado=?, observaciones=? WHERE id_inscripcion=?");
        $stmt->execute([$data->estado, $data->observaciones ?? null, $data->id_inscripcion]);
        echo json_encode(["message" => "Inscripción actualizada."]);
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        $id = $data->id_inscripcion ?? $_GET['id'] ?? null;
        if (!$id) { http_response_code(400); echo json_encode(["error" => "ID no proporcionado."]); break; }
        $pdo->prepare("DELETE FROM inscripciones WHERE id_inscripcion=?")->execute([$id]);
        echo json_encode(["message" => "Inscripción eliminada."]);
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
}
?>
