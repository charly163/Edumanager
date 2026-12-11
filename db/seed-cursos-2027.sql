-- EduManager · Carga de la Oferta Formativa 2027 (44 cursos · 48 comisiones · 12 familias)
-- Fuente: flyer "Oferta Formativa 2027" + estimaciones de docentes/aulas según la oferta 2026.
-- Número de curso (nro_curso), días y horarios aún no definidos: quedan en NULL / "A confirmar".
-- id_profesor_asignado queda en NULL: asignar docentes desde el panel (vista Cursos) o con UPDATE.
-- Idempotente: no duplica si ya existen cursos 2027 con el mismo nombre.
-- Ejecutar en el SQL Editor de Neon (DATABASE_URL de producción).

BEGIN;

CREATE TEMP TABLE _cursos_2027 (nombre VARCHAR(200), descripcion TEXT, aula VARCHAR(50), dias_horarios VARCHAR(150));

-- ENERGÍA ELÉCTRICA (6)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Instalador/a de Sistemas Eléctricos de Energía Renovables', 'Familia: Energía Eléctrica · 660 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: León, Carlos Alberto', 'Aula 9 / 14', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Electricista en Inmuebles', 'Familia: Energía Eléctrica · 810 h cát. · Inicio: Marzo 2027 (a confirmar) · Docentes estimados 2026: Mazzolatti, Mauricio Javier · Villa Monte, Lucas', 'Aula 13 / 15', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Montador/a Electricista Domiciliario/a', 'Familia: Energía Eléctrica · 360 h cát. · Inicio: Marzo 2027 (a confirmar) · Docentes estimados 2026: Mazzolatti, Mauricio Javier · Russo, Mariano', 'Aula 13 / 15', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Instalador/a de Sistemas Domóticos', 'Familia: Energía Eléctrica · 306 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Ballesteros, Darío', 'Aula 14', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Instalador/a de Sistemas de Muy Baja Tensión', 'Familia: Energía Eléctrica · 375 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Velazco, Diego Lisandro', 'Aula 14', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Electricista Industrial', 'Familia: Energía Eléctrica · 720 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: León, Carlos Alberto', 'Aula 9 / 14', 'A confirmar');

-- ELECTROMECÁNICA (2)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Reparación de Máquinas y Herramientas Eléctricas', 'Familia: Electromecánica · 450 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Bravo, Maximiliano Andrés', 'Aula 14 / 15', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Instalador/a y Reparador/a de Equipos de Climatización', 'Familia: Electromecánica · 600 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente 2026: A confirmar', 'A confirmar', 'A confirmar');

-- CONSTRUCCIONES (4)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Gasista Domiciliario', 'Familia: Construcciones · 871 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Demarchi, Jesús Nicolás', 'Aula 11', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Montador/a de Instalaciones Sanitarias Domiciliarias', 'Familia: Construcciones · 420 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Garbarini, Rubén Oscar', 'Aula 10', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Armador/y Montador/a de Componentes Metálicos Livianos', 'Familia: Construcciones · 360 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026 (Steel Framing): Iparraguirre, Claudia Estefanía', 'Aula 9 / 11', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Mantenimiento de Edificios', 'Familia: Construcciones · 400 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Demarchi, Jesús Nicolás', 'Aula 6 / 7', 'A confirmar');

-- AUTOMOTRIZ (2)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Mecánica/o de Vehículos Propulsados por Sistemas Híbridos y Eléctricos', 'Familia: Automotriz · 360 h cát. · Inicio: Marzo 2027 (a confirmar) · Curso nuevo: docente a confirmar', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Auxiliar Mecánico/a de Automotores', 'Familia: Automotriz · 540 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Morelli, José Carlos', 'Taller Enfrente', 'A confirmar');

