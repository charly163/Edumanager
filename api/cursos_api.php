<?php
require_once 'db_config.php';

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT c.*, p.nombre as profesor_nombre, p.apellido as profesor_apellido FROM cursos c LEFT JOIN profesores p ON c.id_profesor_asignado = p.id_profesor ORDER BY c.nombre ASC");
        $cursos = $stmt->fetchAll();
        echo json_encode($cursos);
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if (!empty($data->nombre)) {
            $stmt = $pdo->prepare("INSERT INTO cursos (nombre, nro_curso, anio, descripcion, id_profesor_asignado, capacidad, aula, dias_horarios, planificacion_pdf_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            try {
                $stmt->execute([
                    $data->nombre,
                    $data->nro_curso ?? null,
                    $data->anio ?? null,
                    $data->descripcion ?? null,
                    $data->id_profesor_asignado ?? null,
                    $data->capacidad ?? 30,
                    $data->aula ?? null,
                    $data->dias_horarios ?? null,
                    $data->planificacion_pdf_url ?? null
                ]);
                http_response_code(201);
                echo json_encode(["message" => "Curso creado correctamente.", "id" => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al crear curso. Detalle: " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos. Se requiere nombre."]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if (!empty($data->id_curso) && !empty($data->nombre)) {
            $stmt = $pdo->prepare("UPDATE cursos SET nombre=?, nro_curso=?, anio=?, descripcion=?, id_profesor_asignado=?, capacidad=?, aula=?, dias_horarios=?, planificacion_pdf_url=? WHERE id_curso=?");
            try {
                $stmt->execute([
                    $data->nombre,
                    $data->nro_curso ?? null,
                    $data->anio ?? null,
                    $data->descripcion ?? null,
                    $data->id_profesor_asignado ?? null,
                    $data->capacidad ?? 30,
                    $data->aula ?? null,
                    $data->dias_horarios ?? null,
                    $data->planificacion_pdf_url ?? null,
                    $data->id_curso
                ]);
                echo json_encode(["message" => "Curso actualizado."]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al actualizar. Detalle: " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos."]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        $id = $data->id_curso ?? $_GET['id'] ?? null;
        if (!empty($id)) {
            $stmt = $pdo->prepare("DELETE FROM cursos WHERE id_curso=?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Curso eliminado."]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "ID de curso no proporcionado."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
        break;
}
?>
