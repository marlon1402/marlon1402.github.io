// Modal "Saiba mais" dos projetos.
// Usa os dados carregados por projects.js (window.projectsReady).

const modal = document.getElementById("project-modal");
const modalDialog = modal?.querySelector(".modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const closeButton = modal?.querySelector(".modal-close");

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

let activeProjectKey = null;
let lastFocused = null;

function modalLang() {
    return window.currentLang ? window.currentLang() : "PT";
}

function fillModal(project, lang) {
    modalTitle.textContent = project.title;
    modalBody.innerHTML = "";

    /* ===== TECNOLOGIAS (só as que têm ícone no devicon: "id") ===== */
    const techsWithIcon = (project.techs || []).filter(tech => tech.id);

    if (techsWithIcon.length) {
        const techList = document.createElement("ul");
        techList.className = "modal-techs";

        techsWithIcon.forEach((tech, index) => {
            const li = document.createElement("li");
            li.title = tech.name;
            li.style.setProperty("--i", index);
            li.innerHTML = `<i class="devicon-${tech.id}-plain" aria-hidden="true"></i><span class="visually-hidden">${tech.name}</span>`;
            techList.appendChild(li);
        });

        modalBody.appendChild(techList);
    }

    /* ===== TEXTO MULTILÍNGUE ===== */
    const content = project.content[lang] || project.content.PT;

    content.forEach((text, index) => {
        const p = document.createElement("p");
        p.style.setProperty("--i", index);
        p.innerHTML = text;
        modalBody.appendChild(p);
    });
}

async function openModal(projectKey, trigger) {
    const projects = await window.projectsReady;
    const project = projects?.[projectKey];
    if (!project) return;

    activeProjectKey = projectKey;
    lastFocused = trigger || document.activeElement;

    fillModal(project, modalLang());

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalDialog.scrollTop = 0;

    closeButton.focus();
}

function closeModal() {
    if (!modal.classList.contains("active")) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeProjectKey = null;

    if (lastFocused && document.contains(lastFocused)) {
        lastFocused.focus();
    }
    lastFocused = null;
}

// mantém o foco dentro do modal enquanto ele está aberto
function trapFocus(e) {
    const focusable = [...modalDialog.querySelectorAll(FOCUSABLE)];
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
}

if (modal && modalDialog && modalTitle && modalBody && closeButton) {
    // 🔹 ABRIR MODAL
    document.addEventListener("click", (e) => {
        const button = e.target.closest("[data-project]");
        if (!button) return;

        openModal(button.dataset.project, button);
    });

    // 🔹 FECHAR MODAL
    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
        if (!modal.classList.contains("active")) return;

        if (e.key === "Escape") closeModal();
        if (e.key === "Tab") trapFocus(e);
    });

    // 🔹 TROCA DE IDIOMA COM O MODAL ABERTO: atualiza o conteúdo
    window.addEventListener("languageChanged", async () => {
        if (!activeProjectKey) return;

        const projects = await window.projectsReady;
        const project = projects?.[activeProjectKey];
        if (project) fillModal(project, modalLang());
    });
}
