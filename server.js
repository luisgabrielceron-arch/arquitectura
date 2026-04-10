const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'tu_clave_secreta_aqui'; // En producción usa variables de entorno

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Asegurar que la carpeta uploads existe
if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

// Configuración de Multer para subida de imágenes
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) return cb(null, true);
        cb(new Error("Solo se permiten imágenes (jpg, png, webp)"));
    }
});

// Base de Datos SQLite
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error(err.message);
    console.log('Conectado a la base de datos SQLite.');
});

// Inicializar Tablas
db.serialize(() => {
    // Tabla Usuarios
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT
    )`);

    // Tabla Proyectos
    db.run(`CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        location TEXT,
        year TEXT,
        type TEXT,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla Contenido
    db.run(`CREATE TABLE IF NOT EXISTS site_content (
        key TEXT PRIMARY KEY,
        content TEXT
    )`);

    // Insertar Admin Base si no existe
    const adminEmail = 'admin@estudioa.com';
    const adminPass = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (email, password) VALUES (?, ?)`, [adminEmail, adminPass]);

    // Insertar Contenidos Iniciales si no existen
    const initialContent = [
        ['hero_title', 'Arquitectura que respira.'],
        ['hero_description', 'Creamos espacios minimalistas donde la luz y la forma se encuentran para definir una nueva forma de habitar.'],
        ['hero_image', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop'],
        ['about_title', 'El Estudio'],
        ['about_description', 'Fundado en 2015, nuestro estudio se dedica a la creación de arquitectura contemporánea.'],
        ['about_philosophy', 'Honestidad de materiales, precisión técnica y búsqueda de luz natural.'],
        ['about_image', 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=2069&auto=format&fit=crop'],
        ['contact_email', 'hola@estudioa.com']
    ];
    
    initialContent.forEach(([key, content]) => {
        db.run(`INSERT OR IGNORE INTO site_content (key, content) VALUES (?, ?)`, [key, content]);
    });
});

// Middleware de Autenticación JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Acceso denegado' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: 'Token inválido o expirado' });
        req.user = user;
        next();
    });
};

/*=============== ENDPOINTS API ===============*/

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }
        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '8h' });
        res.json({ token });
    });
});

// Perfil Usuario
app.get('/api/me', authenticateToken, (req, res) => {
    res.json({ user: req.user });
});

// Crear Usuario Admin (Protegido)
app.post('/api/users', authenticateToken, (req, res) => {
    const { email, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);
    db.run(`INSERT INTO users (email, password) VALUES (?, ?)`, [email, hashedPassword], function(err) {
        if (err) return res.status(400).json({ error: 'El email ya existe' });
        res.json({ id: this.lastID, email });
    });
});

// Obtener Lista Usuarios (Protegido)
app.get('/api/users', authenticateToken, (req, res) => {
    db.all(`SELECT id, email FROM users`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// CRUD Proyectos (Público / Protegido)
app.get('/api/projects', (req, res) => {
    db.all(`SELECT * FROM projects ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/projects', authenticateToken, upload.single('image'), (req, res) => {
    const { title, location, year, type } = req.body;
    const image_url = req.file ? `http://localhost:3000/uploads/${req.file.filename}` : req.body.image_url;
    
    db.run(`INSERT INTO projects (title, location, year, type, image_url) VALUES (?, ?, ?, ?, ?)`,
        [title, location, year, type, image_url], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, title, image_url });
        });
});

app.put('/api/projects/:id', authenticateToken, upload.single('image'), (req, res) => {
    const { title, location, year, type } = req.body;
    let image_url = req.body.image_url;
    if (req.file) {
        image_url = `http://localhost:3000/uploads/${req.file.filename}`;
    }

    db.run(`UPDATE projects SET title = ?, location = ?, year = ?, type = ?, image_url = ? WHERE id = ?`,
        [title, location, year, type, image_url, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Proyecto actualizado' });
        });
});

app.delete('/api/projects/:id', authenticateToken, (req, res) => {
    db.run(`DELETE FROM projects WHERE id = ?`, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Proyecto eliminado' });
    });
});

// CRUD Contenido (Público / Protegido)
app.get('/api/content', (req, res) => {
    db.all(`SELECT * FROM site_content`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const content = {};
        rows.forEach(row => content[row.key] = row.content);
        res.json(content);
    });
});

app.post('/api/content', authenticateToken, upload.single('image'), (req, res) => {
    const { key, content } = req.body;
    let finalContent = content;
    
    // Si hay un archivo subido, usamos su URL como contenido para esa key
    if (req.file) {
        finalContent = `http://localhost:3000/uploads/${req.file.filename}`;
    }

    db.run(`INSERT OR REPLACE INTO site_content (key, content) VALUES (?, ?)`, [key, finalContent], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ key, content: finalContent });
    });
});

// Servidor
app.listen(PORT, () => {
    console.log(`Servidor local corriendo en http://localhost:${PORT}`);
});
