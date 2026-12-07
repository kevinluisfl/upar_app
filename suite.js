/**
 * ==============================================================================
 * UPARAPP STUDIO - CONTROLADOR MAESTRO DE LA SUITE (4 APPS EN 1)
 * ==============================================================================
 */

const SUITE_KEYS = {
    THEME: 'uparapp_suite_theme',
    LANG: 'uparapp_suite_lang',
    ACTIVE_APP: 'uparapp_suite_active_app',
    MOBILE_NAV_MODE: 'uparapp_suite_mobile_nav_mode',
    CHILD_THEMES: ['uparpuzzle_theme', 'ruleta_theme', 'upartrivia_theme', 'upargrade_theme'],
    CHILD_LANGS: ['uparpuzzle_lang', 'ruleta_lang', 'upartrivia_lang', 'upargrade_lang']
};

/* Configuración de identidad visual (Título, Color, Icono, Insignia y Subtítulo) para Inicio y cada App */
const BRAND_PROFILES = {
    dashboard: {
        titleHtml: 'Upar<span class="text-indigo">App</span>',
        icon: 'fa-solid fa-cubes',
        logoGrad: 'bg-grad-indigo',
        badgeClass: 'badge-indigo',
        badgeEs: 'Suite 4 en 1',
        badgeEn: '4-in-1 Suite',
        subEs: 'Ecosistema interactivo de herramientas para el aula',
        subEn: 'Interactive classroom tools ecosystem'
    },
    uparpuzzle: {
        titleHtml: 'Upar<span class="text-blue">Puzzle</span>',
        icon: 'fa-solid fa-puzzle-piece',
        logoGrad: 'bg-grad-blue',
        badgeClass: 'badge-blue',
        badgeEs: 'Interactivo',
        badgeEn: 'Interactive',
        subEs: 'Generador de Sopas de Letras y Crucigramas',
        subEn: 'Word Search & Crossword Generator'
    },
    uparwheel: {
        titleHtml: 'Upar<span class="text-emerald">Wheel</span>',
        icon: 'fa-solid fa-dharmachakra',
        logoGrad: 'bg-grad-emerald',
        badgeClass: 'badge-emerald',
        badgeEs: 'Interactivo',
        badgeEn: 'Interactive',
        subEs: 'Ruleta de selección y participación interactiva',
        subEn: 'Interactive selection and participation wheel'
    },
    upartrivia: {
        titleHtml: 'Upar<span class="text-amber">Trivia</span>',
        icon: 'fa-solid fa-brain',
        logoGrad: 'bg-grad-amber',
        badgeClass: 'badge-amber',
        badgeEs: 'Edición Millonario',
        badgeEn: 'Millionaire Edition',
        subEs: 'Plataforma interactiva de trivias por niveles',
        subEn: 'Interactive tiered trivia platform'
    },
    upargrade: {
        titleHtml: 'Upar<span class="text-rose">Grade</span>',
        icon: 'fa-solid fa-qrcode',
        logoGrad: 'bg-grad-rose',
        badgeClass: 'badge-rose',
        badgeEs: 'ICFES & OMR',
        badgeEn: 'ICFES & OMR',
        subEs: 'Generador de hojas de respuesta y calificación óptica',
        subEn: 'OMR answer sheet generator and optical grading'
    }
};

