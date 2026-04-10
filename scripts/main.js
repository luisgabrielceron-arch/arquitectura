/*=============== LOCAL BACKEND CONFIG ===============*/
const API_URL = 'http://localhost:3000/api';

/*=============== FETCH & RENDER DATA ===============*/
async function loadSiteData() {
    try {
        // 1. Fetch Site Content (Texts)
        let content = {};
        try {
            const contentRes = await fetch(`${API_URL}/content`);
            if (contentRes.ok) content = await contentRes.json();
            else throw new Error();
        } catch (e) {
            content = {
                hero_title: "Arquitectura que\nrespira.",
                hero_description: "Creamos espacios minimalistas donde la luz y la forma se encuentran para definir una nueva forma de habitar.",
                hero_image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
                about_title: "El Estudio",
                about_description: "Fundado en 2015, nuestro estudio se dedica a la creación de arquitectura contemporánea.",
                about_philosophy: "Honestidad de materiales, precisión técnica y búsqueda de luz natural.",
                contact_email: "hola@estudioa.com"
            };
        }

        // Update Hero
        if (content.hero_title) document.getElementById('hero-title').innerHTML = content.hero_title.replace('\n', '<br>');
        if (content.hero_description) document.getElementById('hero-description').innerText = content.hero_description;
        if (content.hero_image) {
            document.getElementById('hero-img').src = content.hero_image;
        } else {
            document.getElementById('hero-img').src = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop";
        }

        // Update About
        if (content.about_title) document.getElementById('about-title').innerText = content.about_title;
        if (content.about_description) document.getElementById('about-description').innerText = content.about_description;
        if (content.about_philosophy) document.getElementById('about-philosophy').innerText = content.about_philosophy;
        if (content.about_image) {
            document.getElementById('about-img').src = content.about_image;
        } else {
            document.getElementById('about-img').src = "https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=2069&auto=format&fit=crop";
        }

        // Update Contact
        if (content.contact_email) {
            const contactLink = document.getElementById('contact-link');
            contactLink.href = `mailto:${content.contact_email}`;
            contactLink.innerText = `Escríbenos: ${content.contact_email}`;
        }

        // 2. Fetch Projects
        let projects = [];
        try {
            const projectsRes = await fetch(`${API_URL}/projects`);
            if (projectsRes.ok) projects = await projectsRes.json();
            else throw new Error();
        } catch (e) {
            console.log("Usando datos de prueba (backend no detectado)");
            projects = [
                { title: 'Casa Brisa', location: 'Costa Rica', year: '2023', type: 'Residencial', image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop' },
                { title: 'Centro Ágora', location: 'Madrid', year: '2022', type: 'Comercial', image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop' }
            ];
        }

        const projectsGrid = document.getElementById('projects-grid');
        projectsGrid.innerHTML = ''; // Clear loading state

        projects.forEach(project => {
            const projectCard = `
                <article class="project__card reveal">
                    <div class="project__image-container">
                        <img src="${project.image_url}" alt="${project.title}" class="project__img">
                    </div>
                    <div class="project__content">
                        <span class="project__type">${project.type}</span>
                        <h3 class="project__title">${project.title}</h3>
                        <div class="project__details">
                            <span class="project__location">${project.location}</span>
                            <span class="project__year">${project.year}</span>
                        </div>
                    </div>
                </article>
            `;
            projectsGrid.insertAdjacentHTML('beforeend', projectCard);
        });

        // Initialize animations for new elements
        setTimeout(() => {
            initReveal();
        }, 100);

    } catch (error) {
        console.error('Error loading site data:', error);
    }
}

/*=============== SHOW MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
      navToggle = document.getElementById('nav-toggle'),
      navClose = document.getElementById('nav-close')

if(navToggle) navToggle.addEventListener('click', () => navMenu.classList.add('nav__menu--show'))
if(navClose) navClose.addEventListener('click', () => navMenu.classList.remove('nav__menu--show'))

/*=============== REMOVE MENU MOBILE ===============*/
const navLink = document.querySelectorAll('.nav__link')
navLink.forEach(n => n.addEventListener('click', () => navMenu.classList.remove('nav__menu--show')))

/*=============== CHANGE BACKGROUND HEADER ===============*/
function scrollHeader(){
    const header = document.getElementById('header')
    if(this.scrollY >= 50) header.classList.add('scroll-header'); else header.classList.remove('scroll-header')
}
window.addEventListener('scroll', scrollHeader)

/*=============== SCROLL REVEAL ANIMATION ===============*/
function initReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal--visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach(element => revealOnScroll.observe(element));
}

/*=============== INITIALIZE ===============*/
window.addEventListener('DOMContentLoaded', () => {
    loadSiteData();
});
