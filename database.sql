CREATE DATABASE IF NOT EXISTS edumanager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE edumanager;

CREATE TABLE IF NOT EXISTS alumnos (
    id_alumno INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) NOT NULL UNIQUE,
    cuil VARCHAR(20) UNIQUE,
    sexo VARCHAR(20),
    correo_electronico VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    domicilio VARCHAR(200),
    localidad VARCHAR(100),
    fecha_nacimiento DATE,
    lugar_nacimiento VARCHAR(100),
    nacionalidad VARCHAR(100),
    nivel_estudios VARCHAR(100),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profesores (
    id_profesor INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    especialidad VARCHAR(100),
    correo_electronico VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cursos (
    id_curso INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    id_profesor_asignado INT,
    capacidad INT DEFAULT 30,
    nro_curso VARCHAR(50),
    anio INT,
    aula VARCHAR(50),
    dias_horarios VARCHAR(150),
    planificacion_pdf_url VARCHAR(255),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_profesor_asignado) REFERENCES profesores(id_profesor) ON DELETE SET NULL
);

-- Insert sample data for testing
INSERT INTO profesores (nombre, apellido, especialidad, correo_electronico) VALUES 
('Sarah', 'Harper', 'Programación', 'sarah.harper@example.com'),
('David', 'Bennett', 'Matemáticas', 'david.bennett@example.com'),
('Emily', 'Carter', 'Literatura', 'emily.carter@example.com')
ON DUPLICATE KEY UPDATE nombre=nombre;

INSERT INTO cursos (nombre, descripcion, id_profesor_asignado, capacidad) VALUES 
('Introducción a la Programación', 'Aprende los fundamentos de la lógica de programación.', 1, 30),
('Cálculo I', 'Límites, derivadas e integrales.', 2, 25),
('Literatura Inglesa', 'Estudio de autores clásicos.', 3, 25)
ON DUPLICATE KEY UPDATE nombre=nombre;

-- =============================================
-- INSCRIPCIONES
-- =============================================
CREATE TABLE IF NOT EXISTS inscripciones (
    id_inscripcion INT AUTO_INCREMENT PRIMARY KEY,
    id_alumno INT NOT NULL,
    id_curso INT NOT NULL,
    fecha_inscripcion DATE NOT NULL DEFAULT (CURDATE()),
    estado ENUM('activa', 'completada', 'cancelada') NOT NULL DEFAULT 'activa',
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_inscripcion (id_alumno, id_curso),
    FOREIGN KEY (id_alumno) REFERENCES alumnos(id_alumno) ON DELETE CASCADE,
    FOREIGN KEY (id_curso) REFERENCES cursos(id_curso) ON DELETE CASCADE
);

-- =============================================
-- PREINSCRIPCIONES EXPO (Ciclo Lectivo 2027)
-- =============================================
CREATE TABLE IF NOT EXISTS preinscripciones (
    id_preinscripcion INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) NOT NULL,
    cuil VARCHAR(25) NULL,
    sexo VARCHAR(30) NULL,
    correo_electronico VARCHAR(150) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    domicilio VARCHAR(200) NULL,
    localidad VARCHAR(100) NULL,
    fecha_nacimiento DATE NULL,
    nivel_estudios VARCHAR(100) NULL,
    curso_codigo VARCHAR(50) NULL,
    curso_nombre VARCHAR(255) NOT NULL,
    familia_profesional VARCHAR(120) NULL,
    turno_preferido VARCHAR(50) NULL,
    dias_horarios VARCHAR(150) NULL,
    dni_frente_url VARCHAR(255) NULL,
    dni_dorso_url VARCHAR(255) NULL,
    analitico_url VARCHAR(255) NULL,
    observaciones TEXT NULL,
    estado ENUM('pendiente', 'revisada', 'confirmada', 'en_lista_espera', 'descartada') NOT NULL DEFAULT 'pendiente',
    id_alumno_convertido INT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pre_dni (dni),
    INDEX idx_pre_curso (curso_nombre(100)),
    INDEX idx_pre_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- PAGOS
-- =============================================
CREATE TABLE IF NOT EXISTS pagos (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_alumno INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    concepto VARCHAR(200) NOT NULL,
    fecha_pago DATE NOT NULL DEFAULT (CURDATE()),
    metodo_pago ENUM('efectivo', 'transferencia', 'tarjeta', 'otro') NOT NULL DEFAULT 'efectivo',
    estado ENUM('pendiente', 'pagado', 'vencido') NOT NULL DEFAULT 'pagado',
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_alumno) REFERENCES alumnos(id_alumno) ON DELETE CASCADE
);

-- =============================================
-- ASISTENCIAS
-- =============================================
CREATE TABLE IF NOT EXISTS asistencias (
    id_asistencia INT AUTO_INCREMENT PRIMARY KEY,
    id_alumno INT NOT NULL,
    id_curso INT NOT NULL,
    fecha DATE NOT NULL,
    estado ENUM('presente', 'ausente', 'justificado') NOT NULL DEFAULT 'presente',
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_asistencia (id_alumno, id_curso, fecha),
    FOREIGN KEY (id_alumno) REFERENCES alumnos(id_alumno) ON DELETE CASCADE,
    FOREIGN KEY (id_curso) REFERENCES cursos(id_curso) ON DELETE CASCADE
);

-- =============================================
-- PREINSCRIPCIONES EXPO (Ciclo Lectivo 2027)
-- =============================================
CREATE TABLE IF NOT EXISTS preinscripciones (
    id_preinscripcion INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) NOT NULL,
    cuil VARCHAR(25) NULL,
    sexo VARCHAR(30) NULL,
    correo_electronico VARCHAR(150) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    domicilio VARCHAR(200) NULL,
    localidad VARCHAR(100) NULL,
    fecha_nacimiento DATE NULL,
    nivel_estudios VARCHAR(100) NULL,
    curso_codigo VARCHAR(50) NULL,
    curso_nombre VARCHAR(255) NOT NULL,
    familia_profesional VARCHAR(120) NULL,
    turno_preferido VARCHAR(50) NULL,
    dias_horarios VARCHAR(150) NULL,
    dni_frente_url VARCHAR(255) NULL,
    dni_dorso_url VARCHAR(255) NULL,
    analitico_url VARCHAR(255) NULL,
    observaciones TEXT NULL,
    estado ENUM('pendiente', 'revisada', 'confirmada', 'en_lista_espera', 'descartada') NOT NULL DEFAULT 'pendiente',
    id_alumno_convertido INT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pre_dni (dni),
    INDEX idx_pre_curso (curso_nombre(100)),
    INDEX idx_pre_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