const SUITE_I18N = {
    es: {
        navHome: 'Inicio',
        settingsLabel: 'Ajustes',
        mobileInstallText: 'Instalar App',
        installMaster: 'Instalar App',
        mobileLangText: 'Idioma',
        mobileThemeText: 'Tema',
        mobileBackupText: 'Respaldo',
        mobileFsText: 'Pantalla',
        mobileNavToBottom: 'Barra Inferior',
        mobileNavToRadial: 'Botón Flotante',
        toastNavBottom: 'Menú móvil cambiado a barra fija inferior',
        toastNavRadial: 'Menú móvil cambiado a botón flotante radial',
        btnMasterBackup: 'Respaldo',
        heroKicker: '<i class="fa-solid fa-wand-magic-sparkles"></i> UparSoft Educación Digital',
        heroTitle: 'Bienvenido a UparApp Studio',
        heroDesc: 'Selecciona cualquiera de las 4 herramientas pedagógicas interactivas. Todos tus datos, temas visuales e idioma están sincronizados automáticamente en un solo lugar.',
        statTotalSaved: 'Registros Guardados',
        btnHeroExport: 'Exportar Todo',
        btnHeroImport: 'Importar Todo',
        // btnHeroQr: 'QR Sync',
        tagPuzzle: 'Pasatiempos Didácticos',
        descPuzzle: 'Generador algorítmico interactivo de Sopas de Letras (con fusión multicolor en cruces) y Crucigramas inteligentes listos para proyectar o imprimir en PDF/PNG.',
        badgePuzzlePrint: 'Impresión A4 & PNG',
        launchPuzzle: 'Abrir UparPuzzle',
        tagWheel: 'Participación en Aula',
        descWheel: 'Doble ruleta aleatoria sincronizada para selección de estudiantes y asignación de temas, con limpiador inteligente de listas de plataforma, voz y sonido real.',
        badgeWheelVoice: 'Narrador por Voz',
        launchWheel: 'Abrir UparWheel',
        tagTrivia: 'Edición Millonario',
        descTrivia: 'Competencia escolar por niveles estilo "¿Quién quiere ser millonario?" con 3 comodines, perfiles docentes, carga masiva (Excel/Texto/JSON), rondas a medida y ranking.',
        launchTrivia: 'Abrir UparTrivia',
        tagGrade: 'Evaluación ICFES OMR',
        descGrade: 'Diseñador de exámenes, generador de hojas de respuesta tipo ICFES (completas o simplificadas hasta 6 por página) y escáner óptico OMR por cámara o fotografía.',
        launchGrade: 'Abrir UparGrade',
        metricPuzzleUnit: 'actividades guardadas',
        metricWheelUnit: 'elementos en ruletas',
        metricTriviaBanksUnit: 'bancos de preguntas',
        metricTriviaScoresUnit: 'récords en ranking',
        metricGradeExamsUnit: 'exámenes creados',
        metricGradeResultsUnit: 'hojas calificadas',
        modalBackupTitle: 'Respaldo Maestro de UparApp Studio',
        modalBackupDesc: 'Exporta o importa en un único archivo .json todos los datos guardados en las 4 aplicaciones (crucigramas, listas de ruletas, bancos/rankings de trivia y exámenes/notas de UparGrade).',
        modalBtnExport: 'Descargar Respaldo (.json)',
        modalBtnImport: 'Cargar Archivo (.json)',
        modalBtnClose: 'Cerrar',
        footerText: '<strong>UparApp Studio</strong> — Suite Educativa creada por <a href="https://github.com/kevinluisfl" target="_blank">(klfl)</a> • UparSoft 💻',
        toastExportOk: 'Respaldo maestro de las 4 aplicaciones descargado con éxito',
        toastImportOk: 'Respaldo maestro restaurado en las 4 aplicaciones'
    },
    en: {
        navHome: 'Home',
        settingsLabel: 'Settings',
        btnMasterBackup: 'Backup',
        installMaster: 'Install App',
        mobileInstallText: 'Install App',
        mobileLangText: 'Language',
        mobileThemeText: 'Theme',
        mobileBackupText: 'Backup',
        mobileFsText: 'Fullscreen',
        mobileNavToBottom: 'Bottom Bar',
        mobileNavToRadial: 'Floating Button',
        toastNavBottom: 'Mobile menu switched to fixed bottom bar',
        toastNavRadial: 'Mobile menu switched to floating radial button',
        heroKicker: '<i class="fa-solid fa-wand-magic-sparkles"></i> UparSoft Digital Education',
        heroTitle: 'Welcome to UparApp Studio',
        heroDesc: 'Pick any of the 4 interactive teaching tools below. All your saved data, visual themes, and language preferences are automatically synced in one place.',
        statTotalSaved: 'Total Saved Records',
        btnHeroExport: 'Export All',
        btnHeroImport: 'Import All',
        // btnHeroQr: 'QR Sync',
        tagPuzzle: 'Educational Puzzles',
        descPuzzle: 'Interactive algorithmic generator for Word Searches (with multi-color intersection blending) and smart Crosswords ready to project or print in PDF/PNG.',
        badgePuzzlePrint: 'A4 Print & PNG',
        launchPuzzle: 'Open UparPuzzle',
        tagWheel: 'Classroom Selector',
        descWheel: 'Synchronized dual random wheel for student selection and topic assignment, featuring a smart platform list cleaner, voice narrator, and real sound.',
        badgeWheelVoice: 'Voice Narrator',
        launchWheel: 'Open UparWheel',
        tagTrivia: 'Millionaire Edition',
        descTrivia: 'Tiered classroom quiz game inspired by "Who Wants to Be a Millionaire?" with 3 lifelines, teacher profiles, multi-format bulk loader, custom rounds, and leaderboard.',
        launchTrivia: 'Open UparTrivia',
        tagGrade: 'ICFES OMR Grading',
        descGrade: 'Exam designer, ICFES-style optical answer sheet generator (full or compact up to 6 per page), and automated OMR scanner via camera or photo.',
        launchGrade: 'Open UparGrade',
        metricPuzzleUnit: 'saved activities',
        metricWheelUnit: 'wheel items',
        metricTriviaBanksUnit: 'question banks',
        metricTriviaScoresUnit: 'leaderboard records',
        metricGradeExamsUnit: 'created exams',
        metricGradeResultsUnit: 'graded sheets',
        modalBackupTitle: 'UparApp Studio Master Backup',
        modalBackupDesc: 'Export or import all saved data across all 4 applications (puzzles, wheel lists, trivia banks/leaderboards, and OMR exams/grades) in a single .json file.',
        modalBtnExport: 'Download Backup (.json)',
        modalBtnImport: 'Load File (.json)',
        modalBtnClose: 'Close',
        footerText: '<strong>UparApp Studio</strong> — Educational Suite created by <a href="https://github.com/kevinluisfl" target="_blank">(klfl)</a> • UparSoft 💻',
        toastExportOk: 'Master backup for all 4 apps downloaded successfully',
        toastImportOk: 'Master backup restored across all 4 apps'
    }
};

