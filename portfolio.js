const CV = { fr: '', en: '' };

const LINKS = {
    smartwealthDemo: 'https://marwahoumayed22.github.io/SmartWealth/?demo',
    smartwealthCode: 'https://github.com/marwahoumayed22/SmartWealth',
    montrealDemo: '',
    montrealCode: '',

    attestationWharton: '',
    attestationEpfl: '',
    attestationGoogle: ''
};

const MONTREAL_CAPTURE = { src: '', fr: '', en: '' };

const SITE_URL = 'https://sweetsm.github.io/portfolio/';

const root = document.documentElement;

function readSetting(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
}

function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (error) {}
}

function showOptionalContent() {
    document.querySelectorAll('[data-link]').forEach(link => {
        const key = link.dataset.link;
        const url = key === 'cv' ? CV.fr || CV.en : LINKS[key];
        if (!url) return;
        link.href = url;
        link.hidden = false;
        const container = link.closest('li, p');
        if (container) container.hidden = false;
    });

    document.querySelectorAll('.links').forEach(list => {
        list.hidden = !list.querySelector('li:not([hidden])');
    });

    if (MONTREAL_CAPTURE.src) {
        const image = document.createElement('img');
        image.src = MONTREAL_CAPTURE.src;
        image.alt = MONTREAL_CAPTURE.fr;
        image.setAttribute('data-en-alt', MONTREAL_CAPTURE.en);
        const figure = document.getElementById('montrealCapture');
        figure.append(image);
        figure.hidden = false;
    }

    document.querySelectorAll('.capture img').forEach(image => {
        const removeCapture = () => image.closest('.capture').remove();
        if (image.complete && image.naturalWidth === 0 && image.currentSrc) removeCapture();
        else image.addEventListener('error', removeCapture);
    });
}

const TRANSLATED_ATTRIBUTES = ['content', 'aria-label', 'alt'];
const frenchText = new Map();
const frenchAttributes = new Map();
const langToggle = document.getElementById('langToggle');

function setLanguage(language) {
    const isEnglish = language === 'en';

    document.querySelectorAll('[data-en]').forEach(element => {
        if (!frenchText.has(element)) frenchText.set(element, element.textContent);
        element.textContent = isEnglish ? element.dataset.en : frenchText.get(element);
    });

    TRANSLATED_ATTRIBUTES.forEach(attribute => {
        document.querySelectorAll(`[data-en-${attribute}]`).forEach(element => {
            if (!frenchAttributes.has(element)) frenchAttributes.set(element, element.getAttribute(attribute));
            element.setAttribute(attribute, isEnglish
                ? element.getAttribute(`data-en-${attribute}`)
                : frenchAttributes.get(element));
        });
    });

    document.querySelectorAll('[data-link="cv"][href]').forEach(link => {
        link.href = CV[language] || CV.fr || CV.en;
    });

    document.querySelector('link[rel="canonical"]').href = SITE_URL + (isEnglish ? '?lang=en' : '');

    root.lang = isEnglish ? 'en-CA' : 'fr-CA';
    langToggle.textContent = isEnglish ? 'FR' : 'EN';
    langToggle.lang = isEnglish ? 'fr' : 'en';
    langToggle.setAttribute('aria-label', isEnglish ? 'FR, version française' : 'EN, English version');
}

langToggle.addEventListener('click', () => {
    const language = root.lang.startsWith('fr') ? 'en' : 'fr';
    setLanguage(language);
    saveSetting('language', language);

    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    try { history.replaceState(null, '', url); } catch (error) {}
});

const themeToggle = document.getElementById('themeToggle');

function setTheme(theme) {
    root.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#3a2a58' : '#cdbce6';
}

themeToggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    saveSetting('theme', theme);
});

const menu = document.getElementById('menu');
const menuToggle = document.getElementById('menuToggle');
const menuLinks = [...menu.querySelectorAll('a')];

function setMenu(isOpen) {
    menu.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        menuToggle.focus();
    }
});

const sectionObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
        menuLinks.forEach(link => {
            if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    });
}, { rootMargin: '-30% 0px -65% 0px' });

document.querySelectorAll('main > section').forEach(section => sectionObserver.observe(section));

showOptionalContent();
setTheme(root.dataset.theme);

const requestedLanguage = new URLSearchParams(location.search).get('lang') || readSetting('language');
setLanguage(requestedLanguage === 'en' ? 'en' : 'fr');
