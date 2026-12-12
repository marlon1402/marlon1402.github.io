async function loadComponent(selector, path) {
    const el = document.querySelector(selector);
    if (!el) return;

    const res = await fetch(path);
    const html = await res.text();

    el.innerHTML = html;
}

async function loadComponents() {
    await loadComponent('#header', '/components/header.html');

    // 🔥 inicializa TUDO depois que o header existe
    initAfterComponents();
}

function initAfterComponents() {
    // 🔥 idioma
    if (window.applyLang && window.translations) {
        const lang = window.currentLang ? window.currentLang() : 'PT';
        window.applyLang(lang);
    }

    if (window.initLanguage) {
        window.initLanguage();
    }

    // 🔥 tema
    if (window.initTheme) {
        window.initTheme();
    }

    // 🔥 menu mobile
    initMobileMenu();
}

/* ========================= */
/* 📱 MENU MOBILE */
/* ========================= */
function initMobileMenu() {
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('headerControls');

    if (!toggle || !menu) return;

    // evitar duplicação de eventos
    toggle.replaceWith(toggle.cloneNode(true));
    const newToggle = document.getElementById('menuToggle');

    newToggle.setAttribute('aria-expanded', 'false');

    // abre/fecha o menu e troca o ícone (hambúrguer <-> X)
    function setMenuOpen(open) {
        menu.classList.toggle('open', open);
        newToggle.classList.toggle('active', open);
        newToggle.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('menu-open', open);
    }

    newToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!menu.classList.contains('open'));
    });

    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !newToggle.contains(e.target)) {
            setMenuOpen(false);
        }
    });

    // fechar ao clicar em link
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    // fechar com Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('open')) {
            setMenuOpen(false);
            newToggle.focus();
        }
    });

    // fechar ao passar para o layout desktop (evita a página ficar travada)
    window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
        if (e.matches) setMenuOpen(false);
    });
}

/* ========================= */
/* 🚀 START */
/* ========================= */
loadComponents();