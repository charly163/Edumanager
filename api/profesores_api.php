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
        $stmt = $pdo->query("SELECT * FROM profesores ORDER BY apellido ASC, nombre ASC");
        $profesores = $stmt->fetchAll();
        echo json_encode($profesores);
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if (!empty($data->nombre) && !empty($data->apellido) && !empty($data->correo_electronico)) {
            $stmt = $pdo->prepare("INSERT INTO profesores (nombre, apellido, especialidad, correo_electronico, telefono) VALUES (?, ?, ?, ?, ?)");
            try {
                $stmt->execute([
                    $data->nombre,
                    $data->apellido,
                    $data->especialidad ?? null,
                    $data->correo_electronico,
                    $data->telefono ?? null
                ]);
                http_response_code(201);
                echo json_encode(["message" => "Profesor creado correctamente.", "id" => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al crear profesor. Detalle: " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos. Se requiere nombre, apellido y correo electrónico."]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if (!empty($data->id_profesor) && !empty($data->nombre) && !empty($data->apellido) && !empty($data->correo_electronico)) {
            $stmt = $pdo->prepare("UPDATE profesores SET nombre=?, apellido=?, especialidad=?, correo_electronico=?, telefono=? WHERE id_profesor=?");
            try {
                $stmt->execute([
                    $data->nombre,
                    $data->apellido,
                    $data->especialidad ?? null,
                    $data->correo_electronico,
                    $data->telefono ?? null,
                    $data->id_profesor
                ]);
                echo json_encode(["message" => "Profesor actualizado."]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al actualizar. "]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos."]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        $id = $data->id_profesor ?? $_GET['id'] ?? null;
        if (!empty($id)) {
            $stmt = $pdo->prepare("DELETE FROM profesores WHERE id_profesor=?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Profesor eliminado."]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "ID de profesor no proporcionado."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
        break;
}
?>
