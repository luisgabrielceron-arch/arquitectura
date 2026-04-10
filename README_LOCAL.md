# Guía de Ejecución Local (Node.js + SQLite)

Este proyecto incluye un backend local completo para gestionar el portafolio sin depender de servicios en la nube.

## 🚀 Requisitos previos
- Tener instalado **Node.js** y **npm** en tu equipo.

## 🛠️ Instalación y Configuración
1. Abre una terminal en la carpeta del proyecto.
2. Instala las dependencias necesarias ejecutando:
   ```bash
   npm install express sqlite3 bcryptjs jsonwebtoken multer cors
   ```
3. (Opcional) Si quieres usar variables de entorno, crea un archivo `.env`, aunque el servidor ya tiene valores por defecto para funcionar localmente.

## 🏃 Cómo ejecutar el proyecto
1. **Inicia el servidor backend**:
   ```bash
   node server.js
   ```
   Verás el mensaje: `Servidor local corriendo en http://localhost:3000`.

2. **Abre el frontend**:
   - Abre `index.html` en tu navegador (puedes usar la extensión "Live Server" de VS Code o simplemente abrir el archivo).
   - Para administrar, ve a `admin.html`.

## 🔐 Credenciales de Acceso (Admin)
- **Email**: `admin@estudioa.com`
- **Contraseña**: `admin123`

## 📁 Características del Backend Local
- **Base de Datos**: `database.sqlite` (se crea automáticamente al iniciar).
- **Imágenes**: Se guardan en la carpeta `uploads/`.
- **Seguridad**: Autenticación JWT y contraseñas hasheadas con bcrypt.
- **API REST**:
  - `GET /api/projects`: Listado público de proyectos.
  - `POST /api/login`: Inicio de sesión para admins.
  - `POST /api/projects`: Añadir proyecto (requiere token).
  - `POST /api/content`: Editar textos (requiere token).
  - `POST /api/users`: Crear nuevos administradores (requiere token).

## ⚠️ Notas importantes
- El servidor debe estar **encendido** para que el frontend pueda cargar los datos y las imágenes.
- Las imágenes subidas se almacenan físicamente en tu disco duro en la carpeta `uploads/`.
