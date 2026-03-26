<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$target_dir = "../uploads/";
if (!file_exists($target_dir)) {
    mkdir($target_dir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_FILES["file"])) {
        http_response_code(400);
        echo json_encode(["error" => "No se ha subido ningún archivo."]);
        exit();
    }

    $file = $_FILES["file"];
    $file_extension = strtolower(pathinfo($file["name"], PATHINFO_EXTENSION));
    
    // Validate PDF
    if ($file_extension !== "pdf") {
        http_response_code(400);
        echo json_encode(["error" => "Solo se permiten archivos PDF."]);
        exit();
    }

    // Sanitize filename
    $new_filename = uniqid() . "_" . preg_replace("/[^a-zA-Z0-9._-]/", "_", $file["name"]);
    $target_file = $target_dir . $new_filename;

    if (move_uploaded_file($file["tmp_name"], $target_file)) {
        echo json_encode([
            "message" => "Archivo subido correctamente.",
            "url" => "uploads/" . $new_filename
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Error al guardar el archivo."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido."]);
}
?>
