// Fonte única dos projetos: /assets/data/projects.json
// Renderiza os cards e expõe os dados para o modal (window.projectsReady).

const DEFAULT_LANG = "PT";
const projectsContainer = document.getElementById("projectsList");

function projectLang() {
    return window.currentLang ? window.currentLang() : DEFAULT_LANG;
}

// texto de um campo multilíngue, com fallback para PT
function localized(field, lang) {
    if (!field) return "";
    return field[lang] ?? field[DEFAULT_LANG] ?? "";
}

// texto de interface vindo do translation.json (se já carregou)
function uiText(key, lang) {
    const texts = window.translations?.[lang]?.texts ?? window.translations?.[DEFAULT_LANG]?.texts;
    return texts?.[key] ?? "";
}

window.projectsReady = fetch("/assets/data/projects.json")
    .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    })
    .catch(err => {
        console.error("Erro ao carregar projetos:", err);
        return {};
    });

function createCard(key, project) {
    const article = document.createElement("article");
    article.className = "project-card fade-in";
    if (project.featured) article.classList.add("featured");
    article.dataset.key = key;

    const { src, width, height } = project.image;

    // "Ver projeto" só aparece quando o projeto tem um link público
    const viewButton = project.link
        ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer"
                class="project-button" data-umami-event="project-${key}"
                data-i18n="btnViewProject"></a>`
        : "";

    // Play Store: "soon" mostra o aviso de "em breve"; uma URL abre a página do app
    let playStoreButton = "";
    if (project.playStore === "soon") {
        playStoreButton = `<button type="button" class="project-button" data-store-soon
                data-umami-event="project-${key}-playstore">
                <i class="fa-brands fa-google-play" aria-hidden="true"></i> Play Store
            </button>`;
    } else if (project.playStore) {
        playStoreButton = `<a href="${project.playStore}" target="_blank" rel="noopener noreferrer"
                class="project-button" data-umami-event="project-${key}-playstore">
                <i class="fa-brands fa-google-play" aria-hidden="true"></i> Play Store
            </a>`;
    }

    article.innerHTML = `
        <div class="project-image">
            <img src="/assets/images/projects/${src}" width="${width}" height="${height}" decoding="async">
        </div>

        <div class="project-content">
            <ul class="project-tags">
                ${project.techs.map(t => `<li>${t.name}</li>`).join("")}
            </ul>

            <h2 class="project-title">${project.title}</h2>

            <p class="project-description"></p>

            <div class="project-actions">
                <button type="button" class="project-button outline" data-project="${key}"
                    data-umami-event="project-${key}-more" data-i18n="btnMore"></button>

                ${viewButton}
                ${playStoreButton}
            </div>
        </div>
    `;

    return article;
}

// preenche os textos que dependem do idioma, sem recriar o card
function fillCardTexts(card, project, lang) {
    card.querySelector(".project-image img").alt = localized(project.alt, lang);
    card.querySelector(".project-description").innerHTML = localized(project.summary, lang);

    card.querySelectorAll("[data-i18n]").forEach(el => {
        const text = uiText(el.dataset.i18n, lang);
        if (text) el.textContent = text;
    });
}

function revealOnScroll(elements) {
    if (!("IntersectionObserver" in window)) {
        elements.forEach(el => el.classList.add("visible"));
        return;
    }

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    elements.forEach(el => cardObserver.observe(el));
}

async function renderProjects() {
    if (!projectsContainer) return;

    const projects = await window.projectsReady;
    const lang = projectLang();
    const cards = [];

    projectsContainer.innerHTML = "";

    Object.entries(projects).forEach(([key, project]) => {
        const card = createCard(key, project);
        fillCardTexts(card, project, lang);
        projectsContainer.appendChild(card);
        cards.push(card);
    });

    revealOnScroll(cards);
}

async function updateProjectTexts() {
    if (!projectsContainer) return;

    const projects = await window.projectsReady;
    const lang = projectLang();

    projectsContainer.querySelectorAll(".project-card").forEach(card => {
        const project = projects[card.dataset.key];
        if (project) fillCardTexts(card, project, lang);
    });
}

window.addEventListener("languageChanged", updateProjectTexts);

/* ===== AVISO "EM BREVE" (toast) ===== */

const toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
toast.setAttribute("aria-live", "polite");
document.body.appendChild(toast);

let toastTimer = null;

function showToast(message) {
    toast.innerHTML = `<i class="fa-brands fa-google-play" aria-hidden="true"></i><span>${message}</span>`;
    toast.classList.add("visible");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-store-soon]")) return;
    showToast(uiText("playStoreSoon", projectLang()) || "Em breve na Play Store!");
});

renderProjects();
