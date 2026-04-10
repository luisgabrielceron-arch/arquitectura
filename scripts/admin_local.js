const API_URL = 'http://localhost:3000/api';

/*=============== AUTH ===============*/
const getToken = () => localStorage.getItem('admin_token');
const saveToken = (token) => localStorage.setItem('admin_token', token);
const clearToken = () => localStorage.removeItem('admin_token');

const authFetch = async (url, options = {}) => {
    const token = getToken();
    const headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401 || res.status === 403) {
        clearToken();
        window.location.reload();
    }
    return res;
};

async function checkAuth() {
    const token = getToken();
    if (!token) {
        document.getElementById('login-section').style.display = 'flex';
        document.getElementById('admin-panel').style.display = 'none';
        return;
    }

    if (token === 'demo-token') {
        document.getElementById('user-email').innerText = 'demo@estudioa.com (Modo Demo)';
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'block';
        return; // No intentamos cargar datos reales en modo demo
    }

    try {
        const res = await authFetch(`${API_URL}/me`);
        if (res.ok) {
            const data = await res.json();
            document.getElementById('user-email').innerText = data.user.email;
            document.getElementById('login-section').style.display = 'none';
            document.getElementById('admin-panel').style.display = 'block';
            loadAdminData();
        } else {
            throw new Error('No autorizado');
        }
    } catch (e) {
        clearToken();
        document.getElementById('login-section').style.display = 'flex';
        document.getElementById('admin-panel').style.display = 'none';
    }
}

/*=============== LOGIN / LOGOUT ===============*/
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const loginError = document.getElementById('login-error');

    loginError.innerText = 'Intentando conectar...';

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (res.ok) {
            const data = await res.json();
            saveToken(data.token);
            checkAuth();
        } else {
            const errorData = await res.json().catch(() => ({}));
            loginError.innerText = errorData.message || 'Credenciales inválidas';
        }
    } catch (error) {
        console.error('Login error:', error);
        loginError.innerHTML = `
            Error de conexión con el servidor.<br>
            <small>Asegúrate de haber ejecutado <b>node server.js</b> en tu terminal.</small>
            <br><br>
            <button onclick="enterDemoMode()" class="button button--small button--outline" style="width: 100%; margin-top: 10px;">
                Entrar en Modo Demo (Sin Backend)
            </button>
        `;
    }
});

// Función para entrar al panel sin backend (solo visualización)
window.enterDemoMode = () => {
    saveToken('demo-token');
    window.location.reload();
};

document.getElementById('logout-btn').addEventListener('click', () => {
    clearToken();
    window.location.reload();
});

/*=============== LOAD DATA ===============*/
async function loadAdminData() {
    // Texts
    const contentRes = await fetch(`${API_URL}/content`);
    const content = await contentRes.json();
    Object.keys(content).forEach(key => {
        const field = document.getElementById(`field-${key}`);
        if (field) field.value = content[key];
    });

    // Projects
    loadProjects();
    
    // Users
    loadUsers();
}

/*=============== CRUD TEXTS ===============*/
document.getElementById('texts-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = ['hero_title', 'hero_description', 'hero_image', 'about_title', 'about_description', 'about_philosophy', 'about_image', 'contact_email'];
    
    for (const key of fields) {
        const input = document.getElementById(`field-${key}`);
        const fileInput = document.getElementById(`file-${key}`);
        
        const formData = new FormData();
        formData.append('key', key);

        if (fileInput && fileInput.files.length > 0) {
            formData.append('image', fileInput.files[0]);
        } else {
            formData.append('content', input.value);
        }

        await authFetch(`${API_URL}/content`, {
            method: 'POST',
            body: formData
        });
    }
    alert('Contenidos actualizados');
    loadAdminData(); // Recargar para ver las nuevas URLs
});

/*=============== CRUD PROJECTS ===============*/
async function loadProjects() {
    const res = await fetch(`${API_URL}/projects`);
    const projects = await res.json();
    const list = document.getElementById('admin-projects-list');
    list.innerHTML = '';

    projects.forEach(p => {
        const div = document.createElement('div');
        div.className = 'admin-project-item';
        div.innerHTML = `
            <img src="${p.image_url}" class="admin-project-thumb">
            <div class="admin-project-info">
                <strong>${p.title}</strong>
                <span>${p.location} (${p.year})</span>
            </div>
            <div class="admin-project-actions">
                <button onclick="editProject(${p.id})" class="button button--small">Editar</button>
                <button onclick="deleteProject(${p.id})" class="button button--small button--danger">Eliminar</button>
            </div>
        `;
        list.appendChild(div);
    });
}

document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('project-id').value;
    const formData = new FormData();
    formData.append('title', document.getElementById('project-title').value);
    formData.append('location', document.getElementById('project-location').value);
    formData.append('year', document.getElementById('project-year').value);
    formData.append('type', document.getElementById('project-type').value);
    formData.append('image_url', document.getElementById('project-image-url').value);

    const fileInput = document.getElementById('project-image-file');
    if (fileInput.files[0]) {
        formData.append('image', fileInput.files[0]);
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/projects/${id}` : `${API_URL}/projects`;

    const res = await authFetch(url, {
        method: method,
        body: formData // No Content-Type header here, browser sets it for FormData
    });

    if (res.ok) {
        document.getElementById('project-modal').style.display = 'none';
        loadProjects();
    }
});

window.editProject = async (id) => {
    const res = await fetch(`${API_URL}/projects`);
    const projects = await res.json();
    const p = projects.find(item => item.id == id);
    
    document.getElementById('project-id').value = p.id;
    document.getElementById('project-title').value = p.title;
    document.getElementById('project-location').value = p.location;
    document.getElementById('project-year').value = p.year;
    document.getElementById('project-type').value = p.type;
    document.getElementById('project-image-url').value = p.image_url;
    
    document.getElementById('modal-title').innerText = 'Editar Proyecto';
    document.getElementById('project-modal').style.display = 'flex';
};

window.deleteProject = async (id) => {
    if (confirm('¿Eliminar proyecto?')) {
        await authFetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
        loadProjects();
    }
};

/*=============== USERS ===============*/
async function loadUsers() {
    const res = await authFetch(`${API_URL}/users`);
    const users = await res.json();
    const list = document.getElementById('users-list');
    list.innerHTML = '<h3>Admins actuales:</h3>';
    users.forEach(u => {
        list.innerHTML += `<div>• ${u.email}</div>`;
    });
}

document.getElementById('user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('new-user-email').value;
    const password = document.getElementById('new-user-password').value;

    const res = await authFetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    if (res.ok) {
        alert('Admin creado');
        document.getElementById('user-form').reset();
        loadUsers();
    } else {
        alert('Error al crear usuario');
    }
});

/*=============== UI ===============*/
document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
        document.getElementById(btn.dataset.target).style.display = 'block';
    });
});

document.getElementById('add-project-btn').addEventListener('click', () => {
    document.getElementById('project-form').reset();
    document.getElementById('project-id').value = '';
    document.getElementById('modal-title').innerText = 'Nuevo Proyecto';
    document.getElementById('project-modal').style.display = 'flex';
});

document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('project-modal').style.display = 'none';
});

window.addEventListener('DOMContentLoaded', checkAuth);
