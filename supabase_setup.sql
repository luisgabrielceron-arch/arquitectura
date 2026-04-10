-- 1. Tabla de Proyectos
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT,
  year TEXT,
  type TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabla de Textos del Sitio (Clave-Valor)
CREATE TABLE site_content (
  key TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Insertar datos iniciales
INSERT INTO site_content (key, content) VALUES
('hero_title', 'Arquitectura que respira.'),
('hero_description', 'Creamos espacios minimalistas donde la luz y la forma se encuentran para definir una nueva forma de habitar.'),
('about_title', 'El Estudio'),
('about_description', 'Fundado en 2015, nuestro estudio se dedica a la creación de arquitectura contemporánea que respeta el entorno.'),
('about_philosophy', 'Nuestra filosofía se basa en tres pilares: Honestidad de materiales, precisión técnica y una búsqueda incansable de la luz natural.'),
('contact_email', 'hola@estudioa.com');

-- 4. Habilitar RLS (Row Level Security)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- 5. Políticas: Cualquiera puede LEER
CREATE POLICY "Allow public read projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public read site_content" ON site_content FOR SELECT USING (true);

-- 6. Políticas: Solo usuarios AUTENTICADOS pueden modificar (INSERT, UPDATE, DELETE)
CREATE POLICY "Allow auth insert projects" ON projects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow auth update projects" ON projects FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth delete projects" ON projects FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow auth update site_content" ON site_content FOR UPDATE USING (auth.role() = 'authenticated');

-- 7. Configuración de Storage para Imágenes
-- (Nota: Debes crear manualmente el bucket 'portfolio-images' en la interfaz de Supabase)
-- Una vez creado el bucket, puedes aplicar estas políticas:
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-images');
-- CREATE POLICY "Auth Access" ON storage.objects FOR ALL USING (bucket_id = 'portfolio-images' AND auth.role() = 'authenticated');
