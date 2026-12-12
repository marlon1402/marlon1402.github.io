/* ===== TEMA ATUAL =====
   1. a escolha feita no botão de tema (salva em preferredTheme), ou
   2. o tema do sistema (prefers-color-scheme), acompanhando mudanças ao vivo.
   Só a escolha explícita é salva: quem nunca escolheu segue o sistema. */

const THEME_STORAGE_KEY = 'preferredTheme';
const systemLightQuery = window.matchMedia('(prefers-color-scheme: light)');

// a chave antiga 'theme' era gravada em toda visita, mesmo sem escolha do visitante
localStorage.removeItem('theme');

function savedTheme() {
    const theme = localStorage.getItem(THEME_STORAGE_KEY);
    return theme === 'light' || theme === 'dark' ? theme : null;
}

function currentTheme() {
    return savedTheme() || (systemLightQuery.matches ? 'light' : 'dark');
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);

    const themeSwitch = document.getElementById('themeSwitch');
    const themeIcon = document.getElementById('themeIcon');

    if (themeSwitch) {
        themeSwitch.setAttribute('aria-checked', theme === 'light');
    }

    if (themeIcon) {
        themeIcon.innerHTML = theme === 'light'
            ? `<circle cx="12" cy="12" r="5"></circle>
               <line x1="12" y1="1" x2="12" y2="3"></line>
               <line x1="12" y1="21" x2="12" y2="23"></line>
               <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
               <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
               <line x1="1" y1="12" x2="3" y2="12"></line>
               <line x1="21" y1="12" x2="23" y2="12"></line>
               <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
               <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`
            : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />`;
    }
}

function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';

    // escolha explícita do visitante: passa a valer em todas as páginas
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
}

function bindTheme() {
    const themeSwitch = document.getElementById('themeSwitch');

    // evita registrar o clique duas vezes (initTheme pode rodar mais de uma vez)
    if (!themeSwitch || themeSwitch.dataset.bound) return;
    themeSwitch.dataset.bound = 'true';

    themeSwitch.addEventListener('click', toggleTheme);
}

function initTheme() {
    applyTheme(currentTheme());
    bindTheme();
}

/* aplica já, antes do primeiro desenho da página, para não piscar o tema errado */
applyTheme(currentTheme());

/* sistema mudou de claro para escuro (ou vice-versa) com a página aberta */
systemLightQuery.addEventListener('change', () => {
    if (!savedTheme()) applyTheme(currentTheme());
});

/* 🔥 quando header carregar */
window.addEventListener('componentsLoaded', () => {
    initTheme();
});

/* 🔥 fallback */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
});

/* 🔥 botão voltar (bfcache) */
window.addEventListener('pageshow', () => {
    applyTheme(currentTheme());
});

window.initTheme = initTheme;