let suiteState = {
    activeApp: 'dashboard',
    theme: localStorage.getItem(SUITE_KEYS.THEME) || localStorage.getItem('uparpuzzle_theme') || 'light',
    lang: localStorage.getItem(SUITE_KEYS.LANG) || localStorage.getItem('uparpuzzle_lang') || 'es',
    mobileNavMode: localStorage.getItem(SUITE_KEYS.MOBILE_NAV_MODE) || 'radial'
};

function st(key) {
    return SUITE_I18N[suiteState.lang]?.[key] ?? SUITE_I18N.es[key] ?? key;
}

/* --------------------------------------------------------------------------
   1. ACTUALIZACIÓN DINÁMICA DE LA MARCA ARRIBA A LA IZQUIERDA
   -------------------------------------------------------------------------- */
function updateTopBarBrandIdentity() {
    const profile = BRAND_PROFILES[suiteState.activeApp] || BRAND_PROFILES.dashboard;
    const isDashboard = suiteState.activeApp === 'dashboard';

    const logoEl = document.getElementById('suiteBrandLogo');
    const iconEl = document.getElementById('suiteBrandIcon');
    const customSvgEl = document.getElementById('suiteBrandCustomSvg');
    const titleEl = document.getElementById('suiteBrandTitle');
    const badgeEl = document.getElementById('uiSuiteBadge');
    const subEl = document.getElementById('uiSuiteSubtitle');

    if (logoEl) {
        logoEl.className = isDashboard ? 'suite-logo' : `suite-logo ${profile.logoGrad}`;
        logoEl.style.padding = isDashboard ? '0' : '';
        logoEl.style.overflow = 'hidden';
    }
    if (customSvgEl) {
        customSvgEl.style.display = isDashboard ? 'block' : 'none';
    }
    if (iconEl) {
        iconEl.style.display = isDashboard ? 'none' : '';
        iconEl.className = profile.icon;
    }
    if (titleEl) {
        titleEl.innerHTML = profile.titleHtml;
    }
    if (badgeEl) {
        badgeEl.className = `suite-badge ${profile.badgeClass} hide-md`;
        badgeEl.textContent = suiteState.lang === 'en' ? profile.badgeEn : profile.badgeEs;
    }
    if (subEl) {
        subEl.textContent = suiteState.lang === 'en' ? profile.subEn : profile.subEs;
    }
}

/* --------------------------------------------------------------------------
   2. PERSISTENCIA Y NAVEGACIÓN ENTRE DASHBOARD Y LAS 4 APLICACIONES
   -------------------------------------------------------------------------- */
function persistThemeAndLangToStorage() {
    localStorage.setItem(SUITE_KEYS.THEME, suiteState.theme);
    SUITE_KEYS.CHILD_THEMES.forEach(k => localStorage.setItem(k, suiteState.theme));

    localStorage.setItem(SUITE_KEYS.LANG, suiteState.lang);
    SUITE_KEYS.CHILD_LANGS.forEach(k => localStorage.setItem(k, suiteState.lang));
}

function openSuiteApp(appKey) {
    suiteState.activeApp = appKey;
    localStorage.setItem(SUITE_KEYS.ACTIVE_APP, appKey);
    persistThemeAndLangToStorage();
    updateTopBarBrandIdentity();
    syncRadialDockState(appKey);

    document.querySelectorAll('.suite-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.app === appKey);
    });

    document.querySelectorAll('.suite-view').forEach(v => v.classList.remove('active'));

    const footer = document.getElementById('suiteMainFooter');

    if (appKey === 'dashboard') {
        document.getElementById('viewDashboard').classList.add('active');
        if (footer) footer.classList.remove('hidden');
        refreshDashboardMetrics();
        return;
    }

    if (footer) footer.classList.add('hidden');

    const targetSection = document.getElementById(`viewApp_${appKey}`);
    const iframe = document.getElementById(`frame_${appKey}`);
    if (targetSection) targetSection.classList.add('active');

    const frameBg = suiteState.theme === 'dark' ? '#020617' : '#f8fafc';
    if (targetSection) targetSection.style.backgroundColor = frameBg;

    const loader = document.getElementById(`loader_${appKey}`);

    if (iframe) {
        iframe.style.backgroundColor = frameBg;
        const targetUrl = `${iframe.dataset.src}?suite=1&theme=${suiteState.theme}&lang=${suiteState.lang}`;
        if (!iframe.getAttribute('src')) {
            if (loader) loader.classList.remove('is-hidden');
            iframe.style.opacity = '0';
            iframe.style.transition = 'opacity 0.15s ease';
            iframe.onload = () => {
                injectSeamlessChildMode(iframe, appKey);
                syncSingleIframeAppearance(iframe);
                iframe.style.opacity = '1';
                if (loader) loader.classList.add('is-hidden');
            };
            iframe.setAttribute('src', targetUrl);
        } else {
            iframe.style.opacity = '1';
            if (loader) loader.classList.add('is-hidden');
            injectSeamlessChildMode(iframe, appKey);
            syncSingleIframeAppearance(iframe);
        }
    }
}

