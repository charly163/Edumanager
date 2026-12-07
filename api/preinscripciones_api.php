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

function saveUploadedDoc($fieldName, $uploadDir) {
    if (!isset($_FILES[$fieldName]) || $_FILES[$fieldName]['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    $file = $_FILES[$fieldName];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new Exception("Error al subir el archivo '$fieldName' (código {$file['error']}).");
    }
    $maxBytes = 8 * 1024 * 1024; // 8 MB
    if ($file['size'] > $maxBytes) {
        throw new Exception("El archivo '$fieldName' supera el tamaño máximo de 8 MB.");
    }
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowed = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
    if (!in_array($ext, $allowed, true)) {
        throw new Exception("Formato no permitido en '$fieldName'. Usa JPG, PNG, WEBP o PDF.");
    }
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0775, true);
    }
    $safeName = $fieldName . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
    $dest = rtrim($uploadDir, '/\\') . DIRECTORY_SEPARATOR . $safeName;
    if (!move_uploaded_file($file['tmp_name'], $dest)) {
        throw new Exception("No se pudo guardar '$fieldName' en el servidor.");
    }
    return 'uploads/preinscripciones/' . $safeName;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['stats'])) {
            $stmt = $pdo->query("
                SELECT curso_nombre, COUNT(*) AS total
                FROM preinscripciones
                WHERE estado != 'descartada'
                GROUP BY curso_nombre
                ORDER BY total DESC
            ");
            echo json_encode($stmt->fetchAll());
            break;
        }
        $sql = "SELECT * FROM preinscripciones WHERE 1=1";
        $params = [];
        if (!empty($_GET['estado'])) {
            $sql .= " AND estado = ?";
            $params[] = $_GET['estado'];
        }
        if (!empty($_GET['curso'])) {
            $sql .= " AND curso_nombre LIKE ?";
            $params[] = '%' . $_GET['curso'] . '%';
        }
        if (!empty($_GET['dni'])) {
            $sql .= " AND dni = ?";
            $params[] = trim($_GET['dni']);
        }
        $sql .= " ORDER BY fecha_creacion DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        $isMultipart = !empty($_POST) || !empty($_FILES);
        $data = $isMultipart ? $_POST : (json_decode(file_get_contents("php://input"), true) ?: []);

        $nombre = trim($data['nombre'] ?? '');
        $apellido = trim($data['apellido'] ?? '');
        $dni = preg_replace('/\D+/', '', trim($data['dni'] ?? ''));
        $correo = trim($data['correo_electronico'] ?? '');
        $telefono = trim($data['telefono'] ?? '');
        $cursoNombre = trim($data['curso_nombre'] ?? '');

        if ($nombre === '' || $apellido === '' || $dni === '' || $correo === '' || $telefono === '' || $cursoNombre === '') {
            http_response_code(400);
            echo json_encode(["error" => "Completá los campos obligatorios: Nombre, Apellido, DNI, Email, Teléfono y Curso."]);
            break;
        }
        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(["error" => "El correo electrónico ingresado no es válido."]);
            break;
        }

        // Check existing active pre-registration for same DNI & course
        $check = $pdo->prepare("SELECT id_preinscripcion FROM preinscripciones WHERE dni = ? AND curso_nombre = ? AND estado != 'descartada' LIMIT 1");
        $check->execute([$dni, $cursoNombre]);
        $existingId = $check->fetchColumn();
        if ($existingId) {
            http_response_code(409);
            echo json_encode([
                "error" => "Ya existe una preinscripción registrada con el DNI $dni para \"$cursoNombre\" (N° PRE-$existingId).",
                "id" => (int)$existingId
            ]);
            break;
        }

        $uploadDir = realpath(__DIR__ . '/..') . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'preinscripciones';
        try {
            $dniFrenteUrl = saveUploadedDoc('dni_frente', $uploadDir);
            $dniDorsoUrl = saveUploadedDoc('dni_dorso', $uploadDir);
            $analiticoUrl = saveUploadedDoc('analitico', $uploadDir);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(["error" => $e->getMessage()]);
            break;
        }

        $fechaNac = !empty($data['fecha_nacimiento']) ? $data['fecha_nacimiento'] : null;
        $stmt = $pdo->prepare("
            INSERT INTO preinscripciones (
                nombre, apellido, dni, cuil, sexo, correo_electronico, telefono,
                domicilio, localidad, fecha_nacimiento, nivel_estudios,
                curso_codigo, curso_nombre, familia_profesional, turno_preferido, dias_horarios,
                dni_frente_url, dni_dorso_url, analitico_url, observaciones, estado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')
        ");

        try {
            $stmt->execute([
                $nombre,
                $apellido,
                $dni,
                trim($data['cuil'] ?? '') ?: null,
                trim($data['sexo'] ?? '') ?: null,
                $correo,
                $telefono,
                trim($data['domicilio'] ?? '') ?: null,
                trim($data['localidad'] ?? '') ?: null,
                $fechaNac,
                trim($data['nivel_estudios'] ?? '') ?: null,
                trim($data['curso_codigo'] ?? '') ?: null,
                $cursoNombre,
                trim($data['familia_profesional'] ?? '') ?: null,
                trim($data['turno_preferido'] ?? '') ?: null,
                trim($data['dias_horarios'] ?? '') ?: null,
                $dniFrenteUrl,
                $dniDorsoUrl,
                $analiticoUrl,
                trim($data['observaciones'] ?? '') ?: null
            ]);
            $newId = (int)$pdo->lastInsertId();
            $codigoComprobante = sprintf('PRE-2027-%04d', $newId);
            http_response_code(201);
            echo json_encode([
                "message" => "¡Preinscripción registrada con éxito!",
                "id" => $newId,
                "comprobante" => $codigoComprobante
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Error al guardar la preinscripción: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true) ?: [];
        $id = $data['id_preinscripcion'] ?? null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(["error" => "Falta id_preinscripcion."]);
            break;
        }

        if (($data['action'] ?? '') === 'convertir_alumno') {
            $stmt = $pdo->prepare("SELECT * FROM preinscripciones WHERE id_preinscripcion = ?");
            $stmt->execute([$id]);
            $pre = $stmt->fetch();
            if (!$pre) {
                http_response_code(404);
                echo json_encode(["error" => "Preinscripción no encontrada."]);
                break;
            }
            try {
                $insAlumno = $pdo->prepare("
                    INSERT INTO alumnos (
                        nombre, apellido, dni, cuil, sexo, correo_electronico,
                        telefono, domicilio, localidad, fecha_nacimiento, nivel_estudios
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        id_alumno = LAST_INSERT_ID(id_alumno),
                        nombre = VALUES(nombre),
                        apellido = VALUES(apellido),
                        telefono = COALESCE(VALUES(telefono), telefono),
                        domicilio = COALESCE(VALUES(domicilio), domicilio),
                        localidad = COALESCE(VALUES(localidad), localidad),
                        nivel_estudios = COALESCE(VALUES(nivel_estudios), nivel_estudios)
                ");
                $insAlumno->execute([
                    $pre['nombre'], $pre['apellido'], $pre['dni'], $pre['cuil'], $pre['sexo'],
                    $pre['correo_electronico'], $pre['telefono'], $pre['domicilio'],
                    $pre['localidad'], $pre['fecha_nacimiento'], $pre['nivel_estudios']
                ]);
                $idAlumno = (int)$pdo->lastInsertId();
                $upd = $pdo->prepare("UPDATE preinscripciones SET estado = 'confirmada', id_alumno_convertido = ? WHERE id_preinscripcion = ?");
                $upd->execute([$idAlumno, $id]);
                echo json_encode(["message" => "Preinscripto pasado a padrón de Alumnos (ID #$idAlumno).", "id_alumno" => $idAlumno]);
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["error" => "No se pudo convertir a alumno: " . $e->getMessage()]);
            }
            break;
        }

        $estado = $data['estado'] ?? null;
        $obs = $data['observaciones'] ?? null;
        $allowedEstados = ['pendiente', 'revisada', 'confirmada', 'en_lista_espera', 'descartada'];
        if (!$estado || !in_array($estado, $allowedEstados, true)) {
            http_response_code(400);
            echo json_encode(["error" => "Estado inválido."]);
            break;
        }
        $upd = $pdo->prepare("UPDATE preinscripciones SET estado = ?, observaciones = ? WHERE id_preinscripcion = ?");
        $upd->execute([$estado, $obs, $id]);
        echo json_encode(["message" => "Preinscripción actualizada."]);
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"), true) ?: [];
        $id = $data['id_preinscripcion'] ?? $_GET['id'] ?? null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(["error" => "ID no proporcionado."]);
            break;
        }
        $pdo->prepare("DELETE FROM preinscripciones WHERE id_preinscripcion = ?")->execute([$id]);
        echo json_encode(["message" => "Preinscripción eliminada."]);
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido."]);
}
?>
