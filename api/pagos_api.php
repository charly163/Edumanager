<?php
require_once 'db_config.php';

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("
            SELECT p.*, a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni
            FROM pagos p
            JOIN alumnos a ON p.id_alumno = a.id_alumno
            ORDER BY p.fecha_pago DESC
        ");
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->id_alumno) || empty($data->monto) || empty($data->concepto)) {
            http_response_code(400);
            echo json_encode(["error" => "Se requiere id_alumno, monto y concepto."]);
            break;
        }
        $stmt = $pdo->prepare("INSERT INTO pagos (id_alumno, monto, concepto, fecha_pago, metodo_pago, estado, observaciones) VALUES (?, ?, ?, ?, ?, ?, ?)");
        try {
            $stmt->execute([
                $data->id_alumno,
                $data->monto,
                $data->concepto,
                $data->fecha_pago ?? date('Y-m-d'),
                $data->metodo_pago ?? 'efectivo',
                $data->estado ?? 'pagado',
                $data->observaciones ?? null
            ]);
            http_response_code(201);
            echo json_encode(["message" => "Pago registrado.", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(400);
            echo json_encode(["error" => "Error al registrar pago: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->id_pago)) {
            http_response_code(400);
            echo json_encode(["error" => "Se requiere id_pago."]);
            break;
        }
        $stmt = $pdo->prepare("UPDATE pagos SET monto=?, concepto=?, fecha_pago=?, metodo_pago=?, estado=?, observaciones=? WHERE id_pago=?");
        try {
            $stmt->execute([
                $data->monto,
                $data->concepto,
                $data->fecha_pago ?? date('Y-m-d'),
                $data->metodo_pago ?? 'efectivo',
                $data->estado ?? 'pagado',
                $data->observaciones ?? null,
                $data->id_pago
            ]);
            echo json_encode(["message" => "Pago actualizado."]);
        } catch (PDOException $e) {
            http_response_code(400);
            echo json_encode(["error" => "Error al actualizar pago."]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        $id = $data->id_pago ?? $_GET['id'] ?? null;
        if (!$id) { http_response_code(400); echo json_encode(["error" => "ID no proporcionado."]); break; }
        $pdo->prepare("DELETE FROM pagos WHERE id_pago=?")->execute([$id]);
        echo json_encode(["message" => "Pago eliminado."]);
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
}
?>