/**
 * Ajusta cada aplicación hija para eliminar barras o botones sueltos innecesarios:
 * - En UparGrade: quita la fila superior donde quedaba solo el botón "Imprimir Hoja".
 * - En UparWheel: mueve el botón desplegable "Configuración" junto a "+ Añadir Segunda Ruleta"
 *   (después de él) y oculta la fila superior vacía.
 */
function injectSeamlessChildMode(iframe, appKey) {
    try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc || !doc.head) return;

        // En UparWheel: mover el contenedor .settings-dropdown-wrapper dentro de .controls-actions, justo después de #toggleWheel2Btn
        if (appKey === 'uparwheel') {
            const settingsDropdown = doc.querySelector('.settings-dropdown-wrapper');
            const controlsActions = doc.querySelector('.controls-actions');
            const wheel2Btn = doc.getElementById('toggleWheel2Btn');
            if (settingsDropdown && controlsActions && !controlsActions.contains(settingsDropdown)) {
                if (wheel2Btn && wheel2Btn.nextSibling) {
                    controlsActions.insertBefore(settingsDropdown, wheel2Btn.nextSibling);
                } else {
                    controlsActions.appendChild(settingsDropdown);
                }
            }
        }

        if (!doc.getElementById('uparSuiteSeamlessStyle')) {
            const style = doc.createElement('style');
            style.id = 'uparSuiteSeamlessStyle';
            style.textContent = `
                /* 1. Ocultar logos/títulos repetidos en las 4 apps hijas */
                .brand-group,
                header .brand-group,
                #appMainHeader .flex.items-center.gap-3:first-child,
                .app-header .header-top > div:first-child {
                    display: none !important;
                }
                /* 2. Ocultar botones duplicados de Idioma y Tema en las apps hijas */
                #btnLangToggle,
                #btnThemeToggle,
                #langToggleBtn,
                #themeToggleBtn {
                    display: none !important;
                }
                /* 3. En UparGrade: ocultar la fila superior que solo tenía "Imprimir Hoja" y dejar únicamente la barra de 4 pasos */
                ${appKey === 'upargrade' ? `
                .app-header > .header-container {
                    display: none !important;
                }
                .subnav-bar {
                    border-top: none !important;
                    padding-top: 0.45rem !important;
                    padding-bottom: 0.45rem !important;
                }
                ` : ''}
                /* 4. En UparWheel: ocultar la fila superior .header-top (ya que Configuración bajó junto a Añadir Segunda Ruleta) */
                ${appKey === 'uparwheel' ? `
                .app-header .header-top {
                    display: none !important;
                }
                .app-header {
                    padding: 0.5rem 1.25rem !important;
                    margin-bottom: 0.75rem !important;
                }
                ` : ''}
               /* 5. Compactar cabecera en UparPuzzle y UparTrivia */
                .app-header .header-container,
                #appMainHeader > div {
                    padding-top: 0.35rem !important;
                    padding-bottom: 0.35rem !important;
                    justify-content: center !important;
                    gap: 0.5rem !important;
                }
                /* 6. Ocultar el pie de página interno de cada app hija */
                footer, .app-footer, #appMainFooter {
                    display: none !important;
                }
            `;
            doc.head.appendChild(style);
        }
    } catch (e) {}
}

/**
 * Sincroniza Tema e Idioma dentro del iframe hijo en tiempo real (sin recargar)
 */
function syncSingleIframeAppearance(iframe) {
    if (!iframe) return;

    try {
        const win = iframe.contentWindow;
        const doc = iframe.contentDocument || win?.document;
        if (!win || !doc || !doc.documentElement) return;

        // 1. SINCRONIZAR TEMA (Claro / Oscuro)
        // Leemos el estado actual del hijo ANTES de modificar sus clases manualmente
        const isChildCurrentlyDark =
            doc.documentElement.classList.contains('dark') ||
            (doc.body && doc.body.classList.contains('dark-mode'));
        const wantDark = suiteState.theme === 'dark';

        if (wantDark !== isChildCurrentlyDark) {
            const childThemeBtn = doc.getElementById('btnThemeToggle') || doc.getElementById('themeToggleBtn');
            if (childThemeBtn) {
                // Al hacer click nativo, la app hija actualiza su variable interna let currentTheme / appState.theme y redibuja todo (incluyendo Canvas de la ruleta)
                childThemeBtn.click();
            } else {
                doc.documentElement.classList.toggle('dark', wantDark);
                doc.documentElement.classList.toggle('light', !wantDark);
            }
        }

        // 2. SINCRONIZAR IDIOMA (ES / EN)
        const childLangLabel = doc.getElementById('langLabel');
        const currentChildLang = childLangLabel
            ? childLangLabel.textContent.trim().toLowerCase()
            : (doc.documentElement.lang || '').toLowerCase();

        if (currentChildLang && currentChildLang !== suiteState.lang) {
            const childLangBtn = doc.getElementById('btnLangToggle') || doc.getElementById('langToggleBtn');
            if (childLangBtn) {
                childLangBtn.click();
            }
        }
    } catch (e) {}
}

