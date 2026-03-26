# EduManager - Sistema de Gestión Escolar

EduManager es una plataforma integral para la gestión de alumnos, profesores, cursos, inscripciones y pagos. Diseñada con una estética moderna y funcional para facilitar las tareas administrativas educativas.

## 🚀 Características Principales

- **Gestión de Alumnos**: Importación masiva desde Excel con inscripción automática en cursos.
- **Módulo de Asistencia**: Toma de asistencia diaria con reportes por curso.
- **Gestión Académica**: Control de aulas, horarios y carga de planificaciones (PDF).
- **Control de Pagos**: Seguimiento de deudas y pagos históricos por alumno.
- **Perfiles Detallados**: Vistas unificadas para alumnos y profesores con historial académico completo.

## 🛠️ Requisitos Técnicos

- **PHP**: 7.4 o superior (recomendado XAMPP).
- **Node.js**: 16+ para el desarrollo del frontend.
- **MySQL**: Base de datos relacional.

## 📦 Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/edumanager.git
cd edumanager
```

### 2. Base de Datos
- Abre **phpMyAdmin**.
- Crea una base de datos llamada `edumanager`.
- Importa el archivo `database.sql` ubicado en la raíz del proyecto.

### 3. Backend (PHP)
- Asegúrate de que la carpeta del proyecto esté dentro de `htdocs` de tu servidor local (ej: `C:\xampp\htdocs\edumanager`).
- El sistema utiliza la configuración de `api/db_config.php`.

### 4. Frontend (Vite)
- Instala las dependencias:
  ```bash
  npm install
  ```
- Inicia el servidor de desarrollo:
  ```bash
  npm run dev
  ```
- Abre [http://localhost:5173/](http://localhost:5173/) en tu navegador.

## 📄 Licencia

Este proyecto es de uso institucional privado.
