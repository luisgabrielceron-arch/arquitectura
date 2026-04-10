# Portafolio de Arquitectura Minimalista (Fullstack con Supabase)

Este proyecto es un portafolio estático profesional con un panel de administración dinámico integrado mediante Supabase.

## 🚀 Características
- **Página Pública Dinámica:** Los proyectos y textos se cargan desde Supabase.
- **Panel de Administración (`/admin.html`):** CRUD completo de proyectos y editor de contenidos globales.
- **Autenticación:** Acceso protegido para administradores mediante Supabase Auth.
- **Almacenamiento de Imágenes:** Las imágenes se suben y gestionan desde el panel directamente al Storage de Supabase.

## 📁 Estructura del Proyecto
- `index.html`: Página principal (Pública).
- `admin.html`: Panel de administración.
- `styles/main.css`: Estilos del sitio.
- `styles/admin.css`: Estilos del panel de control.
- `scripts/main.js`: Lógica de carga de datos públicos.
- `scripts/admin.js`: Lógica de autenticación y gestión de datos.
- `supabase_setup.sql`: Script para configurar la base de datos.

## 🛠️ Configuración de Supabase

1. **Crear Proyecto:** Ve a [supabase.com](https://supabase.com/) y crea un nuevo proyecto.
2. **Base de Datos:**
   - Ve a la sección **SQL Editor**.
   - Copia y ejecuta el contenido de `supabase_setup.sql` para crear las tablas y políticas de seguridad (RLS).
3. **Storage (Imágenes):**
   - Ve a **Storage** y crea un nuevo bucket llamado `portfolio-images`.
   - Asegúrate de marcarlo como **Public**.
   - Añade una política para permitir acceso público de lectura y acceso autenticado para todas las operaciones.
4. **Autenticación:**
   - Ve a **Authentication > Users**.
   - Haz clic en **Add User > Create new user** para crear tu cuenta de administrador.
5. **Variables de Entorno:**
   - Ve a **Project Settings > API**.
   - Copia la `Project URL` y la `anon public key`.
   - Pégalas en los archivos `scripts/main.js` y `scripts/admin.js` en las constantes `SUPABASE_URL` y `SUPABASE_ANON_KEY`.

## 🌐 Despliegue en GitHub Pages
1. Sube los archivos a tu repositorio.
2. Activa GitHub Pages desde **Settings > Pages**.
3. Tu sitio cargará automáticamente los datos desde Supabase una vez configuradas las claves.

---
*Desarrollado con enfoque en el detalle y la simplicidad.*
