let translations = {};

/* ===== IDIOMA ATUAL =====
   1. a escolha feita no seletor (salva em preferredLang), ou
   2. o idioma do navegador (pt, es, en), ou
   3. inglês, para qualquer outro idioma.
   Só a escolha explícita é salva: quem nunca escolheu segue o navegador. */

const SUPPORTED_LANGS = ['PT', 'EN', 'ES'];
const LANG_STORAGE_KEY = 'preferredLang';

// a chave antiga 'lang' era gravada em toda visita, mesmo sem escolha do visitante
localStorage.removeItem('lang');

function detectBrowserLang() {
    const prefs = navigator.languages?.length ? navigator.languages : [navigator.language || ''];

    for (const pref of prefs) {
        const code = pref.slice(0, 2).toUpperCase();
        if (SUPPORTED_LANGS.includes(code)) return code;
    }

    return 'EN';
}

function currentLang() {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return SUPPORTED_LANGS.includes(saved) ? saved : detectBrowserLang();
}

window.currentLang = currentLang;

// 🔹 CARREGAR JSON
async function loadTranslations() {
    try {
        const response = await fetch('/assets/data/translation.json');
        translations = await response.json();

        // 🔥 CORREÇÃO CRÍTICA
        window.translations = translations;

        initLanguage();
    } catch (error) {
        console.error('Erro ao carregar traduções:', error);
    }
}

function applyLang(lang) {
    const t = translations[lang];
    if (!t) return;

    // 🔥 busca elementos SEMPRE atualizado
    const activeLangFlag = document.getElementById('activeLangFlag');
    const activeLangCode = document.getElementById('activeLangCode');

    if (activeLangFlag && activeLangCode) {
        activeLangFlag.textContent = t.flag;
        activeLangCode.textContent = lang;
    }

    document.documentElement.setAttribute('lang', t.locale);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        const value = t.texts[key];

        if (value !== undefined) {
            el.innerHTML = value.replace(/\n/g, '<br>');
        }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
        const attrConfig = el.dataset.i18nAttr.split(',');

        attrConfig.forEach(pair => {
            const [attr, key] = pair.split(':').map(s => s.trim());
            const value = t.texts[key];

            if (value !== undefined) {
                el.setAttribute(attr, value);
            }
        });
    });

    updateMailtoLinks(t.texts);

    window.dispatchEvent(new Event("languageChanged"));
}

/* ===== E-MAIL COM ASSUNTO E MENSAGEM PRONTOS =====
   Links com data-mailto="endereço" recebem assunto (mailSubject) e
   mensagem (mailBody) no idioma atual. O href escrito no HTML já traz
   a versão em português, para funcionar mesmo sem JavaScript. */
function updateMailtoLinks(texts) {
    const subject = texts.mailSubject;
    const body = texts.mailBody;
    if (!subject || !body) return;

    // quebras de linha em mailto: devem ser CRLF (RFC 6068)
    const encode = text => encodeURIComponent(text.replace(/\r?\n/g, '\r\n'));

    document.querySelectorAll('a[data-mailto]').forEach(link => {
        link.href = `mailto:${link.dataset.mailto}?subject=${encode(subject)}&body=${encode(body)}`;
    });
}

function bindDropdownEvents() {
    const langWrapper = document.getElementById('langWrapper');
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');

    if (!langBtn || !langWrapper || !langDropdown) return;

    // evita registrar os eventos duas vezes (initLanguage pode rodar mais de uma vez)
    if (langWrapper.dataset.bound) return;
    langWrapper.dataset.bound = 'true';

    langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = langWrapper.classList.toggle('open');
        langBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', () => {
        langWrapper.classList.remove('open');
        langBtn.setAttribute('aria-expanded', 'false');
    });

    langDropdown.querySelectorAll('.lang-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();

            langDropdown.querySelectorAll('.lang-option')
                .forEach(o => o.classList.remove('active'));

            opt.classList.add('active');
            langWrapper.classList.remove('open');
            langBtn.setAttribute('aria-expanded', 'false');

            // escolha explícita do visitante: passa a valer em todas as páginas
            localStorage.setItem(LANG_STORAGE_KEY, opt.dataset.lang);
            applyLang(opt.dataset.lang);
        });
    });
}

function initLanguage() {
    const lang = currentLang();
    const langDropdown = document.getElementById('langDropdown');

    // páginas sem cabeçalho (ex.: /links/) não têm o seletor,
    // mas ainda assim usam o idioma atual
    if (langDropdown) {
        const selected = langDropdown.querySelector(`[data-lang="${lang}"]`);

        if (selected) {
            langDropdown.querySelector('.lang-option.active')?.classList.remove('active');
            selected.classList.add('active');
        }
    }

    applyLang(lang);

    if (langDropdown) bindDropdownEvents();
}

// 🔥 🔥 FIX DO BOTÃO VOLTAR (bfcache)
window.addEventListener('pageshow', () => {
    // reaplica sempre (seguro e simples)
    if (translations && Object.keys(translations).length > 0) {
        initLanguage();
    }
});
// 🔹 START
loadTranslations();

// 🔹 EXPOR GLOBAL (para components.js)
window.applyLang = applyLang;
window.initLanguage = initLanguage;
window.bindDropdownEvents = bindDropdownEvents;
window.translations = translations;