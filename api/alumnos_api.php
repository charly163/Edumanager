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
        $stmt = $pdo->query("SELECT * FROM alumnos ORDER BY nombre ASC");
        $alumnos = $stmt->fetchAll();
        echo json_encode($alumnos);
        break;

    case 'POST':
        $raw_data = json_decode(file_get_contents("php://input"));
        $id_curso = null;
        $students = [];

        if (is_array($raw_data)) {
            $students = $raw_data;
        } else if (isset($raw_data->students) && is_array($raw_data->students)) {
            $students = $raw_data->students;
            $id_curso = $raw_data->id_curso ?? null;
        }

        if (count($students) > 0) {
            // Bulk Import
            $count = 0;
            $stmt_alumno = $pdo->prepare("INSERT INTO alumnos (nombre, apellido, dni, cuil, sexo, correo_electronico, telefono, domicilio, localidad, fecha_nacimiento, lugar_nacimiento, nacionalidad, nivel_estudios) 
                                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                                   ON DUPLICATE KEY UPDATE 
                                   id_alumno=LAST_INSERT_ID(id_alumno),
                                   nombre=VALUES(nombre), apellido=VALUES(apellido), correo_electronico=VALUES(correo_electronico), 
                                   telefono=VALUES(telefono), domicilio=VALUES(domicilio), localidad=VALUES(localidad),
                                   fecha_nacimiento=VALUES(fecha_nacimiento), sexo=VALUES(sexo), cuil=VALUES(cuil)");
            
            $stmt_inscripcion = $id_curso ? $pdo->prepare("INSERT INTO inscripciones (id_alumno, id_curso, fecha_inscripcion, estado) VALUES (?, ?, CURDATE(), 'activa') ON DUPLICATE KEY UPDATE id_alumno=id_alumno") : null;

            $errors = [];
            foreach ($students as $item) {
                try {
                    $stmt_alumno->execute([
                        $item->nombre, $item->apellido, $item->dni, $item->cuil ?? null, $item->sexo ?? null,
                        $item->correo_electronico, $item->telefono ?? null, $item->domicilio ?? null,
                        $item->localidad ?? null, $item->fecha_nacimiento ?? null,
                        $item->lugar_nacimiento ?? null, $item->nacionalidad ?? null, $item->nivel_estudios ?? null
                    ]);
                    
                    if ($stmt_inscripcion) {
                        $new_id_alumno = $pdo->lastInsertId();
                        if ($new_id_alumno) {
                            $stmt_inscripcion->execute([$new_id_alumno, $id_curso]);
                        }
                    }
                    $count++;
                } catch (Exception $e) {
                    $errors[] = "Error con alumno " . ($item->dni ?? 'S/D') . ": " . $e->getMessage();
                }
            }
            echo json_encode([
                "message" => "$count alumnos procesados correctamente" . ($id_curso ? " e inscriptos en el curso." : "."),
                "errors" => $errors
            ]);
        } else if (!empty($raw_data->nombre) && !empty($raw_data->apellido) && !empty($raw_data->dni) && !empty($raw_data->correo_electronico)) {
            $data = $raw_data;
            $stmt = $pdo->prepare("INSERT INTO alumnos (nombre, apellido, dni, cuil, sexo, correo_electronico, telefono, domicilio, localidad, fecha_nacimiento, lugar_nacimiento, nacionalidad, nivel_estudios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            try {
                $stmt->execute([
                    $data->nombre, $data->apellido, $data->dni, $data->cuil ?? null, $data->sexo ?? null,
                    $data->correo_electronico, $data->telefono ?? null, $data->domicilio ?? null,
                    $data->localidad ?? null, $data->fecha_nacimiento ?? null,
                    $data->lugar_nacimiento ?? null, $data->nacionalidad ?? null, $data->nivel_estudios ?? null
                ]);
                http_response_code(201);
                echo json_encode(["message" => "Alumno creado correctamente.", "id" => $pdo->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al crear alumno. Detalle: " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos."]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if (!empty($data->id_alumno) && !empty($data->nombre) && !empty($data->apellido)) {
            $stmt = $pdo->prepare("UPDATE alumnos SET nombre=?, apellido=?, dni=?, cuil=?, sexo=?, correo_electronico=?, telefono=?, domicilio=?, localidad=?, fecha_nacimiento=?, lugar_nacimiento=?, nacionalidad=?, nivel_estudios=? WHERE id_alumno=?");
            try {
                $stmt->execute([
                    $data->nombre, $data->apellido, $data->dni, $data->cuil ?? null, $data->sexo ?? null,
                    $data->correo_electronico, $data->telefono ?? null, $data->domicilio ?? null,
                    $data->localidad ?? null, $data->fecha_nacimiento ?? null,
                    $data->lugar_nacimiento ?? null, $data->nacionalidad ?? null, $data->nivel_estudios ?? null,
                    $data->id_alumno
                ]);
                echo json_encode(["message" => "Alumno actualizado."]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al actualizar. " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Datos incompletos."]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        // Try getting id from query string if not in body
        $id = $data->id_alumno ?? $_GET['id'] ?? null;
        if (!empty($id)) {
            $stmt = $pdo->prepare("DELETE FROM alumnos WHERE id_alumno=?");
            $stmt->execute([$id]);
            echo json_encode(["message" => "Alumno eliminado."]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "ID de alumno no proporcionado."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
        break;
}
?>