function syncAllLoadedIframes() {
    ['uparpuzzle', 'uparwheel', 'upartrivia', 'upargrade'].forEach(key => {
        const iframe = document.getElementById(`frame_${key}`);
        if (iframe && iframe.getAttribute('src')) {
            syncSingleIframeAppearance(iframe);
        }
    });
}

/* --------------------------------------------------------------------------
   3. TEMA CLARO/OSCURO E IDIOMA GLOBAL SINCRONIZADO
   -------------------------------------------------------------------------- */
function applySuiteTheme() {
    const html = document.documentElement;
    const icon = document.getElementById('suiteThemeIcon');

    html.classList.toggle('dark', suiteState.theme === 'dark');
    html.classList.toggle('light', suiteState.theme !== 'dark');

    if (icon) {
        icon.className = suiteState.theme === 'dark'
            ? 'fa-solid fa-sun text-amber'
            : 'fa-solid fa-moon text-indigo';
    }

    persistThemeAndLangToStorage();
    syncAllLoadedIframes();
}

function toggleSuiteTheme() {
    suiteState.theme = suiteState.theme === 'dark' ? 'light' : 'dark';
    applySuiteTheme();
}

function applySuiteLanguage() {
    document.documentElement.lang = suiteState.lang;
    document.getElementById('suiteLangLabel').textContent = suiteState.lang.toUpperCase();

    persistThemeAndLangToStorage();
    updateTopBarBrandIdentity();

    const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setTxt('uiNavHome', st('navHome'));
    setTxt('uiSuiteSettingsLabel', st('settingsLabel'));
    setTxt('uiBtnMasterBackup', st('btnMasterBackup'));
    document.getElementById('uiHeroKicker').innerHTML = st('heroKicker');
    setTxt('uiHeroTitle', st('heroTitle'));
    setTxt('uiHeroDesc', st('heroDesc'));
    setTxt('uiStatTotalSaved', st('statTotalSaved'));
    setTxt('uiBtnHeroExport', st('btnHeroExport'));
    setTxt('uiBtnHeroImport', st('btnHeroImport'));
    // setTxt('uiBtnHeroQr', st('btnHeroQr'));

    setTxt('uiTagPuzzle', st('tagPuzzle'));
    setTxt('uiDescPuzzle', st('descPuzzle'));
    setTxt('uiBadgePuzzlePrint', st('badgePuzzlePrint'));
    setTxt('uiLaunchPuzzle', st('launchPuzzle'));

    setTxt('uiTagWheel', st('tagWheel'));
    setTxt('uiDescWheel', st('descWheel'));
    setTxt('uiBadgeWheelVoice', st('badgeWheelVoice'));
    setTxt('uiLaunchWheel', st('launchWheel'));

    setTxt('uiTagTrivia', st('tagTrivia'));
    setTxt('uiDescTrivia', st('descTrivia'));
    setTxt('uiLaunchTrivia', st('launchTrivia'));

    setTxt('uiTagGrade', st('tagGrade'));
    setTxt('uiDescGrade', st('descGrade'));
    setTxt('uiLaunchGrade', st('launchGrade'));

    setTxt('uiModalBackupTitle', st('modalBackupTitle'));
    setTxt('uiModalBackupDesc', st('modalBackupDesc'));
    setTxt('uiModalBtnExport', st('modalBtnExport'));
    setTxt('uiModalBtnImport', st('modalBtnImport'));
    setTxt('uiModalBtnClose', st('modalBtnClose'));
    document.getElementById('uiSuiteFooterText').innerHTML = st('footerText');
    setTxt('uiMobileInstallText', st('mobileInstallText'));
    setTxt('uiMobileLangText', st('mobileLangText'));
    setTxt('uiMobileThemeText', st('mobileThemeText'));
    setTxt('uiMobileBackupText', st('mobileBackupText'));
    setTxt('uiMobileFsText', st('mobileFsText'));
    setTxt('uiInstallMaster', st('installMaster'));
    updateMobileNavModeUI();

    refreshDashboardMetrics();
    syncAllLoadedIframes();
}

function toggleSuiteLang() {
    suiteState.lang = suiteState.lang === 'es' ? 'en' : 'es';
    applySuiteLanguage();
}

/* --------------------------------------------------------------------------
   4. MÉTRICAS EN VIVO DEL DASHBOARD (LECTURA DE LOCALSTORAGE DE LAS 4 APPS)
   -------------------------------------------------------------------------- */