-- METALMECÁNICA (1 curso · 2 comisiones)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Herrero/a (Comisión 1 - Turno Mañana)', 'Familia: Metalmecánica · 456 h cát. · Inicio: Marzo 2027 (a confirmar) · Comisión turno mañana (docente estimado 2026: Tasso, Marcial Agustín)', 'Aula 3', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Herrero/a (Comisión 2 - Turno Noche)', 'Familia: Metalmecánica · 456 h cát. · Inicio: Marzo 2027 (a confirmar) · Comisión turno noche (docente estimado 2026: N, Raúl Eleazar)', 'Aula 3', 'A confirmar');

-- MADERA Y MUEBLE (2 cursos · 3 comisiones: Tapicero/a va Mar/Jul y Carpintería 2 comisiones)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Tapicero/a (1° Cuatrimestre)', 'Familia: Madera y Mueble · 250 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Torres, Víctor Alejo', 'Aula 6', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Tapicero/a (2° Cuatrimestre)', 'Familia: Madera y Mueble · 250 h cát. · Inicio: Julio 2027 (a confirmar) · Docente estimado 2026: Torres, Víctor Alejo', 'Aula 6', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Operadora/or de Carpintería y Fabricación de Mobiliario (Comisión 1)', 'Familia: Madera y Mueble · 345 h cát. · Inicio: Marzo 2027 (a confirmar) · Comisión 1 · Docente estimado 2026: Arrospide, Roberto Carlos', 'Aula 4', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Operadora/or de Carpintería y Fabricación de Mobiliario (Comisión 2)', 'Familia: Madera y Mueble · 345 h cát. · Inicio: Marzo 2027 (a confirmar) · Comisión 2 · Docente estimado 2026: Arrospide, Roberto Carlos', 'Aula 4', 'A confirmar');

-- TEXTIL E INDUMENTARIA (3)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Modelista - Patronista', 'Familia: Textil e Indumentaria · 441 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado por familia 2026: Propezzi, Julio César', 'Aula 8', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Práctico/a en Diseño Textil Digital con Orientación en la Creación de Estampas', 'Familia: Textil e Indumentaria · 150 h cát. · Inicio: Septiembre 2027 (a confirmar) · Curso nuevo: docente a confirmar', 'Aula 8', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Estampado Múltiple', 'Familia: Textil e Indumentaria · 400 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente 2026: A confirmar', 'Aula 8', 'A confirmar');

-- INFORMÁTICA (7)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Programación en Python', 'Familia: Informática · 90 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente: Ciappina, Carlos', 'Aula 13', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Programación en Python Avanzado para Ciencia de Datos', 'Familia: Informática · 90 h cát. · Inicio: Abril 2027 (a confirmar) · Docente: Ciappina, Carlos', 'Aula 13', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Usuario/a de IA Generativa (Comisión 1 - inicio mayo)', 'Familia: Informática · 90 h cát. · Inicio: Mayo 2027 (a confirmar) · Comisión 1 · Docente: Ciappina, Carlos', 'Aula 13', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Usuario/a de IA Generativa (Comisión 2 - inicio julio)', 'Familia: Informática · 90 h cát. · Inicio: Julio 2027 (a confirmar) · Comisión 2 · Docente: Ciappina, Carlos', 'Aula 13', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Administración de Base de Datos', 'Familia: Informática · 234 h cát. · Inicio: Julio 2027 (a confirmar) · Docente: Ciappina, Carlos', 'Aula 13', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Computación en la Nube', 'Familia: Informática · 96 h cát. · Inicio: Septiembre 2027 (a confirmar) · Curso nuevo: docente y aula a confirmar', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Modelado e Impresión 3D', 'Familia: Informática · 150 h cát. · Inicio: Marzo 2027 (a confirmar) · Curso nuevo: docente y aula a confirmar', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Diseño Proyectual Asistido por Computadora', 'Familia: Informática · 180 h cát. · Inicio: Julio 2027 (a confirmar) · Curso nuevo: docente y aula a confirmar', 'A confirmar', 'A confirmar');

-- ELECTRÓNICA (1)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Práctico en Diagnóstico, Reparación y Mantenimiento de Computadoras Personales', 'Familia: Electrónica · 150 h cát. · Inicio: Marzo 2027 (a confirmar) · Curso nuevo: docente y aula a confirmar', 'A confirmar', 'A confirmar');

