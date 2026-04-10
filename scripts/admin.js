/*=============== SUPABASE CONFIG ===============*/
const SUPABASE_URL = 'TU_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'TU_SUPABASE_ANON_KEY';
const supabase = lib.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/*=============== ELEMENTS ===============*/
const loginSection = document.getElementById('login-section');
const adminPanel = document.getElementById('admin-panel');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const textsForm = document.getElementById('texts-form');
const projectsList = document.getElementById('admin-projects-list');
const projectForm = document.getElementById('project-form');
const projectModal = document.getElementById('project-modal');
const modalTitle = document.getElementById('modal-title');
const addProjectBtn = document.getElementById('add-project-btn');
const closeModal = document.getElementById('close-modal');

/*=============== AUTH ===============*/
async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        showPanel();
    } else {
        showLogin();
    }
}

function showLogin() {
    loginSection.style.display = 'flex';
    adminPanel.style.display = 'none';
}

function showPanel() {
    loginSection.style.display = 'none';
    adminPanel.style.display = 'block';
    loadAdminData();
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        loginError.innerText = error.message;
    } else {
        showPanel();
    }
});

logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    showLogin();
});

/*=============== SITE CONTENT (TEXTS) ===============*/
async function loadAdminData() {
    // 1. Load Texts
    const { data: texts } = await supabase.from('site_content').select('*');
    texts.forEach(item => {
        const input = document.getElementById(`field-${item.key}`);
        if (input) input.value = item.content;
    });

    // 2. Load Projects
    loadProjects();
}

textsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = ['hero_title', 'hero_description', 'hero_image', 'about_title', 'about_description', 'about_philosophy', 'about_image', 'contact_email'];
    
    for (const key of fields) {
        const value = document.getElementById(`field-${key}`).value;
        const { error } = await supabase.from('site_content').upsert({ key, content: value });
        if (error) alert(`Error guardando ${key}: ${error.message}`);
    }
    alert('Cambios guardados con éxito');
});

/*=============== PROJECTS (CRUD) ===============*/
async function loadProjects() {
    const { data: projects } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    projectsList.innerHTML = '';
    
    projects.forEach(project => {
        const div = document.createElement('div');
        div.className = 'admin-project-item';
        div.innerHTML = `
            <img src="${project.image_url}" class="admin-project-thumb">
            <div class="admin-project-info">
                <strong>${project.title}</strong>
                <span>${project.location} (${project.year})</span>
            </div>
            <div class="admin-project-actions">
                <button onclick="editProject('${project.id}')" class="button button--small">Editar</button>
                <button onclick="deleteProject('${project.id}')" class="button button--small button--danger">Eliminar</button>
            </div>
        `;
        projectsList.appendChild(div);
    });
}

// Upload Image to Storage
async function uploadImage(file) {
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
        .from('portfolio-images')
        .upload(fileName, file);

    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
        .from('portfolio-images')
        .getPublicUrl(data.path);

    return publicUrl;
}

projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('project-id').value;
    const title = document.getElementById('project-title').value;
    const location = document.getElementById('project-location').value;
    const year = document.getElementById('project-year').value;
    const type = document.getElementById('project-type').value;
    const imageUrlField = document.getElementById('project-image-url');
    const imageFileField = document.getElementById('project-image-file');

    let imageUrl = imageUrlField.value;

    if (imageFileField.files.length > 0) {
        try {
            imageUrl = await uploadImage(imageFileField.files[0]);
        } catch (error) {
            alert('Error subiendo imagen: ' + error.message);
            return;
        }
    }

    const projectData = { title, location, year, type, image_url: imageUrl };

    if (id) {
        const { error } = await supabase.from('projects').update(projectData).eq('id', id);
        if (error) alert(error.message);
    } else {
        const { error } = await supabase.from('projects').insert([projectData]);
        if (error) alert(error.message);
    }

    projectModal.style.display = 'none';
    loadProjects();
});

window.editProject = async (id) => {
    const { data: project } = await supabase.from('projects').select('*').eq('id', id).single();
    document.getElementById('project-id').value = project.id;
    document.getElementById('project-title').value = project.title;
    document.getElementById('project-location').value = project.location;
    document.getElementById('project-year').value = project.year;
    document.getElementById('project-type').value = project.type;
    document.getElementById('project-image-url').value = project.image_url;
    modalTitle.innerText = 'Editar Proyecto';
    projectModal.style.display = 'flex';
};

window.deleteProject = async (id) => {
    if (confirm('¿Seguro que quieres eliminar este proyecto?')) {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) alert(error.message);
        loadProjects();
    }
};

/*=============== NAVIGATION ===============*/
document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
        document.getElementById(btn.dataset.target).style.display = 'block';
    });
});

addProjectBtn.addEventListener('click', () => {
    projectForm.reset();
    document.getElementById('project-id').value = '';
    modalTitle.innerText = 'Nuevo Proyecto';
    projectModal.style.display = 'flex';
});

closeModal.addEventListener('click', () => projectModal.style.display = 'none');

/*=============== INITIALIZE ===============*/
window.addEventListener('DOMContentLoaded', checkAuth);
