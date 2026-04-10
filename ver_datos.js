const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Conectar a la base de datos
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log("\n=== REVISANDO BASE DE DATOS LOCAL ===\n");

db.serialize(() => {
    // Ver Textos
    console.log(">> TABLA: site_content (Textos del sitio)");
    db.all("SELECT * FROM site_content", [], (err, rows) => {
        if (err) return console.error(err.message);
        console.table(rows);
    });

    // Ver Proyectos
    console.log("\n>> TABLA: projects (Galería)");
    db.all("SELECT id, title, location, year, image_url FROM projects", [], (err, rows) => {
        if (err) return console.error(err.message);
        console.table(rows);
        db.close();
    });
});