-- ESTÉTICA PROFESIONAL (7)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Maquillador/a Profesional', 'Familia: Estética Profesional · 600 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Rojas, Karina', 'Aula 6', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Manicuría', 'Familia: Estética Profesional · 150 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Rojas, Karina', 'Aula 6', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Pedicuro/a Profesional', 'Familia: Estética Profesional · 150 h cát. · Inicio: Junio 2027 (a confirmar) · Docente estimado 2026: Rojas, Karina', 'Aula 6', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Peluquero/a', 'Familia: Estética Profesional · 600 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Giménez Saldívar, Carolina', 'Aula 2 / 8', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Especialización Profesional de Barbería', 'Familia: Estética Profesional · 150 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Giménez Saldívar, Carolina', 'Aula 2 / 8', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Colorista y Peinador/a', 'Familia: Estética Profesional · 300 h cát. · Inicio: Junio 2027 (a confirmar) · Docente estimado 2026: Giménez Saldívar, Carolina', 'Aula 2 / 8', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Especialista en Uñas Artificiales', 'Familia: Estética Profesional · 75 h cát. · Inicio: Octubre 2027 (a confirmar) · Docente estimado por familia 2026: Rojas, Karina', 'Aula 6', 'A confirmar');

-- GASTRONOMÍA (4)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Pastelero/a', 'Familia: Gastronomía · 696 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Cerdán, Walter Héctor', 'Aula 5', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Maestro/a Pizzero/a y Rotisero/a', 'Familia: Gastronomía · 300 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Cerdán, Walter Héctor', 'Aula 5', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Cocina Saludable', 'Familia: Gastronomía · 150 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado por familia 2026: Cerdán, Walter Héctor', 'Aula 5', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Cocina Vegetariana', 'Familia: Gastronomía · 150 h cát. · Inicio: Julio 2027 (a confirmar) · Docente estimado por familia 2026: Cerdán, Walter Héctor', 'Aula 5', 'A confirmar');

-- ADMINISTRACIÓN Y COMERCIALIZACIÓN (5)
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Gestión de Emprendimientos Productivos', 'Familia: Administración y Comercialización · 249 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Liporace, Germán Leonel', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Auxiliar en Marketing de Servicios', 'Familia: Administración y Comercialización · 120 h cát. · Inicio: Septiembre 2027 (a confirmar) · Docente estimado 2026: Liporace, Germán Leonel', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Operador/a de Herramientas de Marketing y Venta Digital', 'Familia: Administración y Comercialización · 144 h cát. · Inicio: Marzo 2027 (a confirmar) · Docente estimado 2026: Liporace, Germán Leonel', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Auxiliar en Marketing de Productos', 'Familia: Administración y Comercialización · 120 h cát. · Inicio: Mayo 2027 (a confirmar) · Docente estimado por familia 2026: Liporace, Germán Leonel', 'A confirmar', 'A confirmar');
INSERT INTO _cursos_2027 (nombre, descripcion, aula, dias_horarios) VALUES ('Gestión de Redes Sociales', 'Familia: Administración y Comercialización · 150 h cát. · Inicio: Agosto 2027 (a confirmar) · Docente estimado por familia 2026: Liporace, Germán Leonel', 'A confirmar', 'A confirmar');

INSERT INTO cursos (nombre, descripcion, capacidad, nro_curso, anio, aula, dias_horarios)
SELECT s.nombre, s.descripcion, 30, NULL, 2027, s.aula, s.dias_horarios
FROM _cursos_2027 s
WHERE NOT EXISTS (SELECT 1 FROM cursos c WHERE c.nombre = s.nombre AND c.anio = 2027);

DROP TABLE _cursos_2027;

-- Verificación: debe devolver 48 (44 cursos + 4 con doble comisión: Herrero/a, Tapicero/a, Carpintería, IA Generativa).
-- SELECT COUNT(*) FROM cursos WHERE anio = 2027;

COMMIT;
