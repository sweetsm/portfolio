const CV = { fr: '', en: '' };

const LINKS = {
    smartwealthDemo: 'https://sweetsm.github.io/SmartWealth/',
    smartwealthCode: 'https://github.com/sweetsm/SmartWealth',
    smartwealthRelease: 'https://github.com/sweetsm/SmartWealth/releases/tag/v2.0.0',
    montrealDemo: '',
    montrealCode: ''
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

const gallery = document.getElementById('galerie');
const galleryTabs = [...gallery.querySelectorAll('.gallery-tabs a')];
const views = [...gallery.querySelectorAll('.view')];
const viewer = document.getElementById('viewer');
let currentView = 0;

function showView(index, moveFocus) {
    currentView = (index + views.length) % views.length;

    views.forEach((view, i) => { view.hidden = i !== currentView; });
    galleryTabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === currentView));
        tab.tabIndex = i === currentView ? 0 : -1;
    });

    const tab = galleryTabs[currentView];
    const list = tab.closest('ul');
    list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    if (moveFocus) tab.focus({ preventScroll: true });
    if (viewer.open) fillViewer();
}

function fillViewer() {
    const view = views[currentView];
    const image = viewer.querySelector('img');
    image.src = view.querySelector('a').href;
    image.alt = view.querySelector('img').alt;
    document.getElementById('viewerTitle').textContent = galleryTabs[currentView].textContent;
    viewer.querySelector('.viewer-image').scrollTo(0, 0);
}

function setUpGallery() {
    gallery.querySelector('.gallery-tabs').setAttribute('role', 'tablist');
    gallery.querySelector('.gallery-nav').hidden = false;

    galleryTabs.forEach((tab, i) => {
        tab.closest('li').setAttribute('role', 'presentation');
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', views[i].id);
        views[i].setAttribute('role', 'tabpanel');
        views[i].setAttribute('aria-labelledby', tab.id);

        tab.addEventListener('click', event => {
            event.preventDefault();
            showView(i);
        });
    });

    gallery.querySelector('.gallery-tabs').addEventListener('keydown', event => {
        const target = {
            ArrowRight: currentView + 1,
            ArrowLeft: currentView - 1,
            Home: 0,
            End: views.length - 1
        }[event.key];
        if (target === undefined && event.key !== ' ') return;
        event.preventDefault();
        if (target !== undefined) showView(target, true);
    });

    [gallery, viewer].forEach(area => area.addEventListener('click', event => {
        const button = event.target.closest('[data-step]');
        if (button) showView(currentView + Number(button.dataset.step));
    }));

    views.forEach(view => view.querySelector('a').addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
        event.preventDefault();
        viewer.showModal();
        fillViewer();
    }));

    viewer.addEventListener('click', event => {
        if (event.target.closest('[data-close]') || event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
        views[currentView].querySelector('a').focus({ preventScroll: true });
    });
    viewer.addEventListener('keydown', event => {
        const image = viewer.querySelector('.viewer-image');
        if (image.scrollWidth > image.clientWidth && document.activeElement === image) return;
        if (event.key === 'ArrowRight') showView(currentView + 1);
        if (event.key === 'ArrowLeft') showView(currentView - 1);
    });

    showView(0);
}

const TRANSLATED_ATTRIBUTES = ['content', 'aria-label', 'alt', 'href', 'src', 'srcset'];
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
            if (!frenchAttributes.has(element)) frenchAttributes.set(element, {});
            const french = frenchAttributes.get(element);
            if (!(attribute in french)) french[attribute] = element.getAttribute(attribute);
            const value = isEnglish
                ? element.getAttribute(`data-en-${attribute}`)
                : frenchAttributes.get(element)[attribute];
            if (element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
        });
    });

    document.querySelectorAll('[data-link="cv"][href]').forEach(link => {
        link.href = CV[language] || CV.fr || CV.en;
    });

    if (viewer.open) fillViewer();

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
setUpGallery();
setTheme(root.dataset.theme);

const requestedLanguage = new URLSearchParams(location.search).get('lang') || readSetting('language');
setLanguage(requestedLanguage === 'en' ? 'en' : 'fr');