function safeParseArray(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function refreshDashboardMetrics() {
    const puzzleSaved = safeParseArray('uparpuzzle_saved_activities_v1').length;
    document.getElementById('metricPuzzleSaved').textContent = `${puzzleSaved} ${st('metricPuzzleUnit')}`;

    const w1 = (localStorage.getItem('ruleta_nombres_1') || 'Maria\nSofia\nLuis\nDaniel\nDavid')
        .split('\n').map(s => s.trim()).filter(Boolean).length;
    const w2 = (localStorage.getItem('ruleta_nombres_2') || 'Tema 1\nTema 2\nTema 3\nTema 4')
        .split('\n').map(s => s.trim()).filter(Boolean).length;
    const wheelTotal = w1 + w2;
    document.getElementById('metricWheelCount').textContent = `${wheelTotal} ${st('metricWheelUnit')}`;

    const triviaBanks = safeParseArray('upartrivia_banks_v1').length || 2;
    const triviaScores = safeParseArray('upartrivia_ranking_v1').length;
    document.getElementById('metricTriviaBanks').textContent = `${triviaBanks} ${st('metricTriviaBanksUnit')}`;
    document.getElementById('metricTriviaScores').textContent = `${triviaScores} ${st('metricTriviaScoresUnit')}`;

    const gradeExams = safeParseArray('upargrade_exams_v1').length || 1;
    const gradeResults = safeParseArray('upargrade_results_v1').length;
    document.getElementById('metricGradeExams').textContent = `${gradeExams} ${st('metricGradeExamsUnit')}`;
    document.getElementById('metricGradeResults').textContent = `${gradeResults} ${st('metricGradeResultsUnit')}`;

    const grandTotal = puzzleSaved + wheelTotal + triviaBanks + triviaScores + gradeExams + gradeResults;
    document.getElementById('totalSuiteItemsCount').textContent = grandTotal;
}

/* --------------------------------------------------------------------------
   5. RESPALDO MAESTRO UNIFICADO (.JSON) Y PANTALLA COMPLETA
   -------------------------------------------------------------------------- */
function openBackupModal() {
    document.getElementById('backupModalOverlay').classList.remove('hidden');
}

function closeBackupModal() {
    document.getElementById('backupModalOverlay').classList.add('hidden');
}

function exportMasterBackupJSON() {
    const allStorage = {};
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('upar') || k.startsWith('ruleta_'))) {
            allStorage[k] = localStorage.getItem(k);
        }
    }

    const payload = {
        suite: 'UparApp Studio',
        version: '1.0',
        exportedAt: new Date().toISOString(),
        storage: allStorage
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `uparapp-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    closeBackupModal();
    showSuiteToast(st('toastExportOk'));
}

function handleMasterImportJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data && data.storage && typeof data.storage === 'object') {
                Object.entries(data.storage).forEach(([k, val]) => {
                    localStorage.setItem(k, val);
                });
                ['uparpuzzle', 'uparwheel', 'upartrivia', 'upargrade'].forEach(key => {
                    const iframe = document.getElementById(`frame_${key}`);
                    if (iframe && iframe.getAttribute('src')) {
                        iframe.setAttribute('src', `${iframe.dataset.src}?suite=1&theme=${suiteState.theme}&lang=${suiteState.lang}&t=${Date.now()}`);
                    }
                });
                refreshDashboardMetrics();
                closeBackupModal();
                showSuiteToast(st('toastImportOk'));
            }
        } catch (err) {
            showSuiteToast('Archivo JSON inválido', 'fa-circle-exclamation');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}

function toggleSuiteFullscreen() {
    const icon = document.getElementById('suiteFsIcon');
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
        if (icon) icon.className = 'fa-solid fa-compress text-indigo';
    } else {
        document.exitFullscreen?.();
        if (icon) icon.className = 'fa-solid fa-expand text-indigo';
    }
}

function showSuiteToast(msg, icon = 'fa-circle-check') {
    const container = document.getElementById('suiteToastContainer');
    const div = document.createElement('div');
    div.className = 'suite-toast';
    div.innerHTML = `<i class="fa-solid ${icon} text-indigo"></i><span>${msg}</span>`;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3300);
}

function closeMobileActionsMenu() {
    const menu = document.getElementById('suiteActionsDropdown');
    const btn = document.getElementById('btnMobileMoreMenu');
    if (menu) menu.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleMobileActionsMenu(event) {
    if (event) event.stopPropagation();
    const menu = document.getElementById('suiteActionsDropdown');
    const btn = document.getElementById('btnMobileMoreMenu');
    if (!menu) return;
    const isOpen = menu.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

document.addEventListener('pointerdown', (e) => {
    const wrapper = document.getElementById('suiteActionsWrapper');
    if (wrapper && !wrapper.contains(e.target)) {
        closeMobileActionsMenu();
    }
});

window.addEventListener('blur', closeMobileActionsMenu);

window.addEventListener('DOMContentLoaded', () => {
    applySuiteTheme();
    applySuiteLanguage();
    refreshDashboardMetrics();

    const savedApp = localStorage.getItem(SUITE_KEYS.ACTIVE_APP);
    if (savedApp && savedApp !== 'dashboard') {
        openSuiteApp(savedApp);
    }
});


/* --------------------------------------------------------------------------
   6. REGISTRO DE PWA Y BOTÓN DE INSTALACIÓN NATIVA EN MÓVIL / PC
   -------------------------------------------------------------------------- */
let deferredInstallPrompt = null;

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btnInstall = document.getElementById('btnInstallPWA');
    if (btnInstall) btnInstall.classList.remove('hidden');
});

async function installSuitePWA() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
        document.getElementById('btnInstallPWA')?.classList.add('hidden');
    }
    deferredInstallPrompt = null;
}

window.addEventListener('appinstalled', () => {
    document.getElementById('btnInstallPWA')?.classList.add('hidden');
    deferredInstallPrompt = null;
});

function enableDropZone(dropZoneEl, fileInputEl, onFileDropped) {
    if (!dropZoneEl || !fileInputEl || typeof onFileDropped !== 'function') return;
    if (dropZoneEl.dataset.dropBound === '1') return;
    dropZoneEl.dataset.dropBound = '1';

    const preventDefaults = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    ['dragenter', 'dragover'].forEach(evtName => {
        dropZoneEl.addEventListener(evtName, (e) => {
            preventDefaults(e);
            dropZoneEl.classList.add('is-drag-over');
        });
    });

    ['dragleave', 'drop'].forEach(evtName => {
        dropZoneEl.addEventListener(evtName, (e) => {
            preventDefaults(e);
            if (evtName === 'dragleave' && dropZoneEl.contains(e.relatedTarget)) return;
            dropZoneEl.classList.remove('is-drag-over');
        });
    });

    dropZoneEl.addEventListener('drop', (e) => {
        const files = e.dataTransfer?.files;
        if (!files || !files.length) return;
        onFileDropped(files[0]);
    });
}


function createFileListFromSingleFile(file) {
    const dt = new DataTransfer();
    dt.items.add(file);
    return dt.files;
}

function initSuiteWelcomeDropZone() {
    const welcomeCard = document.querySelector('.hero-banner');
    const importInput = document.getElementById('masterImportInput');
    if (!welcomeCard || !importInput) return;

    enableDropZone(welcomeCard, importInput, (file) => {
        if (typeof handleMasterImportJSON === 'function') {
            handleMasterImportJSON({ target: { files: [file], value: '' } });
        } else {
            importInput.files = createFileListFromSingleFile(file);
            importInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
    });
}

/* --------------------------------------------------------------------------
7. NAVEGACIÓN MÓVIL HÍBRIDA (BOTÓN FLOTANTE RADIAL + BARRA INFERIOR FIJA)
   -------------------------------------------------------------------------- */
const RADIAL_APP_ICONS = {
    dashboard: 'fa-solid fa-table-columns',
    upartrivia: 'fa-solid fa-brain',
    uparpuzzle: 'fa-solid fa-puzzle-piece',
    upargrade: 'fa-solid fa-qrcode',
    uparwheel: 'fa-solid fa-dharmachakra'
};

function getRadialAppLabel(appKey) {
    if (appKey === 'dashboard') return st('navHome');
    const labels = {
        upartrivia: 'UparTrivia',
        uparpuzzle: 'UparPuzzle',
        upargrade: 'UparGrade',
        uparwheel: 'UparWheel'
    };
    return labels[appKey] || appKey;
}

function updateMobileNavModeUI() {
    const isBottom = suiteState.mobileNavMode === 'bottom';
    const textEl = document.getElementById('uiMobileNavModeText');
    const iconEl = document.getElementById('mobileNavModeIcon');

    if (textEl) {
        textEl.textContent = isBottom ? st('mobileNavToRadial') : st('mobileNavToBottom');
    }
    if (iconEl) {
        iconEl.className = isBottom
            ? 'fa-solid fa-circle-dot text-indigo'
            : 'fa-solid fa-bars text-indigo';
    }

    const dashItem = document.querySelector('.suite-radial-item[data-app="dashboard"]');
    if (dashItem) dashItem.title = st('navHome');
}

function applyMobileNavMode() {
    const isBottom = suiteState.mobileNavMode === 'bottom';
    document.body.classList.toggle('mobile-nav-bottom', isBottom);
    localStorage.setItem(SUITE_KEYS.MOBILE_NAV_MODE, suiteState.mobileNavMode);
    if (isBottom) closeSuiteRadialMenu();
    updateMobileNavModeUI();
}

function toggleMobileNavMode() {
    suiteState.mobileNavMode = suiteState.mobileNavMode === 'bottom' ? 'radial' : 'bottom';
    applyMobileNavMode();
    showSuiteToast(
        suiteState.mobileNavMode === 'bottom' ? st('toastNavBottom') : st('toastNavRadial'),
        suiteState.mobileNavMode === 'bottom' ? 'fa-bars' : 'fa-circle-dot'
    );
}

function syncRadialDockState(appKey) {
    const dock = document.getElementById('suiteRadialDock');
    const triggerIcon = document.getElementById('suiteRadialTriggerIcon');
    if (!dock) return;

    dock.dataset.activeApp = appKey;
    if (triggerIcon) {
        triggerIcon.className = RADIAL_APP_ICONS[appKey] || RADIAL_APP_ICONS.dashboard;
    }

    dock.querySelectorAll('.suite-radial-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.app === appKey);
    });
}

function openSuiteRadialMenu() {
    const dock = document.getElementById('suiteRadialDock');
    const trigger = document.getElementById('suiteRadialTrigger');
    if (!dock) return;
    dock.classList.add('open');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
}

function closeSuiteRadialMenu() {
    const dock = document.getElementById('suiteRadialDock');
    const trigger = document.getElementById('suiteRadialTrigger');
    const tooltip = document.getElementById('suiteRadialTooltip');
    if (!dock) return;

    dock.classList.remove('open');
    document.body.classList.remove('is-radial-dragging');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (tooltip) tooltip.classList.remove('visible');
    dock.querySelectorAll('.suite-radial-item.is-hovered').forEach(el => el.classList.remove('is-hovered'));
}

function initSuiteRadialNav() {
    const dock = document.getElementById('suiteRadialDock');
    const trigger = document.getElementById('suiteRadialTrigger');
    const backdrop = document.getElementById('suiteRadialBackdrop');
    const tooltip = document.getElementById('suiteRadialTooltip');
    if (!dock || !trigger) return;

    const items = Array.from(dock.querySelectorAll('.suite-radial-item'));
    let isPointerDown = false;
    let wasOpenOnDown = false;
    let hasDragged = false;
    let openedByHold = false;
    let holdTimer = null;
    let activePointerId = null;
    let hoveredApp = null;
    let startX = 0;
    let startY = 0;

    function setHoveredItem(appKey) {
        hoveredApp = appKey;
        items.forEach(item => {
            item.classList.toggle('is-hovered', Boolean(appKey) && item.dataset.app === appKey);
        });
        if (tooltip) {
            if (appKey) {
                tooltip.textContent = getRadialAppLabel(appKey);
                tooltip.classList.add('visible');
            } else {
                tooltip.classList.remove('visible');
            }
        }
    }

    function pickAppByPointer(clientX, clientY) {
        const rect = trigger.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < 28) {
            setHoveredItem(null);
            return;
        }

        let deg = Math.atan2(-dy, dx) * (180 / Math.PI);
        if (deg < -90) deg += 360;

        if (deg < 60 || deg > 210) {
            setHoveredItem(null);
            return;
        }

        let closestItem = null;
        let minDiff = Infinity;
        items.forEach(item => {
            const targetAngle = parseFloat(item.dataset.angle);
            const diff = Math.abs(targetAngle - deg);
            if (diff < minDiff) {
                minDiff = diff;
                closestItem = item;
            }
        });

        setHoveredItem(closestItem ? closestItem.dataset.app : null);
    }

    trigger.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        isPointerDown = true;
        wasOpenOnDown = dock.classList.contains('open');
        hasDragged = false;
        openedByHold = false;
        hoveredApp = null;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;

        try { trigger.setPointerCapture(e.pointerId); } catch (_) {}

        clearTimeout(holdTimer);
        // Solo abre por mantener presionado si el abanico estaba cerrado
        if (!wasOpenOnDown) {
            holdTimer = setTimeout(() => {
                if (!isPointerDown) return;
                openedByHold = true;
                document.body.classList.add('is-radial-dragging');
                openSuiteRadialMenu();
            }, 180);
        }
    });

    trigger.addEventListener('pointermove', (e) => {
        if (!isPointerDown || e.pointerId !== activePointerId) return;
        const moveDist = Math.hypot(e.clientX - startX, e.clientY - startY);

        if (moveDist > 14 && !hasDragged) {
            hasDragged = true;
            clearTimeout(holdTimer);
            document.body.classList.add('is-radial-dragging');
            openSuiteRadialMenu();
        }

        if (hasDragged || openedByHold) {
            pickAppByPointer(e.clientX, e.clientY);
        }
    });

    function finishPointerGesture(e) {
        if (!isPointerDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        isPointerDown = false;
        clearTimeout(holdTimer);
        document.body.classList.remove('is-radial-dragging');

        try { trigger.releasePointerCapture(activePointerId); } catch (_) {}
        activePointerId = null;

        if (hasDragged) {
            const chosen = hoveredApp;
            setHoveredItem(null);
            closeSuiteRadialMenu();
            if (chosen) openSuiteApp(chosen);
            return;
        }

        // Si ya estaba abierto y se dio clic/tap sin arrastrar, siempre cierra
        if (wasOpenOnDown) {
            closeSuiteRadialMenu();
            return;
        }

        // Si estaba cerrado y fue clic/tap rápido (o mantener sin arrastrar), queda abierto
        if (!openedByHold) {
            openSuiteRadialMenu();
        }
    }

    trigger.addEventListener('pointerup', finishPointerGesture);
    trigger.addEventListener('pointercancel', finishPointerGesture);

    // Selección por tap cuando el abanico está abierto
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetApp = item.dataset.app;
            closeSuiteRadialMenu();
            if (targetApp) openSuiteApp(targetApp);
        });
    });

    if (backdrop) {
        backdrop.addEventListener('click', closeSuiteRadialMenu);
    }

    window.addEventListener('blur', closeSuiteRadialMenu);
}

window.addEventListener('DOMContentLoaded', () => {
    applyMobileNavMode();
    syncRadialDockState(suiteState.activeApp);
    initSuiteRadialNav();
    initSuiteWelcomeDropZone();
});
