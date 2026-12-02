/**
 * ==============================================================================
 * UPARGRADE STUDIO - GENERADOR DE HOJAS ICFES Y ESCÁNER OMR AUTOMATIZADO
 * ==============================================================================
 */

const STORAGE_KEYS = {
    EXAMS: 'upargrade_exams_v1',
    ACTIVE_EXAM_ID: 'upargrade_active_exam_v1',
    RESULTS: 'upargrade_results_v1',
    THEME: 'upargrade_theme',
    LANG: 'upargrade_lang'
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function clampOptionsCount(val, fallback = 4) {
    const n = parseInt(val, 10);
    if (isNaN(n)) return fallback;
    return Math.max(3, Math.min(8, n));
}

function getQuestionOptionsCount(ex, qNum) {
    if (!ex) return 4;
    const base = clampOptionsCount(ex.optionsCount, 4);
    const custom = ex.questionOptions && ex.questionOptions[qNum];
    return custom ? clampOptionsCount(custom, base) : base;
}

function getQuestionLetters(ex, qNum) {
    return LETTERS.slice(0, getQuestionOptionsCount(ex, qNum));
}

function getMaxOptionsInExam(ex) {
    if (!ex) return 4;
    let maxOpt = clampOptionsCount(ex.optionsCount, 4);
    if (ex.questionOptions && typeof ex.questionOptions === 'object') {
        for (let q = 1; q <= (ex.questionCount || 20); q++) {
            const qOpt = getQuestionOptionsCount(ex, q);
            if (qOpt > maxOpt) maxOpt = qOpt;
        }
    }
    return maxOpt;
}

function hasCustomQuestionOptions(ex) {
    if (!ex || !ex.questionOptions || typeof ex.questionOptions !== 'object') return false;
    const base = clampOptionsCount(ex.optionsCount, 4);
    for (let q = 1; q <= (ex.questionCount || 20); q++) {
        if (ex.questionOptions[q] && clampOptionsCount(ex.questionOptions[q], base) !== base) {
            return true;
        }
    }
    return false;
}

function encodeQuestionOptionsCompact(ex) {
    if (!hasCustomQuestionOptions(ex)) return '';
    const base = clampOptionsCount(ex.optionsCount, 4);
    const parts = [];
    let q = 1;
    while (q <= ex.questionCount) {
        const opt = getQuestionOptionsCount(ex, q);
        if (opt !== base) {
            let end = q;
            while (end + 1 <= ex.questionCount && getQuestionOptionsCount(ex, end + 1) === opt) {
                end++;
            }
            parts.push(q === end ? `${q}:${opt}` : `${q}-${end}:${opt}`);
            q = end + 1;
        } else {
            q++;
        }
    }
    return parts.join(',');
}

function decodeQuestionOptionsCompact(str) {
    if (!str || typeof str !== 'string') return undefined;
    const map = {};
    str.split(',').forEach(token => {
        const [rangePart, optPart] = token.split(':');
        const opt = clampOptionsCount(optPart, 0);
        if (!rangePart || opt < 3 || opt > 8) return;
        if (rangePart.includes('-')) {
            const [s, e] = rangePart.split('-').map(n => parseInt(n, 10));
            if (!isNaN(s) && !isNaN(e) && s <= e) {
                for (let q = s; q <= e; q++) map[q] = opt;
            }
        } else {
            const q = parseInt(rangePart, 10);
            if (!isNaN(q)) map[q] = opt;
        }
    });
    return Object.keys(map).length > 0 ? map : undefined;
}

/* --------------------------------------------------------------------------
   0. INTERNACIONALIZACIÓN COMPLETA (ES / EN)
   -------------------------------------------------------------------------- */
const I18N = {
    es: {
        mainSubtitle: 'Generador de hojas de respuesta y calificación óptica',
        navExams: '1. Examen y Clave',
        navSheet: '2. Hoja ICFES',
        navScanner: '3. Escáner OMR',
        navResults: '4. Calificaciones',
        btnPrintTop: 'Generar PDF',
        examConfigTitle: 'Configuración del Examen',
        btnNewExam: 'Nuevo',
        btnDuplicateExam: 'Duplicar',
        toastExamDuplicated: 'Examen duplicado. Cambia el curso o nombre y pulsa Guardar',
        labelExamTitle: 'Nombre del Examen / Evaluación',
        btnSaveExam: 'Guardar',
        labelCourse: 'Grado / Asignatura',
        labelQCount: 'N° de Preguntas',
        questionsUnit: 'preguntas',
        questionsShort: 'preg',
        optionsShort: 'opc',
        scaleWord: 'Escala',
        labelMaxGrade: 'Nota Máxima',
        labelMinGrade: 'Nota Mínima',
        labelOptionsCount: 'Opciones',
        metricValPerQ: 'Valor por cada acierto',
        metricPassing: 'Nota aprobatoria',
        metricKeyStatus: 'Clave configurada',
        savedExamsTitle: 'Mis Exámenes Guardados',
        emptySavedExams: 'No hay exámenes guardados aún.',
        btnExportJson: 'Exportar JSON',
        btnImportJson: 'Importar JSON',
        btnQrSync: 'Sincronizar QR',
        // btnQrShare: 'Pasar con QR',
        // btnQrScan: 'Leer QR',
        answerKeyTitle: 'Clave de Respuestas Correctas',
        answerKeySub: 'Marca la burbuja correcta para cada pregunta o pega una secuencia rápida.',
        placeholderQuickKey: 'Pegado rápido: ej. ABCDABCDAA...',
        btnRandomKey: 'Aleatorio',
        btnApplyPattern: 'Aplicar',
        btnBlockOptions: 'Por bloque',
        labelBlockFrom: 'Desde',
        labelBlockTo: 'Hasta',
        labelBlockOpts: 'Opciones',
        btnApplyBlock: 'Aplicar',
        customBlocksLabel: 'Bloques personalizados:',
        toastBlockApplied: (s, e, lastLetter) => `Preguntas ${s}–${e} configuradas con opciones A–${lastLetter}`,
        toastBlockReset: 'Todas las preguntas restablecidas a la opción base',
        sheetPreviewTitle: 'Vista Previa de Hoja OMR Tipo ICFES',
        sheetPreviewSub: 'Elige entre el formato completo o el formato simplificado (hasta 6 hojas por página).',
        labelShowKeySheet: 'Hoja Guía Docente',
        optStyleFull: 'Completo ICFES',
        optStyleMinimal: 'Simplificada',
        optLayout1: '1 por Hoja',
        optLayout2: '2 por Hoja',
        optLayout4: '4 por Hoja',
        optLayout6: '6 por Hoja',
        optOrientAuto: 'Orientación: Automática',
        optOrientPortrait: 'Vertical',
        optOrientLandscape: 'Horizontal',
        optPaperLetter: 'Tamaño: Carta',
        optPaperLegal: 'Tamaño: Oficio',
        btnDownloadSheetPng: 'Descargar PNG',
        btnPrintSheetNow: 'Generar PDF',
        scannerTitle: 'Escáner Óptico de Hoja ICFES',
        scannerSub: 'Alinea los 4 cuadros negros de las esquinas de la hoja o sube una foto/captura.',
        btnCameraOn: 'Escanear',
        btnCameraOff: 'Detener',
        btnCapturePhoto: 'Capturar',
        scannerOrientPortrait: 'Marco: Vertical',
        scannerOrientLandscape: 'Marco: Horizontal',
        autoCaptureLabel: 'Auto-captura',
        modalLiveScannerTitle: 'Escáner en Vivo',
        btnModalStopScan: 'Detener',
        btnUploadPhoto: 'Subir Foto de Hoja',
        btnSimulateScan: 'Simular Hoja Llena',
        labelSensitivity: 'Sensibilidad de detección de lápiz/tinta:',
        labelBubbleWidth: 'Anchura de burbujas (hojas compactas):',
        scanResultTitle: 'Resultado de la Evaluación',
        scanStatusReady: 'Listo para escanear',
        statCorrect: 'Correctas',
        statWrong: 'Incorrectas',
        statBlank: 'En Blanco / Doble',
        statPct: 'Porcentaje',
        labelStudentName: 'Nombre del Estudiante',
        placeholderStudentName: 'Ej. Caroll Lopez',
        labelStudentCode: 'Código / Documento (Opcional)',
        placeholderStudentCode: 'Ej. 106543...',
        btnSaveGrade: 'Registrar Calificación en Planilla',
        auditTitle: 'Revisión y Corrección Rápida por Pregunta',
        auditHint: '(Haz clic en una letra si deseas ajustar manualmente lo detectado)',
        auditKeyLabel: 'Clave',
        gradebookTitle: 'Planilla de Calificaciones',
        gradebookSub: 'Registro histórico de hojas escaneadas con cálculo automático de promedio y exportación a Excel.',
        filterAllExams: 'Todos los Exámenes',
        placeholderSearchStudent: 'Buscar estudiante...',
        optSepSemicolon: 'Separador: Punto y coma ( ; )',
        optSepComma: 'Separador: Coma ( , )',
        optSepTab: 'Separador: Tabulación (Tab)',
        optSepPipe: 'Separador: Barra ( | )',
        btnExportCsv: 'Exportar Excel (.csv)',
        btnClearGrades: 'Vaciar',
        kpiTotal: 'Evaluados',
        kpiAvg: 'Promedio del Grupo',
        kpiPassRate: 'Aprobados',
        kpiBest: 'Mejor Nota',
        thResStudent: 'Estudiante',
        thResCode: 'Código',
        thResExam: 'Examen',
        thResHits: 'Aciertos',
        thResPct: 'Porcentaje',
        thResGrade: 'Nota Final',
        thResDate: 'Fecha',
        emptyGradebook: 'Aún no hay hojas calificadas en esta vista.',
        sheetHeaderTitle: 'HOJA DE RESPUESTAS',
        sheetStudentLabel: 'NOMBRE COMPLETO DEL ESTUDIANTE:',
        sheetStudentShort: 'NOMBRE:',
        sheetDateLabel: 'FECHA:',
        sheetGradeLabel: 'NOTA:',
        sheetInstText: 'Rellene completamente el círculo con lápiz oscuro o bolígrafo negro. No haga tachones ni marcas fuera de los círculos.',
        toastExamSaved: 'Examen y clave guardados correctamente',
        toastExamDeleted: 'Examen eliminado de la lista',
        toastRandomKey: 'Clave generada aleatoriamente',
        toastPatternApplied: 'Secuencia de respuestas aplicada',
        toastScanComplete: 'Hoja escaneada y calificada automáticamente',
        toastGradeSaved: 'Calificación registrada en la planilla',
        toastStudentRequired: 'Escribe el nombre del estudiante antes de guardar la nota',
        modalImportTitle: '¿Cómo deseas importar el archivo JSON?',
        modalImportDesc: 'Elige si deseas sumar los exámenes y calificaciones del archivo a los que ya tienes creados, o reemplazar todo:',
        btnImportMerge: 'Sumar a los actuales',
        btnImportOverwrite: 'Sobrescribir todo',
        btnImportCancel: 'Cancelar',
        toastImportMerged: 'Datos sumados a tu lista actual correctamente',
        toastImportOverwritten: 'Datos reemplazados por el archivo importado',
        modalClearAllTitle: '¿Vaciar TODA la planilla de calificaciones?',
        modalClearAllDesc: (count) => `Tienes seleccionado <strong>Todos los Exámenes</strong>. Esta acción eliminará permanentemente los <strong>${count} registros</strong> guardados. ¿Deseas continuar?`,
        modalClearExamTitle: '¿Vaciar calificaciones de este examen?',
        modalClearExamDesc: (exam, count) => `Se eliminarán únicamente las <strong>${count} calificaciones</strong> registradas para el examen <strong>"${exam}"</strong> (las notas de los demás exámenes se conservarán).`,
        btnConfirmClearGrades: 'Sí, vaciar registros',
        toastClearedAllGrades: 'Se vació toda la planilla de calificaciones',
        toastClearedExamGrades: (exam) => `Se vaciaron las calificaciones de "${exam}"`,
        livePointAtCorners: 'Apunta a los 4 cuadros negros...',
        liveSearchingCorners: 'Buscando las 4 esquinas de la hoja...',
        liveCornersDetectedPct: (pct) => `4 esquinas detectadas (${pct}%)...`,
        liveCornersDetectedManual: '4 esquinas detectadas — pulsa Capturar',
        liveSheetMinimalOk: 'Hoja Simplificada detectada (4 esquinas OK)',
        liveSheetFullOk: 'Hoja Completa ICFES detectada (4 esquinas OK)',
        cornerDragHint: '¿Esquinas desfasadas? Arrástralas en la foto:',
        btnEditCorners: 'Ajustar 4 Esquinas',
        btnCancelCorners: 'Cancelar',
        btnApplyCorners: 'Aplicar'
    },
    en: {
        mainSubtitle: 'OMR answer sheet generator and optical grading',
        navExams: '1. Exam & Key',
        navSheet: '2. OMR Sheet',
        navScanner: '3. OMR Scanner',
        navResults: '4. Gradebook',
        btnPrintTop: 'Generate PDF',
        examConfigTitle: 'Exam Configuration',
        btnNewExam: 'New',
        btnDuplicateExam: 'Duplicate',
        toastExamDuplicated: 'Exam duplicated. Update course or title and click Save',
        labelExamTitle: 'Exam / Assessment Title',
        btnSaveExam: 'Save',
        labelCourse: 'Grade / Subject',
        labelQCount: 'Question Count',
        questionsUnit: 'questions',
        questionsShort: 'q',
        optionsShort: 'opt',
        scaleWord: 'Scale',
        labelMaxGrade: 'Max Grade',
        labelMinGrade: 'Min Grade',
        labelOptionsCount: 'Choices',
        metricValPerQ: 'Value per correct answer',
        metricPassing: 'Passing grade',
        metricKeyStatus: 'Configured key',
        savedExamsTitle: 'My Saved Exams',
        emptySavedExams: 'No saved exams yet.',
        btnExportJson: 'Export JSON',
        btnImportJson: 'Import JSON',
        btnQrSync: 'QR Sync',
        // btnQrShare: 'Share via QR',
        // btnQrScan: 'Scan QR',
        answerKeyTitle: 'Correct Answer Key',
        answerKeySub: 'Click the correct bubble for each question or paste a quick answer sequence.',
        placeholderQuickKey: 'Quick paste: e.g. ABCDABCDAA...',
        btnRandomKey: 'Randomize',
        btnApplyPattern: 'Apply',
        btnBlockOptions: 'By block',
        labelBlockFrom: 'From',
        labelBlockTo: 'To',
        labelBlockOpts: 'Choices',
        btnApplyBlock: 'Apply',
        customBlocksLabel: 'Custom blocks:',
        toastBlockApplied: (s, e, lastLetter) => `Questions ${s}–${e} set to choices A–${lastLetter}`,
        toastBlockReset: 'All questions reset to base choices',
        sheetPreviewTitle: 'ICFES-Style OMR Answer Sheet Preview',
        sheetPreviewSub: 'Choose between full ICFES layout or simplified compact layout (up to 6 per page).',
        labelShowKeySheet: 'Teacher Key Sheet',
        optStyleFull: 'Full ICFES',
        optStyleMinimal: 'Simplified',
        optLayout1: '1 per Page',
        optLayout2: '2 per Page',
        optLayout4: '4 per Page',
        optLayout6: '6 per Page',
        optOrientAuto: 'Orientation: Auto',
        optOrientPortrait: 'Portrait',
        optOrientLandscape: 'Landscape',
        optPaperLetter: 'Size: Letter',
        optPaperLegal: 'Size: Legal',
        btnDownloadSheetPng: 'Download PNG',
        btnPrintSheetNow: 'Generate PDF',
        scannerTitle: 'Optical OMR Sheet Scanner',
        scannerSub: 'Align the 4 black corner squares of the sheet or upload a photo/scan.',
        btnCameraOn: 'To Scan',
        btnCameraOff: 'Stop Scan',
        btnCapturePhoto: 'Capture',
        scannerOrientPortrait: 'Frame: Portrait',
        scannerOrientLandscape: 'Frame: Landscape',
        autoCaptureLabel: 'Auto-capture',
        modalLiveScannerTitle: 'Live Scanner',
        btnModalStopScan: 'Stop',
        btnUploadPhoto: 'Upload Sheet Photo',
        btnSimulateScan: 'Simulate Filled Sheet',
        labelSensitivity: 'Pencil / Ink detection sensitivity:',
        labelBubbleWidth: 'Bubble width (compact sheets):',
        scanResultTitle: 'Assessment Result',
        scanStatusReady: 'Ready to scan',
        statCorrect: 'Correct',
        statWrong: 'Wrong',
        statBlank: 'Blank / Double',
        statPct: 'Percentage',
        labelStudentName: 'Student Name',
        placeholderStudentName: 'E.g. Caroll Lopez',
        labelStudentCode: 'Student ID (Optional)',
        placeholderStudentCode: 'E.g. 106543...',
        btnSaveGrade: 'Save Grade to Gradebook',
        auditTitle: 'Quick Question-by-Question Review & Override',
        auditHint: '(Click any bubble below to manually adjust the detected answer)',
        auditKeyLabel: 'Key',
        gradebookTitle: 'Student Gradebook',
        gradebookSub: 'Historical record of scanned sheets with automatic class average and CSV export.',
        filterAllExams: 'All Exams',
        placeholderSearchStudent: 'Search student...',
        optSepSemicolon: 'Delimiter: Semicolon ( ; )',
        optSepComma: 'Delimiter: Comma ( , )',
        optSepTab: 'Delimiter: Tab',
        optSepPipe: 'Delimiter: Pipe ( | )',
        btnExportCsv: 'Export Excel (.csv)',
        btnClearGrades: 'Clear',
        kpiTotal: 'Graded',
        kpiAvg: 'Class Average',
        kpiPassRate: 'Pass Rate',
        kpiBest: 'Highest Grade',
        thResStudent: 'Student',
        thResCode: 'ID',
        thResExam: 'Exam',
        thResHits: 'Hits',
        thResPct: 'Percentage',
        thResGrade: 'Final Grade',
        thResDate: 'Date',
        emptyGradebook: 'No graded sheets in this view yet.',
        sheetHeaderTitle: 'ANSWER SHEET',
        sheetStudentLabel: 'STUDENT FULL NAME:',
        sheetStudentShort: 'NAME:',
        sheetDateLabel: 'DATE:',
        sheetGradeLabel: 'GRADE:',
        sheetInstText: 'Completely fill the circle using a dark pencil or black pen. Avoid stray marks or erasures.',
        toastExamSaved: 'Exam and answer key saved successfully',
        toastExamDeleted: 'Exam removed from saved list',
        toastRandomKey: 'Random answer key generated',
        toastPatternApplied: 'Answer sequence applied',
        toastScanComplete: 'Sheet scanned and graded automatically',
        toastGradeSaved: 'Grade saved to gradebook',
        toastStudentRequired: 'Please enter the student name before saving',
        modalImportTitle: 'How would you like to import the JSON file?',
        modalImportDesc: 'Choose whether to merge the imported exams and grades with your existing ones, or overwrite everything:',
        btnImportMerge: 'Add / Merge with current',
        btnImportOverwrite: 'Overwrite all',
        btnImportCancel: 'Cancel',
        toastImportMerged: 'Imported data merged with your existing list',
        toastImportOverwritten: 'All data replaced by imported file',
        modalClearAllTitle: 'Clear the ENTIRE gradebook?',
        modalClearAllDesc: (count) => `You have <strong>All Exams</strong> selected. This action will permanently delete all <strong>${count} records</strong>. Do you want to continue?`,
        modalClearExamTitle: 'Clear grades for this exam?',
        modalClearExamDesc: (exam, count) => `Only the <strong>${count} grades</strong> recorded for <strong>"${exam}"</strong> will be deleted (grades from other exams will be kept).`,
        btnConfirmClearGrades: 'Yes, clear records',
        toastClearedAllGrades: 'Entire gradebook cleared',
        toastClearedExamGrades: (exam) => `Grades cleared for "${exam}"`,
        livePointAtCorners: 'Point at the 4 black squares...',
        liveSearchingCorners: 'Looking for the 4 sheet corners...',
        liveCornersDetectedPct: (pct) => `4 corners detected (${pct}%)...`,
        liveCornersDetectedManual: '4 corners detected — tap Capture',
        liveSheetMinimalOk: 'Simplified Sheet detected (4 corners OK)',
        liveSheetFullOk: 'Full ICFES Sheet detected (4 corners OK)',
        cornerDragHint: 'Corners off? Drag them on the photo:',
        btnEditCorners: 'Adjust 4 Corners',
        btnCancelCorners: 'Cancel',
        btnApplyCorners: 'Apply'
    }
};

/* --------------------------------------------------------------------------
   1. ESTADO GLOBAL DE LA APLICACIÓN
   -------------------------------------------------------------------------- */
let appState = {
    lang: localStorage.getItem(STORAGE_KEYS.LANG) || 'es',
    theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'light',
    exams: [],
    activeExam: null,
    results: [],
    scanner: {
        stream: null,
        threshold: 38,
        bubbleWidthScale: 100,
        lastImageSource: null,
        detectedAnswers: {}
    }
};

let liveScanRafId = null;
let lastLiveScanTime = 0;
let stableCornersFrames = 0;
let prevCornersCenter = null;
let isAutoCapturing = false;

function t(key) {
    return I18N[appState.lang]?.[key] ?? I18N.es[key] ?? key;
}

const ROSTER_STORAGE_KEY = 'upargrade_roster_v1';
let studentRoster = [];

function loadStudentRoster() {
    try {
        const raw = JSON.parse(localStorage.getItem(ROSTER_STORAGE_KEY) || '[]');
        studentRoster = Array.isArray(raw) ? raw : [];
    } catch (_) {
        studentRoster = [];
    }
    renderRosterSelectOptions();
}

function saveStudentRoster(list) {
    studentRoster = Array.from(new Set(list.map(s => String(s).trim()).filter(Boolean)));
    localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(studentRoster));
    renderRosterSelectOptions();
}

function renderRosterSelectOptions() {
    const sel = document.getElementById('rosterStudentSelect');
    if (!sel) return;
    const current = sel.value;
    if (studentRoster.length === 0) {
        sel.innerHTML = `<option value="">-- Seleccionar de la lista base (0 cargados) --</option>`;
        return;
    }
    sel.innerHTML =
        `<option value="">-- Seleccionar de la lista base (${studentRoster.length} estudiantes) --</option>` +
        studentRoster.map(name => `<option value="${name.replace(/"/g, '"')}">${name}</option>`).join('');
    if (current && studentRoster.includes(current)) {
        sel.value = current;
    }
}

function selectStudentFromRoster(selectedName) {
    if (!selectedName) return;
    const nameInput = document.getElementById('scannedStudentName');
    const course = appState.activeExam?.course || '';
    if (!nameInput) return;
    // nameInput.value = course && !selectedName.toLowerCase().includes(course.toLowerCase()) ? `${selectedName} - ${course}` : selectedName;
    nameInput.value = selectedName;
}

const ROSTER_AUTO_REMOVE_KEY = 'upargrade_roster_auto_remove_v1';

function loadAutoRemoveRosterPref() {
    const chk = document.getElementById('autoRemoveRosterOnSave');
    if (!chk) return;
    const saved = localStorage.getItem(ROSTER_AUTO_REMOVE_KEY);
    chk.checked = saved === null ? true : saved === 'true';
}

function toggleAutoRemoveRoster(isChecked) {
    localStorage.setItem(ROSTER_AUTO_REMOVE_KEY, isChecked ? 'true' : 'false');
}

function removeMatchedStudentFromRoster(fullStudentNameWithCourse) {
    const chk = document.getElementById('autoRemoveRosterOnSave');
    if (!chk || !chk.checked || studentRoster.length === 0) return;

    const cleanInput = String(fullStudentNameWithCourse || '')
        .split(' - ')[0]
        .trim()
        .toLowerCase();
    if (!cleanInput) return;

    const updated = studentRoster.filter(item => item.trim().toLowerCase() !== cleanInput);
    if (updated.length !== studentRoster.length) {
        saveStudentRoster(updated);
        const sel = document.getElementById('rosterStudentSelect');
        if (sel) sel.value = '';
    }
}

/* --------------------------------------------------------------------------
   2. INICIALIZACIÓN Y GESTIÓN DE EXÁMENES (ANSWER KEY & ESCALA DE NOTA)
   -------------------------------------------------------------------------- */
function createDefaultExam() {
    const savedMax = parseFloat(localStorage.getItem('upargrade_default_max'));
    const savedMin = parseFloat(localStorage.getItem('upargrade_default_min'));
    const defaultAnswers = {};
    for (let i = 1; i <= 20; i++) {
        defaultAnswers[i] = LETTERS[(i - 1) % 4];
    }
    return {
        id: 'exam_default_601',
        title: 'Simulacro ICFES - Tecnología 601',
        course: '601 - Informática',
        questionCount: 20,
        optionsCount: 4,
        maxGrade: !isNaN(savedMax) ? savedMax : 10.0,
        minGrade: !isNaN(savedMin) ? savedMin : 0.0,
        answers: defaultAnswers,
        updatedAt: new Date().toISOString().slice(0, 10)
    };
}

function loadStorageData() {
    try {
        const rawExams = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXAMS) || 'null');
        appState.exams = Array.isArray(rawExams) ? rawExams : [createDefaultExam()];
    } catch (e) {
        appState.exams = [createDefaultExam()];
    }

    if (appState.exams.length === 0) {
        appState.activeExam = createDefaultExam();
    } else {
        const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_EXAM_ID);
        const found = appState.exams.find(ex => ex.id === savedActiveId) || appState.exams[0];
        appState.activeExam = JSON.parse(JSON.stringify(found));
    }

    try {
        const rawRes = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS) || '[]');
        appState.results = Array.isArray(rawRes) ? rawRes : [];
    } catch (e) {
        appState.results = [];
    }
}

function saveExamsToStorage() {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(appState.exams));
    if (appState.activeExam) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM_ID, appState.activeExam.id);
    }
}

function saveResultsToStorage() {
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(appState.results));
}

function getDeviceId() {
    const key = 'upargrade_device_id_v1';
    let devId = localStorage.getItem(key);
    if (!devId) {
        const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        devId = `DEV_${randPart}_${Date.now().toString(36).slice(-4).toUpperCase()}`;
        localStorage.setItem(key, devId);
    }
    return devId;
}

function generateScopedId(prefix = 'res') {
    const seqKey = `upargrade_seq_${prefix}_v1`;
    const nextSeq = (parseInt(localStorage.getItem(seqKey) || '0', 10) || 0) + 1;
    localStorage.setItem(seqKey, String(nextSeq));
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}_${getDeviceId()}_${nextSeq}_${Date.now().toString(36)}_${rand}`;
}

function syncCurrentExamMeta() {
    const ex = appState.activeExam;
    if (!ex) return;

    const rawMax = parseFloat(document.getElementById('examMaxGrade').value);
    const rawMin = parseFloat(document.getElementById('examMinGrade').value);

    ex.title = document.getElementById('examTitleInput').value.trim() || 'Examen sin título';
    ex.course = document.getElementById('examCourseInput').value.trim() || 'General';
    ex.maxGrade = !isNaN(rawMax) && rawMax >= 1 ? rawMax : 10.0;
    ex.minGrade = !isNaN(rawMin) && rawMin >= 0 ? rawMin : 0.0;
    if (ex.minGrade >= ex.maxGrade) ex.minGrade = 0;

    // Guardar automáticamente como escala predeterminada global para futuros exámenes
    localStorage.setItem('upargrade_default_max', ex.maxGrade);
    localStorage.setItem('upargrade_default_min', ex.minGrade);

    updateExamMathSummary();
}

// 
function getGlobalPassingRatio() {
    const saved = parseFloat(localStorage.getItem('upargrade_passing_ratio'));
    return !isNaN(saved) && saved > 0 && saved <= 1 ? saved : 0.6;
}

function updatePassingLabelsUI(pctInt) {
    const baseText = appState.lang === 'en' ? 'Pass Rate' : 'Aprobados';
    const fullText = `${baseText} (≥ ${pctInt}%)`;

    // 1. Actualizar directamente el texto en pantalla (ID: uiKpiPassRate)
    const el = document.getElementById('uiKpiPassRate');
    if (el) el.textContent = fullText;

    // 2. Actualizar el diccionario I18N para que al cambiar de idioma conserve el (≥ X%)
    if (typeof I18N !== 'undefined') {
        if (I18N.es) I18N.es.kpiPassRate = `Aprobados (≥ ${pctInt}%)`;
        if (I18N.en) I18N.en.kpiPassRate = `Pass Rate (≥ ${pctInt}%)`;
    }
}

function updateExamMathSummary() {
    const ex = appState.activeExam;
    if (!ex) return;

    const ratio = getGlobalPassingRatio();
    const pctInt = Math.round(ratio * 100);
    const range = ex.maxGrade - ex.minGrade;
    const valPerQuestion = range / ex.questionCount;
    const passingGrade = ex.minGrade + range * ratio;

    document.getElementById('metricPointsPerQuestion').textContent = `+${valPerQuestion.toFixed(3)} pts`;

    const pctEl = document.getElementById('passingPctInput');
    const gradeEl = document.getElementById('metricPassingGrade');
    if (pctEl && document.activeElement !== pctEl) {
        pctEl.textContent = pctInt;
    }
    if (gradeEl && document.activeElement !== gradeEl) {
        gradeEl.textContent = passingGrade.toFixed(2);
    }

    updatePassingLabelsUI(pctInt);

    let configuredCount = 0;
    for (let i = 1; i <= ex.questionCount; i++) {
        if (ex.answers[i]) configuredCount++;
    }
    document.getElementById('metricKeyProgress').textContent = `${configuredCount} / ${ex.questionCount}`;
    document.getElementById('scannerActiveExamBadge').textContent = `${ex.title} (${ex.questionCount} Q)`;
}

function onPassingPctChange(rawText) {
    const ex = appState.activeExam;
    if (!ex) return;

    let pct = parseFloat(String(rawText).replace(',', '.'));
    if (isNaN(pct)) return;
    pct = Math.max(1, Math.min(100, pct));

    const ratio = pct / 100;
    localStorage.setItem('upargrade_passing_ratio', ratio);

    const range = ex.maxGrade - ex.minGrade;
    const passingGrade = ex.minGrade + range * ratio;

    const gradeEl = document.getElementById('metricPassingGrade');
    if (gradeEl && document.activeElement !== gradeEl) {
        gradeEl.textContent = passingGrade.toFixed(2);
    }

    updatePassingLabelsUI(Math.round(pct));
    syncPassingAcrossAllResults();
}

function onPassingGradeChange(rawText) {
    const ex = appState.activeExam;
    if (!ex) return;

    let grade = parseFloat(String(rawText).replace(',', '.'));
    if (isNaN(grade)) return;

    const range = ex.maxGrade - ex.minGrade;
    if (range <= 0) return;

    let ratio = (grade - ex.minGrade) / range;
    ratio = Math.max(0.01, Math.min(1, ratio));
    localStorage.setItem('upargrade_passing_ratio', ratio);

    const pctInt = Math.round(ratio * 100);
    const pctEl = document.getElementById('passingPctInput');
    if (pctEl && document.activeElement !== pctEl) {
        pctEl.textContent = pctInt;
    }

    updatePassingLabelsUI(pctInt);
    syncPassingAcrossAllResults();
}

// Aplica la nueva nota aprobatoria a TODOS los registros guardados
function syncPassingAcrossAllResults() {
    const minPassPct = Math.round(getGlobalPassingRatio() * 100);

    if (Array.isArray(appState.results)) {
        appState.results.forEach(r => {
            r.passed = (r.percentage ?? 0) >= minPassPct;
        });
        localStorage.setItem('upargrade_results_v1', JSON.stringify(appState.results));
    }

    if (typeof renderGradebookTable === 'function') renderGradebookTable();
}
//

function handleQuestionCountChange(val) {
    const count = parseInt(val, 10) || 20;
    const ex = appState.activeExam;
    ex.questionCount = count;

    if (ex.questionOptions && typeof ex.questionOptions === 'object') {
        Object.keys(ex.questionOptions).forEach(k => {
            if (parseInt(k, 10) > count) delete ex.questionOptions[k];
        });
        if (Object.keys(ex.questionOptions).length === 0) delete ex.questionOptions;
    }

    for (let i = 1; i <= count; i++) {
        const allowedLetters = getQuestionLetters(ex, i);
        if (!ex.answers[i] || !allowedLetters.includes(ex.answers[i])) {
            ex.answers[i] = 'A';
        }
    }
    renderAnswerKeyGrid();
    updateExamMathSummary();
    renderPrintableSheets();
}

function handleOptionsCountChange(val) {
    const optCount = clampOptionsCount(val, 4);
    const ex = appState.activeExam;
    ex.optionsCount = optCount;

    if (ex.questionOptions && typeof ex.questionOptions === 'object') {
        Object.keys(ex.questionOptions).forEach(k => {
            if (clampOptionsCount(ex.questionOptions[k], optCount) === optCount) {
                delete ex.questionOptions[k];
            }
        });
        if (Object.keys(ex.questionOptions).length === 0) delete ex.questionOptions;
    }

    for (let i = 1; i <= ex.questionCount; i++) {
        const allowed = getQuestionLetters(ex, i);
        if (!allowed.includes(ex.answers[i])) {
            ex.answers[i] = 'A';
        }
    }
    renderAnswerKeyGrid();
    renderPrintableSheets();
}

function toggleBlockOptionsPanel() {
    const panel = document.getElementById('blockOptionsPanel');
    if (!panel) return;
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
        syncBlockRangeBounds();
    }
}

function syncBlockRangeBounds() {
    const ex = appState.activeExam;
    if (!ex) return;
    const startEl = document.getElementById('blockStartQ');
    const endEl = document.getElementById('blockEndQ');
    if (!startEl || !endEl) return;

    startEl.max = ex.questionCount;
    endEl.max = ex.questionCount;

    if (parseInt(startEl.value, 10) > ex.questionCount) startEl.value = 1;
    if (parseInt(endEl.value, 10) > ex.questionCount) endEl.value = ex.questionCount;
}

function renderCustomBlocksSummary() {
    const ex = appState.activeExam;
    const summaryEl = document.getElementById('customBlocksSummary');
    if (!summaryEl || !ex) return;

    const encoded = encodeQuestionOptionsCompact(ex);
    if (!encoded) {
        summaryEl.classList.add('hidden');
        summaryEl.innerHTML = '';
        return;
    }

    const prefix = appState.lang === 'en' ? 'Q' : 'P';
    const badges = encoded.split(',').map(part => {
        const [rangePart, optStr] = part.split(':');
        const opt = clampOptionsCount(optStr, 4);
        const lastLetter = LETTERS[opt - 1] || 'D';
        return `${prefix}${rangePart.replace('-', '–')} (A–${lastLetter})`;
    }).join(' • ');

    summaryEl.classList.remove('hidden');
    summaryEl.innerHTML = `
        <span><i class="fa-solid fa-layer-group"></i> ${t('customBlocksLabel')} ${badges}</span>
        <button type="button" class="btn-mini" onclick="resetAllQuestionOptions()" title="${t('toastBlockReset')}">
            <i class="fa-solid fa-rotate-left"></i>
        </button>
    `;
}

function applyBlockOptionsRange() {
    const ex = appState.activeExam;
    if (!ex) return;

    let startQ = parseInt(document.getElementById('blockStartQ')?.value, 10) || 1;
    let endQ = parseInt(document.getElementById('blockEndQ')?.value, 10) || ex.questionCount;
    const optCount = clampOptionsCount(document.getElementById('blockOptionsCount')?.value, 8);

    startQ = Math.max(1, Math.min(ex.questionCount, startQ));
    endQ = Math.max(1, Math.min(ex.questionCount, endQ));
    if (startQ > endQ) [startQ, endQ] = [endQ, startQ];

    const baseOpt = clampOptionsCount(ex.optionsCount, 4);
    if (!ex.questionOptions || typeof ex.questionOptions !== 'object') {
        ex.questionOptions = {};
    }

    for (let q = startQ; q <= endQ; q++) {
        if (optCount === baseOpt) {
            delete ex.questionOptions[q];
        } else {
            ex.questionOptions[q] = optCount;
        }
        const allowed = getQuestionLetters(ex, q);
        if (!allowed.includes(ex.answers[q])) {
            ex.answers[q] = 'A';
        }
    }

    if (Object.keys(ex.questionOptions).length === 0) {
        delete ex.questionOptions;
    }

    renderAnswerKeyGrid();
    renderPrintableSheets();
    showToast(t('toastBlockApplied')(startQ, endQ, LETTERS[optCount - 1]), 'fa-layer-group');
}

function resetAllQuestionOptions() {
    const ex = appState.activeExam;
    if (!ex) return;

    delete ex.questionOptions;
    for (let q = 1; q <= ex.questionCount; q++) {
        const allowed = getQuestionLetters(ex, q);
        if (!allowed.includes(ex.answers[q])) {
            ex.answers[q] = 'A';
        }
    }

    renderAnswerKeyGrid();
    renderPrintableSheets();
    showToast(t('toastBlockReset'), 'fa-rotate-left');
}

function renderAnswerKeyGrid() {
    const ex = appState.activeExam;
    const container = document.getElementById('answerKeyGrid');
    if (!container || !ex) return;

    const baseOpt = clampOptionsCount(ex.optionsCount, 4);
    const maxOpt = getMaxOptionsInExam(ex);
    container.classList.toggle('has-wide-options', maxOpt > 5);

    let html = '';

    for (let q = 1; q <= ex.questionCount; q++) {
        const activeLetters = getQuestionLetters(ex, q);
        const currentAns = ex.answers[q] || 'A';
        const isCustom = activeLetters.length !== baseOpt;
        const isWide = activeLetters.length > 5;

        const bubblesHtml = activeLetters.map(letter => {
            const isSel = currentAns === letter ? 'selected' : '';
            return `<button type="button" class="bubble-btn ${isSel}" onclick="setQuestionAnswerKey(${q}, '${letter}')">${letter}</button>`;
        }).join('');

        html += `
            <div class="key-row-item ${isCustom ? 'is-custom-options' : ''} ${isWide ? 'is-wide-options' : ''}">
                <span class="key-q-num">${String(q).padStart(2, '0')}.</span>
                <div class="key-bubbles-group">${bubblesHtml}</div>
            </div>
        `;
    }
    container.innerHTML = html;
    syncBlockRangeBounds();
    renderCustomBlocksSummary();
}

function setQuestionAnswerKey(qNum, letter) {
    appState.activeExam.answers[qNum] = letter;
    renderAnswerKeyGrid();
    updateExamMathSummary();
    renderPrintableSheets();
}

function fillRandomKey() {
    const ex = appState.activeExam;
    for (let q = 1; q <= ex.questionCount; q++) {
        const allowed = getQuestionLetters(ex, q);
        ex.answers[q] = allowed[Math.floor(Math.random() * allowed.length)];
    }
    renderAnswerKeyGrid();
    renderPrintableSheets();
    showToast(t('toastRandomKey'), 'fa-shuffle');
}

function applyQuickKeyString() {
    const raw = (document.getElementById('quickKeyStringInput').value || '').toUpperCase().replace(/[^A-H]/g, '');
    if (!raw) return;
    const ex = appState.activeExam;

    for (let i = 0; i < Math.min(raw.length, ex.questionCount); i++) {
        const ch = raw[i];
        const allowed = getQuestionLetters(ex, i + 1);
        if (allowed.includes(ch)) {
            ex.answers[i + 1] = ch;
        }
    }
    document.getElementById('quickKeyStringInput').value = '';
    renderAnswerKeyGrid();
    renderPrintableSheets();
    showToast(t('toastPatternApplied'), 'fa-bolt');
}

function createNewBlankExam() {
    const savedMax = parseFloat(localStorage.getItem('upargrade_default_max'));
    const savedMin = parseFloat(localStorage.getItem('upargrade_default_min'));

    const newEx = {
        id: generateScopedId('exam'),
        title: 'Nueva Evaluación ICFES',
        course: 'Grado 601',
        questionCount: 20,
        optionsCount: 4,
        maxGrade: !isNaN(savedMax) ? savedMax : 10.0,
        minGrade: !isNaN(savedMin) ? savedMin : 0.0,
        answers: {},
        updatedAt: new Date().toISOString().slice(0, 10)
    };
    for (let i = 1; i <= 20; i++) newEx.answers[i] = 'A';
    appState.activeExam = newEx;
    populateExamFormInputs();
    renderAnswerKeyGrid();
    renderPrintableSheets();
}

function duplicateExamById(examId) {
    const source = examId
        ? appState.exams.find(e => e.id === examId)
        : appState.activeExam;
    if (!source) return;

    const copySuffix = appState.lang === 'en' ? '(Copy)' : '(Copia)';
    const duplicated = {
        ...JSON.parse(JSON.stringify(source)),
        id: generateScopedId('exam') + '_' + Math.floor(Math.random() * 1000),
        title: `${source.title} ${copySuffix}`,
        updatedAt: new Date().toISOString().slice(0, 10)
    };

    appState.activeExam = duplicated;
    appState.exams.unshift(JSON.parse(JSON.stringify(duplicated)));
    saveExamsToStorage();

    populateExamFormInputs();
    renderAnswerKeyGrid();
    renderSavedExamsList();
    renderPrintableSheets();
    drawReferenceSheetOnScannerCanvas(false);

    const courseInput = document.getElementById('examCourseInput');
    if (courseInput) courseInput.focus();

    showToast(t('toastExamDuplicated'), 'fa-copy');
}

function duplicateCurrentExam() {
    syncCurrentExamMeta();
    if (!appState.activeExam) return;
    duplicateExamById(null);
}

function saveCurrentExam() {
    syncCurrentExamMeta();
    const ex = appState.activeExam;
    ex.updatedAt = new Date().toISOString().slice(0, 10);

    // const idx = appState.exams.findIndex(item => item.id === ex.id || item.title.toLowerCase() === ex.title.toLowerCase());
    const idx = appState.exams.findIndex(item => item.id === ex.id);
    const clone = JSON.parse(JSON.stringify(ex));
    if (idx >= 0) {
        appState.exams[idx] = clone;
    } else {
        appState.exams.unshift(clone);
    }

    saveExamsToStorage();
    renderSavedExamsList();
    renderPrintableSheets();
    showToast(t('toastExamSaved'));
}

function loadSavedExam(examId) {
    const found = appState.exams.find(e => e.id === examId);
    if (!found) return;
    appState.activeExam = JSON.parse(JSON.stringify(found));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM_ID, found.id);
    populateExamFormInputs();
    renderAnswerKeyGrid();
    renderPrintableSheets();
    drawReferenceSheetOnScannerCanvas(false);
}

function deleteSavedExam(examId) {
    const examToDelete = appState.exams.find(e => e.id === examId);
    if (!examToDelete) return;

    const isEn = appState.lang === 'en';
    const titleText = isEn ? 'Delete saved exam?' : '¿Eliminar examen guardado?';
    const safeTitle = String(examToDelete.title || '').replace(/</g, '<').replace(/>/g, '>');
    const safeCourse = String(examToDelete.course || '').replace(/</g, '<').replace(/>/g, '>');

    const descHtml = isEn
        ? `Are you sure you want to delete <strong>"${safeTitle}"</strong> (${safeCourse} • ${examToDelete.questionCount} ${t('questionsShort')})?`
        : `¿Seguro que deseas eliminar <strong>"${safeTitle}"</strong> (${safeCourse} • ${examToDelete.questionCount} ${t('questionsShort')})?`;

    const confirmBtnText = isEn ? 'Yes, delete exam' : 'Sí, eliminar examen';

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay';
    overlay.innerHTML = `
        <div class="upar-modal-box">
            <h3><i class="fa-solid fa-triangle-exclamation text-amber"></i> ${titleText}</h3>
            <p>${descHtml}</p>
            <div class="upar-modal-actions">
                <button type="button" class="btn-utility" id="btnCancelDeleteSavedExam">
                    ${t('btnImportCancel')}
                </button>
                <button type="button" class="btn-danger-sm" id="btnConfirmDeleteSavedExam">
                    <i class="fa-regular fa-trash-can"></i> ${confirmBtnText}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#btnCancelDeleteSavedExam').onclick = () => {
        overlay.remove();
    };

    overlay.querySelector('#btnConfirmDeleteSavedExam').onclick = () => {
        overlay.remove();
        appState.exams = appState.exams.filter(e => e.id !== examId);

        if (appState.exams.length === 0) {
            createNewBlankExam();
        } else if (appState.activeExam && appState.activeExam.id === examId) {
            appState.activeExam = JSON.parse(JSON.stringify(appState.exams[0]));
            populateExamFormInputs();
            renderAnswerKeyGrid();
        }

        saveExamsToStorage();
        renderSavedExamsList();
        renderPrintableSheets();
        showToast(t('toastExamDeleted'), 'fa-trash-can');
    };
}

function populateExamFormInputs() {
    const ex = appState.activeExam;
    document.getElementById('examTitleInput').value = ex.title;
    document.getElementById('examCourseInput').value = ex.course;
    document.getElementById('examQuestionsCount').value = String(ex.questionCount);
    document.getElementById('examOptionsCount').value = String(ex.optionsCount);
    document.getElementById('examMaxGrade').value = ex.maxGrade;
    document.getElementById('examMinGrade').value = ex.minGrade;
    updateExamMathSummary();
}

const SAVED_EXAMS_PAGE_SIZE = 5;
let savedExamsSearchQuery = '';
let savedExamsCurrentPage = 1;

function onSavedExamsSearch(val) {
    savedExamsSearchQuery = String(val || '').trim().toLowerCase();
    savedExamsCurrentPage = 1;
    renderSavedExamsList();
}

function goToSavedExamsPage(pageNum) {
    const filtered = appState.exams.filter(ex => {
        if (!savedExamsSearchQuery) return true;
        return `${ex.title || ''} ${ex.course || ''}`.toLowerCase().includes(savedExamsSearchQuery);
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / SAVED_EXAMS_PAGE_SIZE));
    savedExamsCurrentPage = Math.max(1, Math.min(totalPages, Number(pageNum) || 1));
    renderSavedExamsList();
}

function renderSavedExamsList() {
    const listEl = document.getElementById('savedExamsList');
    const pagerEl = document.getElementById('savedExamsPagination');
    if (!listEl) return;

    document.getElementById('savedExamsBadge').textContent = appState.exams.length;

    const filtered = appState.exams.filter(ex => {
        if (!savedExamsSearchQuery) return true;
        const hay = `${ex.title || ''} ${ex.course || ''}`.toLowerCase();
        return hay.includes(savedExamsSearchQuery);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<p class="text-muted-xs" style="text-align:center; padding:0.75rem;">${t('emptySavedExams')}</p>`;
        if (pagerEl) pagerEl.classList.add('hidden');
        return;
    }

    const totalPages = Math.ceil(filtered.length / SAVED_EXAMS_PAGE_SIZE);
    if (savedExamsCurrentPage > totalPages) savedExamsCurrentPage = totalPages;

    const startIdx = (savedExamsCurrentPage - 1) * SAVED_EXAMS_PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + SAVED_EXAMS_PAGE_SIZE);

    const getOptionsRangeLabel = (ex) => {
        if (!hasCustomQuestionOptions(ex)) return `${ex.optionsCount} ${t('optionsShort')}`;
        let minOpt = clampOptionsCount(ex.optionsCount, 4);
        let maxOpt = minOpt;
        for (let q = 1; q <= (ex.questionCount || 20); q++) {
            const o = getQuestionOptionsCount(ex, q);
            if (o < minOpt) minOpt = o;
            if (o > maxOpt) maxOpt = o;
        }
        return minOpt === maxOpt
            ? `${maxOpt} ${t('optionsShort')}`
            : `${minOpt}–${maxOpt} ${t('optionsShort')}`;
    };

    listEl.innerHTML = pageItems.map(ex => `
        <div class="saved-exam-item">
            <div style="cursor:pointer; flex:1;" onclick="loadSavedExam('${ex.id}')">
                <h4>${ex.title}</h4>
                <p>${ex.course} • ${ex.questionCount} ${t('questionsShort')} (${getOptionsRangeLabel(ex)}) • ${t('scaleWord')} ${ex.minGrade} - ${ex.maxGrade}</p>
            </div>
            <div style="display:flex; gap:0.35rem;">
                <button type="button" class="btn-mini" onclick="openSingleExamQrModal('${ex.id}')" title="Enviar solo este examen por QR">
                    <i class="fa-solid fa-qrcode"></i>
                </button>
                <button type="button" class="btn-mini" onclick="loadSavedExam('${ex.id}')" title="Abrir">
                    <i class="fa-regular fa-folder-open"></i>
                </button>
                <button type="button" class="btn-mini" onclick="duplicateExamById('${ex.id}')" title="Duplicar">
                    <i class="fa-regular fa-copy"></i>
                </button>
                <button type="button" class="btn-mini-danger" onclick="deleteSavedExam('${ex.id}')" title="Eliminar">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (pagerEl) {
        if (filtered.length > SAVED_EXAMS_PAGE_SIZE) {
            pagerEl.classList.remove('hidden');
            pagerEl.innerHTML = `
                <span>${savedExamsCurrentPage} / ${totalPages} (${filtered.length})</span>
                <div class="saved-pagination-btns">
                    <button type="button" class="btn-mini" ${savedExamsCurrentPage <= 1 ? 'disabled' : ''} onclick="goToSavedExamsPage(${savedExamsCurrentPage - 1})">
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    <button type="button" class="btn-mini" ${savedExamsCurrentPage >= totalPages ? 'disabled' : ''} onclick="goToSavedExamsPage(${savedExamsCurrentPage + 1})">
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>
                </div>
            `;
        } else {
            pagerEl.classList.add('hidden');
        }
    }
}

/* --------------------------------------------------------------------------
   3. GENERADOR DE HOJA DE RESPUESTAS TIPO ICFES (COMPLETA Y SIMPLIFICADA HASTA 6 POR PÁGINA)
   -------------------------------------------------------------------------- */
function resolveBestOrientation(copiesCount, questionCount, userSelection, maxOptions = 4) {
    if (userSelection === 'portrait' || userSelection === 'landscape') {
        return userSelection;
    }
    if (maxOptions >= 6) {
        if (copiesCount === 1 && questionCount >= 40) return 'landscape';
        if (copiesCount === 2) return questionCount > 25 ? 'portrait' : 'landscape';
    }
    if (copiesCount === 2) return 'landscape';
    if (copiesCount === 6) return questionCount > 25 ? 'portrait' : 'landscape';
    if (copiesCount === 4) return questionCount > 30 ? 'portrait' : 'landscape';
    return 'portrait';
}

function buildSheetQrPayload(ex, isMinimal) {
    const mode = isMinimal ? 'minimal' : 'full';
    const safeId = String(ex?.id || 'exam_default').replace(/\|/g, '');
    return `UPG|${safeId}|${mode}|${ex?.questionCount || 20}`;
}

function createQrDataUrl(textData, cellSize = 2) {
    if (!window.qrcode) return '';
    try {
        const qr = window.qrcode(0, 'L');
        qr.addData(textData);
        qr.make();
        const count = qr.getModuleCount();
        const size = count * cellSize;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#000000';
        for (let r = 0; r < count; r++) {
            for (let col = 0; col < count; col++) {
                if (qr.isDark(r, col)) {
                    ctx.fillRect(col * cellSize, r * cellSize, cellSize, cellSize);
                }
            }
        }
        return c.toDataURL('image/png');
    } catch (_) {
        return '';
    }
}

function buildSingleSheetHTML(ex, showTeacherKey, isMinimal, copiesCount) {
    const maxOptions = getMaxOptionsInExam(ex);
    const isMixed = hasCustomQuestionOptions(ex);
    const extraCardCls = `${isMixed ? 'has-mixed-options' : ''} ${maxOptions > 5 ? 'has-wide-options' : ''}`.trim();

    let numCols = ex.questionCount > 30 ? 3 : 2;
    if (isMinimal) {
        if (ex.questionCount <= 15 && copiesCount >= 4) numCols = 2;
        else if (ex.questionCount > 20) numCols = 3;
        else numCols = 2;
    }

    const perCol = Math.ceil(ex.questionCount / numCols);

    let colsHtml = '';
    for (let c = 0; c < numCols; c++) {
        const startQ = c * perCol + 1;
        const endQ = Math.min((c + 1) * perCol, ex.questionCount);
        if (startQ > ex.questionCount) break;

        let rowsHtml = '';
        for (let q = startQ; q <= endQ; q++) {
            const qLetters = getQuestionLetters(ex, q);
            const correctAns = ex.answers[q];
            const bubbles = qLetters.map(letter => {
                const fillClass = (showTeacherKey && correctAns === letter) ? 'teacher-filled' : '';
                return `<span class="omr-print-bubble ${fillClass}">${letter}</span>`;
            }).join('');

            rowsHtml += `
                <div class="sheet-q-row">
                    <span>${String(q).padStart(2, '0')}</span>
                    <div class="sheet-q-bubbles">${bubbles}</div>
                </div>
            `;
        }
        colsHtml += `<div class="sheet-column-box">${rowsHtml}</div>`;
    }

    if (isMinimal) {
        return `
            <div class="icfes-sheet-card minimal-card ${extraCardCls}" style="color:#000; font-weight:800;">
                <div class="fiducial-mark tl" style="background:#000;"></div>
                <div class="fiducial-mark tr" style="background:#000;"></div>
                <div class="fiducial-mark bl" style="background:#000;"></div>
                <div class="fiducial-mark br" style="background:#000;"></div>

                <div class="minimal-header-strip" style="color:#000; font-weight:900; font-size:0.95rem; border-bottom-width:2px; border-bottom-color:#000;">
                    <span style="font-weight:900; font-size:0.95rem; color:#000;">${ex.title} (${ex.course})</span>
                    <div class="sheet-header-right" style="gap:6px; font-weight:900; font-size:0.92rem; color:#000;">
                        <span style="font-weight:900; font-size:0.92rem; color:#000;">${showTeacherKey ? '★ KEY ★' : `${ex.questionCount}Q`}</span>
                    </div>
                </div>

                <div class="minimal-name-line" style="margin-top: 6px; gap: 14px; color:#000;">
                    <span style="flex:1; color:#000;"><strong class="minimal-student-lbl" style="font-size:1.05rem; font-weight:900; text-transform:uppercase;">${t('sheetStudentShort')}</strong> ___________________________</span>
                    <span style="font-weight:900; font-size:1.05rem; color:#000;">${t('sheetGradeLabel')} ______</span>
                </div>

                <div class="sheet-bubbles-columns minimal-bubbles-bold" style="grid-template-columns: repeat(${numCols}, 1fr);">
                    ${colsHtml}
                </div>
            </div>
        `;
    }

    return `
        <div class="icfes-sheet-card ${extraCardCls}">
            <div class="fiducial-mark tl"></div>
            <div class="fiducial-mark tr"></div>
            <div class="fiducial-mark bl"></div>
            <div class="fiducial-mark br"></div>

            <div class="sheet-header-box">
                <div class="sheet-title-block">
                    <h3>${ex.title}</h3>
                    <p>${t('sheetHeaderTitle')} • ${ex.course}</p>
                </div>
                <div class="sheet-header-right">
                    <div class="sheet-code-badge">
                        ${ex.questionCount} Q | MAX: ${ex.maxGrade}
                    </div>
                </div>
            </div>

            <div class="sheet-student-fields">
                <div>
                    <span>${t('sheetStudentLabel')}</span>
                    <div class="field-line"></div>
                </div>
                <div>
                    <span>${t('sheetDateLabel')}</span>
                    <div class="field-line"></div>
                </div>
                <div>
                    <span>${t('sheetGradeLabel')}</span>
                    <div class="field-line"></div>
                </div>
            </div>

            <div class="sheet-instructions-bar">
                <span>● ${t('sheetInstText')}</span>
                <strong>${showTeacherKey ? '★ KEY ★' : 'OMR-ICFES'}</strong>
            </div>

            <div class="sheet-bubbles-columns" style="grid-template-columns: repeat(${numCols}, 1fr);">
                ${colsHtml}
            </div>
        </div>
    `;
}

function updateSheetLegibilityAlert(ex, copiesCount, paperSize, finalOrientation, isMinimal) {
    const alertEl = document.getElementById('sheetLegibilityAlert');
    if (!alertEl || !ex) return;

    const maxOptions = getMaxOptionsInExam(ex);
    if (maxOptions <= 5) {
        alertEl.classList.add('hidden');
        alertEl.className = 'sheet-legibility-alert hidden no-print';
        alertEl.innerHTML = '';
        return;
    }

    const basePortraitW = 2160;
    const basePortraitH = paperSize === 'legal' ? 3300 : 2790;
    const pageW = finalOrientation === 'landscape' ? basePortraitH : basePortraitW;
    const pageH = finalOrientation === 'landscape' ? basePortraitW : basePortraitH;

    let cols = 1, rows = 1;
    if (copiesCount === 2) {
        if (finalOrientation === 'landscape') { cols = 2; rows = 1; }
        else { cols = 1; rows = 2; }
    } else if (copiesCount === 4) {
        cols = 2; rows = 2;
    } else if (copiesCount === 6) {
        if (finalOrientation === 'landscape') { cols = 3; rows = 2; }
        else { cols = 2; rows = 3; }
    }

    const pad = 42;
    const gap = 32;
    const cellW = Math.floor((pageW - pad * 2 - (cols - 1) * gap) / cols);
    const cellH = Math.floor((pageH - pad * 2 - (rows - 1) * gap) / rows);

    const geom = getOMRBubbleGeometry(ex, cellW, cellH, isMinimal);
    const diameterMm = ((geom.bubbleRadius || 12) * 2) / 10;
    const isEn = appState.lang === 'en';
    const lastLetter = LETTERS[maxOptions - 1] || 'H';

    if (diameterMm >= 3.4) {
        alertEl.classList.add('hidden');
        alertEl.className = 'sheet-legibility-alert hidden no-print';
        alertEl.innerHTML = '';
        return;
    }

    if (diameterMm >= 2.7) {
        alertEl.className = 'sheet-legibility-alert is-warn no-print';
        alertEl.innerHTML = `
            <i class="fa-solid fa-circle-info"></i>
            <span>${isEn
                ? `Tight bubble size (~${diameterMm.toFixed(1)} mm with A–${lastLetter}). For easier filling and OMR scanning, Landscape or fewer copies per page is recommended.`
                : `Tamaño de burbuja ajustado (~${diameterMm.toFixed(1)} mm con opciones A–${lastLetter}). Para mejor llenado y lectura OMR, se recomienda orientación Horizontal o menos hojas por página.`}</span>
        `;
        return;
    }

    alertEl.className = 'sheet-legibility-alert is-danger no-print';
    alertEl.innerHTML = `
        <i class="fa-solid fa-triangle-exclamation"></i>
        <span>${isEn
            ? `OMR legibility not guaranteed (~${diameterMm.toFixed(1)} mm per bubble with A–${lastLetter} at ${copiesCount}x). You can still generate it at your own discretion, or switch to 1x/2x (Landscape for 40+ questions).`
            : `Legibilidad OMR no garantizada (~${diameterMm.toFixed(1)} mm por burbuja con A–${lastLetter} en ${copiesCount} por hoja). Puedes generarla bajo tu criterio o cambiar a 1x/2x (Horizontal para 40+ preguntas).`}</span>
    `;
}

async function renderPrintableSheets() {
    const ex = appState.activeExam;
    const container = document.getElementById('printableAreaContainer');
    if (!container || !ex) return;

    const showKey = document.getElementById('showTeacherKeyOnSheet')?.checked || false;
    const styleMode = document.getElementById('sheetStyleModeSelect')?.value || 'full';
    const copiesCount = parseInt(document.getElementById('sheetPrintLayoutSelect')?.value, 10) || 1;
    const paperSize = document.getElementById('sheetPaperSizeSelect')?.value || 'letter';
    const orientChoice = document.getElementById('sheetOrientationSelect')?.value || 'auto';

    const isMinimal = styleMode === 'minimal' || copiesCount >= 6;
    const maxOptions = getMaxOptionsInExam(ex);
    const finalOrientation = resolveBestOrientation(copiesCount, ex.questionCount, orientChoice, maxOptions);

    const cssSizeName = paperSize === 'legal' ? 'legal' : 'letter';
    const pageStyleEl = document.getElementById('dynamicPrintPageStyle');
    if (pageStyleEl) {
        pageStyleEl.textContent = `@media print { @page { size: ${cssSizeName} ${finalOrientation}; margin: 6mm; } }`;
    }

    container.className = 'printable-area-container';
    container.dataset.paperSize = paperSize;
    if (copiesCount === 1) {
        container.classList.add(finalOrientation === 'landscape' ? 'grid-1-landscape' : 'grid-1');
    } else {
        container.classList.add(`grid-${copiesCount}-${finalOrientation}`);
    }

    const singleCardHtml = buildSingleSheetHTML(ex, showKey, isMinimal, copiesCount);
    container.innerHTML = Array.from({ length: copiesCount }, () => singleCardHtml).join('');
    updateSheetLegibilityAlert(ex, copiesCount, paperSize, finalOrientation, isMinimal);
}

function getCleanExamFileName(ex, prefix = '') {
    const rawTitle = (ex?.title || 'Examen').trim();
    const rawCourse = (ex?.course || '').trim();
    const combined = rawCourse && !rawTitle.toLowerCase().includes(rawCourse.toLowerCase())
        ? `${rawTitle} - ${rawCourse}`
        : rawTitle;
    return prefix ? `${prefix} - ${combined}` : combined;
}

/**
 * Calcula la geometría proporcional sin deformar círculos ni textos,
 * adaptándose a cualquier proporción de celda (1, 2, 4 o 6 por hoja).
 */
function getOMRBubbleGeometry(ex, width = 700, height = 920, isMinimal = false) {
    const s = Math.min(width / 560, height / 720);
    const maxOptions = getMaxOptionsInExam(ex);
    const numCols = isMinimal
        ? (ex.questionCount > 20 ? 3 : 2)
        : (ex.questionCount > 30 ? 3 : 2);
    const perCol = Math.ceil(ex.questionCount / numCols);

    const marginX = Math.round((isMinimal ? 26 : 42) * s);
    const startY = Math.round((isMinimal ? 94 : 194) * s);
    const bottomPad = Math.round((isMinimal ? 24 : 36) * s);

    const availableW = width - marginX * 2;
    const colGap = Math.round((isMinimal ? 14 : 18) * s);
    const colWidth = (availableW - (numCols - 1) * colGap) / numCols;

    const availH = Math.max(120, height - startY - bottomPad);
    const rowHeight = availH / perCol;

    const widthFactor = (Number(appState?.scanner?.bubbleWidthScale) || 100) / 100;
    const labelOffset = Math.round((isMinimal ? 32 : 44) * s * Math.min(1.15, Math.max(0.75, widthFactor)));
    const bubbleAreaW = Math.max(40, colWidth - labelOffset - Math.round(8 * s));
    const baseSpacing = Math.min(
        Math.round((isMinimal ? 28 : 34) * s),
        bubbleAreaW / maxOptions
    );
    const bubbleSpacing = baseSpacing * widthFactor;

    const bubbleRadius = Math.max(
        6,
        Math.min(
            Math.round(rowHeight * 0.35),
            Math.round(bubbleSpacing * 0.40),
            Math.round(13.5 * s)
        )
    );

    const coords = {};

    for (let c = 0; c < numCols; c++) {
        const colLeft = marginX + c * (colWidth + colGap);
        const startQ = c * perCol + 1;
        const endQ = Math.min((c + 1) * perCol, ex.questionCount);

        for (let q = startQ; q <= endQ; q++) {
            const rowIdx = q - startQ;
            const cy = Math.round(startY + rowHeight * 0.52 + rowIdx * rowHeight);
            coords[q] = {};

            const bubblesStartX = Math.round(colLeft + labelOffset + bubbleRadius);
            const qLetters = getQuestionLetters(ex, q);

            qLetters.forEach((letter, lIdx) => {
                const cx = Math.round(bubblesStartX + lIdx * bubbleSpacing);
                coords[q][letter] = { x: cx, y: cy, r: bubbleRadius };
            });
        }
    }

    return { coords, numCols, perCol, marginX, startY, colWidth, colGap, rowHeight, bubbleRadius, isMinimal, scale: s };
}

function drawQrVectorOnCanvas(ctx, textData, x, y, size) {
    if (!window.qrcode) return;
    const qr = window.qrcode(0, 'L');
    qr.addData(textData);
    qr.make();
    const n = qr.getModuleCount();

    // Recuadro blanco exterior + borde fino para lectura óptica limpia
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(1, size * 0.025);
    ctx.strokeRect(x, y, size, size);

    const pad = Math.max(2, Math.round(size * 0.06));
    const innerSize = size - pad * 2;
    const cell = innerSize / n;

    ctx.fillStyle = '#000000';
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            if (qr.isDark(r, c)) {
                ctx.fillRect(
                    x + pad + c * cell,
                    y + pad + r * cell,
                    Math.ceil(cell * 100) / 100,
                    Math.ceil(cell * 100) / 100
                );
            }
        }
    }
}

function drawOMRSheetRegion(ctx, ex, offsetX, offsetY, W, H, simulatedAnswers = null, isMinimal = false) {
    ctx.save();
    ctx.translate(offsetX, offsetY);

    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    const s = Math.min(W / 560, H / 720);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = isMinimal ? '#475569' : '#334155';
    ctx.lineWidth = Math.max(1.1, 1.5 * s);
    if (isMinimal) ctx.setLineDash([5 * s, 4 * s]);
    ctx.strokeRect(2 * s, 2 * s, W - 4 * s, H - 4 * s);
    ctx.setLineDash([]);

    ctx.fillStyle = '#000000';
    const fSize = Math.round((isMinimal ? 15 : 20) * s);
    const fMargin = Math.round((isMinimal ? 10 : 14) * s);
    ctx.fillRect(fMargin, fMargin, fSize, fSize);
    ctx.fillRect(W - fMargin - fSize, fMargin, fSize, fSize);
    ctx.fillRect(fMargin, H - fMargin - fSize, fSize, fSize);
    ctx.fillRect(W - fMargin - fSize, H - fMargin - fSize, fSize, fSize);

    const geom = getOMRBubbleGeometry(ex, W, H, isMinimal);
    const mx = geom.marginX;
    const innerW = W - mx * 2;

    if (isMinimal) {
        const rightTag = simulatedAnswers ? '★ KEY ★' : `${ex.questionCount}Q`;
        const headerY = fMargin + fSize + Math.round(13 * s);

        ctx.fillStyle = '#000000';
        ctx.font = `900 ${Math.max(12, Math.round(15.5 * s))}px Inter, sans-serif`;
        ctx.textBaseline = 'alphabetic';

        ctx.textAlign = 'right';
        ctx.fillText(rightTag, W - mx, headerY);

        const maxTitleW = Math.max(60, innerW - ctx.measureText(rightTag).width - Math.round(12 * s));
        ctx.textAlign = 'left';
        let titleText = `${ex.title} (${ex.course})`;
        while (ctx.measureText(titleText).width > maxTitleW && titleText.length > 8) {
            titleText = titleText.slice(0, -2) + '…';
        }
        ctx.fillText(titleText, mx, headerY);

        const sepY = headerY + Math.round(6 * s);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(1.6, 2.2 * s);
        ctx.beginPath();
        ctx.moveTo(mx, sepY);
        ctx.lineTo(W - mx, sepY);
        ctx.stroke();

        const nameY = Math.max(sepY + Math.round(24 * s), Math.round(geom.startY - 12 * s));
        ctx.textAlign = 'left';

        const nameLbl = `${t('sheetStudentShort').toUpperCase()} `;
        const gradeLbl = `${t('sheetGradeLabel')} `;
        const gradeBlockW = Math.round(86 * s);
        const nameBlockEnd = W - mx - gradeBlockW - Math.round(16 * s);

        // 1. Fuente grande 
        ctx.font = `900 ${Math.max(12, Math.round(15 * s))}px Inter, sans-serif`;
        ctx.fillText(nameLbl, mx, nameY);
        const nameLineStart = mx + ctx.measureText(nameLbl).width + Math.round(6 * s);

        ctx.lineWidth = Math.max(1.0, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(nameLineStart, nameY + Math.round(2 * s));
        ctx.lineTo(nameBlockEnd, nameY + Math.round(2 * s));
        ctx.stroke();

        // ctx.font = `700 ${Math.max(8.5, Math.round(11 * s))}px Inter, sans-serif`;
        const gradeStartX = W - mx - gradeBlockW;
        ctx.fillText(gradeLbl, gradeStartX, nameY);
        const gradeLineStart = gradeStartX + ctx.measureText(gradeLbl).width + Math.round(6 * s);
        ctx.beginPath();
        ctx.moveTo(gradeLineStart, nameY + Math.round(2 * s));
        ctx.lineTo(W - mx, nameY + Math.round(2 * s));
        ctx.stroke();
    } else {
        const boxTop = Math.round(34 * s);
        const boxH = Math.round(52 * s);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.strokeRect(mx, boxTop, innerW, boxH);

        const badgeText = `${ex.questionCount} Q | MAX: ${ex.maxGrade}`;
        ctx.font = `800 ${Math.max(8, Math.round(10 * s))}px "JetBrains Mono", monospace`;
        const badgePadX = Math.round(8 * s);
        const badgeW = Math.ceil(ctx.measureText(badgeText).width + badgePadX * 2);
        const badgeH = Math.round(22 * s);
        const badgeX = W - mx - badgeW - Math.round(8 * s);
        const badgeY = boxTop + Math.round((boxH - badgeH) / 2);

        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5 * s);

        const maxLeftTextW = Math.max(80, badgeX - (mx + Math.round(16 * s)));
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#000000';
        ctx.font = `800 ${Math.max(10.5, Math.round(14.5 * s))}px Inter, sans-serif`;
        let mainTitle = ex.title.toUpperCase();
        while (ctx.measureText(mainTitle).width > maxLeftTextW && mainTitle.length > 6) {
            mainTitle = mainTitle.slice(0, -2) + '…';
        }
        ctx.fillText(mainTitle, mx + Math.round(12 * s), boxTop + Math.round(22 * s));

        ctx.font = `700 ${Math.max(8.5, Math.round(10.8 * s))}px Inter, sans-serif`;
        ctx.fillStyle = '#334155';
        let subTitle = `${t('sheetHeaderTitle')} • ${ex.course}`;
        while (ctx.measureText(subTitle).width > maxLeftTextW && subTitle.length > 8) {
            subTitle = subTitle.slice(0, -2) + '…';
        }
        ctx.fillText(subTitle, mx + Math.round(12 * s), boxTop + Math.round(40 * s));

        const stTop = boxTop + boxH + Math.round(8 * s);
        const stH = Math.round(44 * s);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.strokeRect(mx, stTop, innerW, stH);

        const padIn = Math.round(10 * s);
        const colGapSt = Math.round(10 * s);
        const usableStW = innerW - padIn * 2 - colGapSt * 2;
        const wCol2 = Math.floor(usableStW * 0.24);
        const wCol3 = Math.floor(usableStW * 0.12);
        const wCol1 = usableStW - wCol2 - wCol3;

        const xCol1 = mx + padIn;
        const xCol2 = xCol1 + wCol1 + colGapSt;
        const xCol3 = xCol2 + wCol2 + colGapSt;

        const labelY = stTop + Math.round(15 * s);
        const lineY = stTop + stH - Math.round(8 * s);

        ctx.fillStyle = '#000000';
        ctx.font = `700 ${Math.max(7.5, Math.round(9.2 * s))}px Inter, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        ctx.fillText(t('sheetStudentLabel'), xCol1, labelY);
        ctx.fillText(t('sheetDateLabel'), xCol2, labelY);
        ctx.fillText(t('sheetGradeLabel'), xCol3, labelY);

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(0.9, 1.1 * s);
        ctx.beginPath();
        ctx.moveTo(xCol1, lineY);
        ctx.lineTo(xCol1 + wCol1, lineY);
        ctx.moveTo(xCol2, lineY);
        ctx.lineTo(xCol2 + wCol2, lineY);
        ctx.moveTo(xCol3, lineY);
        ctx.lineTo(xCol3 + wCol3, lineY);
        ctx.stroke();

        const instTop = stTop + stH + Math.round(8 * s);
        const instH = Math.round(32 * s);
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(mx, instTop, innerW, instH);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(0.9, 1.1 * s);
        ctx.strokeRect(mx, instTop, innerW, instH);

        const rightStamp = simulatedAnswers ? '★ KEY ★' : 'OMR-ICFES';
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${Math.max(7.5, Math.round(9 * s))}px Inter, sans-serif`;
        const stampW = ctx.measureText(rightStamp).width + Math.round(14 * s);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(rightStamp, W - mx - Math.round(10 * s), instTop + instH / 2);

        ctx.textAlign = 'left';
        ctx.font = `600 ${Math.max(7.5, Math.round(8.8 * s))}px Inter, sans-serif`;
        const maxInstTextW = innerW - stampW - Math.round(20 * s);
        const wrappedLines = wrapCanvasText(ctx, `● ${t('sheetInstText')}`, maxInstTextW);

        if (wrappedLines.length === 1) {
            ctx.textBaseline = 'middle';
            ctx.fillText(wrappedLines[0], mx + Math.round(10 * s), instTop + instH / 2);
        } else {
            ctx.textBaseline = 'alphabetic';
            const line1Y = instTop + Math.round(13 * s);
            const line2Y = instTop + Math.round(25 * s);
            ctx.fillText(wrappedLines[0], mx + Math.round(10 * s), line1Y);
            ctx.fillText(wrappedLines.slice(1).join(' '), mx + Math.round(10 * s), line2Y);
        }
    }

    const colBoxH = Math.round(geom.perCol * geom.rowHeight + 10 * s);

    for (let c = 0; c < geom.numCols; c++) {
        const colLeft = geom.marginX + c * (geom.colWidth + geom.colGap);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = isMinimal ? Math.max(1.8, 2.2 * s) : Math.max(1.1, 1.3 * s);
        ctx.strokeRect(colLeft, geom.startY - Math.round(4 * s), geom.colWidth, colBoxH);
    }

    for (let q = 1; q <= ex.questionCount; q++) {
        const qLetters = getQuestionLetters(ex, q);
        const firstBubble = geom.coords[q]['A'];
        ctx.fillStyle = '#000000';
        ctx.font = `900 ${Math.max(9.5, Math.round((isMinimal ? 13 : 12) * s))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(q).padStart(2, '0'), firstBubble.x - firstBubble.r - Math.round(8 * s), firstBubble.y);

        qLetters.forEach(letter => {
            const b = geom.coords[q][letter];
            const isFilled = simulatedAnswers && simulatedAnswers[q] === letter;

            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = isFilled ? '#0f172a' : '#ffffff';
            ctx.fill();
            ctx.lineWidth = isMinimal ? Math.max(2.1, 2.6 * s) : Math.max(1.2, 1.6 * s);
            ctx.strokeStyle = '#000000';
            ctx.stroke();

            ctx.fillStyle = isFilled ? '#ffffff' : '#000000';
            ctx.font = `900 ${Math.max(8.5, Math.round(b.r * (isMinimal ? 1.08 : 0.92)))}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(letter, b.x, b.y + 0.5 * s);
        });
    }

    ctx.restore();
}

async function downloadSheetAsPNG() {
    const ex = appState.activeExam;
    if (!ex) return;

    const { masterCanvas, copiesCount, paperSize } = buildHighResSheetPageCanvas();
    const cleanFileName = getCleanExamFileName(ex);

    const a = document.createElement('a');
    a.href = masterCanvas.toDataURL('image/png');
    a.download = `${cleanFileName} (${copiesCount}x ${paperSize === 'legal' ? 'Oficio' : 'Carta'}).png`;
    a.click();
}

async function printAnswerSheet() {
    switchView('sheet');
    renderPrintableSheets();

    const ex = appState.activeExam;
    if (!ex) return;

    const cleanTitle = getCleanExamFileName(ex);
    const { masterCanvas, copiesCount, paperSize, finalOrientation } = buildHighResSheetPageCanvas();
    const imgDataUrl = masterCanvas.toDataURL('image/png');

    try {
        const jsPDF = await ensureJsPdfLoaded();
        const formatDims = paperSize === 'legal' ? [215.9, 330.2] : [215.9, 279.4];
        const pdf = new jsPDF({
            orientation: finalOrientation === 'landscape' ? 'l' : 'p',
            unit: 'mm',
            format: formatDims
        });

        const pdfW = pdf.internal.pageSize.getWidth();
        const pdfH = pdf.internal.pageSize.getHeight();
        pdf.setProperties({ title: cleanTitle });
        pdf.addImage(imgDataUrl, 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');

        const pdfBlob = pdf.output('blob');
        const blobUrl = URL.createObjectURL(pdfBlob);

        openPdfPreviewModal(cleanTitle, blobUrl, pdf, copiesCount, paperSize);
    } catch (err) {
        const prevTitle = document.title;
        let prevTopTitle = null;
        document.title = cleanTitle;
        try {
            if (window.top && window.top.document) {
                prevTopTitle = window.top.document.title;
                window.top.document.title = cleanTitle;
            }
        } catch (_) {}
        window.print();
        setTimeout(() => {
            document.title = prevTitle;
            try {
                if (prevTopTitle && window.top && window.top.document) {
                    window.top.document.title = prevTopTitle;
                }
            } catch (_) {}
        }, 1000);
    }
}

/**
 * Dibuja una tarjeta OMR directamente en el rectángulo (offsetX, offsetY, W, H)
 * usando vectores nítidos sin re-escalar imágenes.
 */
/**
 * Auxiliar para dividir texto largo en varias líneas dentro de un ancho máximo en Canvas
 */
function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(' ');
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i];
        if (ctx.measureText(testLine).width <= maxWidth) {
            currentLine = testLine;
        } else {
            lines.push(currentLine);
            currentLine = words[i];
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function drawOMRSheetToCanvas(canvas, ex, simulatedAnswers = null, isMinimal = false) {
    drawOMRSheetRegion(canvas.getContext('2d'), ex, 0, 0, canvas.width, canvas.height, simulatedAnswers, isMinimal);
}

/**
 * Construye el Canvas maestro en ultra-alta definición (2400px, sin distorsión)
 * para exportar tanto a PNG como a PDF con proporción exacta.
 */
function buildHighResSheetPageCanvas() {
    const ex = appState.activeExam;
    const showKey = document.getElementById('showTeacherKeyOnSheet')?.checked || false;
    const styleMode = document.getElementById('sheetStyleModeSelect')?.value || 'full';
    const copiesCount = parseInt(document.getElementById('sheetPrintLayoutSelect')?.value, 10) || 1;
    const paperSize = document.getElementById('sheetPaperSizeSelect')?.value || 'letter';
    const orientChoice = document.getElementById('sheetOrientationSelect')?.value || 'auto';

    const isMinimal = styleMode === 'minimal' || copiesCount >= 6;
    const finalOrientation = resolveBestOrientation(copiesCount, ex.questionCount, orientChoice, getMaxOptionsInExam(ex));

    // Resolución 300 DPI real sin deformación (Carta: 216x279mm, Oficio: 216x330mm)
    const basePortraitW = 2160;
    const basePortraitH = paperSize === 'legal' ? 3300 : 2790;

    const pageW = finalOrientation === 'landscape' ? basePortraitH : basePortraitW;
    const pageH = finalOrientation === 'landscape' ? basePortraitW : basePortraitH;

    let cols = 1, rows = 1;
    if (copiesCount === 2) {
        if (finalOrientation === 'landscape') { cols = 2; rows = 1; }
        else { cols = 1; rows = 2; }
    } else if (copiesCount === 4) {
        cols = 2; rows = 2;
    } else if (copiesCount === 6) {
        if (finalOrientation === 'landscape') { cols = 3; rows = 2; }
        else { cols = 2; rows = 3; }
    }

    const masterCanvas = document.createElement('canvas');
    masterCanvas.width = pageW;
    masterCanvas.height = pageH;
    const mCtx = masterCanvas.getContext('2d');

    mCtx.fillStyle = '#ffffff';
    mCtx.fillRect(0, 0, pageW, pageH);

    const pad = 42;
    const gap = 32;
    const cellW = Math.floor((pageW - pad * 2 - (cols - 1) * gap) / cols);
    const cellH = Math.floor((pageH - pad * 2 - (rows - 1) * gap) / rows);

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const dx = pad + c * (cellW + gap);
            const dy = pad + r * (cellH + gap);
            drawOMRSheetRegion(mCtx, ex, dx, dy, cellW, cellH, showKey ? ex.answers : null, isMinimal);
        }
    }

    return { masterCanvas, copiesCount, paperSize, finalOrientation };
}

/**
 * Carga jsPDF bajo demanda (0 impacto en Lighthouse inicial) y abre una ventana
 * de Previsualización PDF con el nombre real del Examen + Grado para Descargar o Imprimir.
 */
async function ensureJsPdfLoaded() {
    if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => resolve(window.jspdf.jsPDF);
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

function openPdfPreviewModal(cleanTitle, blobUrl, pdfInstance, copiesCount, paperSize) {
    const isEn = appState.lang === 'en';
    const paperLabel = paperSize === 'legal' ? (isEn ? 'Legal' : 'Oficio') : (isEn ? 'Letter' : 'Carta');
    const fileName = `${cleanTitle}.pdf`;

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay no-print';
    overlay.innerHTML = `
        <div class="upar-modal-box" style="max-width: 860px; width: 95%; padding: 1.25rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem; gap:0.5rem; flex-wrap:wrap;">
                <div style="text-align:left;">
                    <h3 style="margin:0;"><i class="fa-solid fa-file-pdf text-indigo"></i> ${fileName}</h3>
                    <p style="margin:0; font-size:0.75rem; color:var(--text-muted);">${copiesCount}x • ${paperLabel}</p>
                </div>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <button type="button" class="btn-primary-md" id="btnModalDownloadPdf">
                        <i class="fa-solid fa-download"></i> ${isEn ? 'Download PDF' : 'Descargar PDF'}
                    </button>
                    <button type="button" class="btn-emerald-md" id="btnModalPrintNative">
                        <i class="fa-solid fa-print"></i> ${isEn ? 'Print Now' : 'Imprimir Ahora'}
                    </button>
                    <button type="button" class="btn-utility" id="btnModalClosePdf">
                        <i class="fa-solid fa-xmark"></i> ${isEn ? 'Close' : 'Cerrar'}
                    </button>
                </div>
            </div>
            <iframe src="${blobUrl}" title="${fileName}" style="width:100%; height:70vh; border:1px solid var(--border); border-radius:0.75rem; background:#fff;"></iframe>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#btnModalDownloadPdf').onclick = () => {
        pdfInstance.save(fileName);
    };

    overlay.querySelector('#btnModalPrintNative').onclick = () => {
        const prevTitle = document.title;
        let prevTopTitle = null;
        document.title = cleanTitle;
        try {
            if (window.top && window.top.document) {
                prevTopTitle = window.top.document.title;
                window.top.document.title = cleanTitle;
            }
        } catch (_) {}
        overlay.remove();
        setTimeout(() => {
            window.print();
            setTimeout(() => {
                document.title = prevTitle;
                try {
                    if (prevTopTitle && window.top && window.top.document) {
                        window.top.document.title = prevTopTitle;
                    }
                } catch (_) {}
            }, 1000);
        }, 150);
    };

    overlay.querySelector('#btnModalClosePdf').onclick = () => {
        URL.revokeObjectURL(blobUrl);
        overlay.remove();
    };
}

/* --------------------------------------------------------------------------
   4. MOTOR ESCÁNER OMR CON DETECCIÓN DE 4 ESQUINAS (FIDUCIALS),
      HOMOGRAFÍA DE PERSPECTIVA, AUTO-FORMATO Y RECORTE/OCR DE NOMBRE
   -------------------------------------------------------------------------- */

function drawReferenceSheetOnScannerCanvas(withSimulatedStudent = false) {
    const canvas = document.getElementById('omrScannerCanvas');
    const ex = appState.activeExam;
    if (!canvas || !ex) return;

    const styleMode = document.getElementById('sheetStyleModeSelect')?.value || 'full';
    const isMinimal = styleMode === 'minimal';
    const isAutoLandscape = getMaxOptionsInExam(ex) >= 6 && ex.questionCount >= 40;

    canvas.width = isAutoLandscape ? 920 : 700;
    canvas.height = isAutoLandscape ? 700 : 920;

    let simAnswers = null;
    if (withSimulatedStudent) {
        simAnswers = {};
        for (let q = 1; q <= ex.questionCount; q++) {
            const allowed = getQuestionLetters(ex, q);
            simAnswers[q] = Math.random() < 0.8
                ? ex.answers[q]
                : allowed[Math.floor(Math.random() * allowed.length)];
        }
    }

    drawOMRSheetToCanvas(canvas, ex, simAnswers, isMinimal);

    const snapshot = document.createElement('canvas');
    snapshot.width = canvas.width;
    snapshot.height = canvas.height;
    snapshot.getContext('2d').drawImage(canvas, 0, 0);

    appState.scanner.rawPhotoCanvas = snapshot;
    appState.scanner.lastImageSource = snapshot;
    appState.scanner.detectedSheetMinimal = isMinimal;
    appState.scanner.fiducialCorners = null;

    if (withSimulatedStudent) {
        runOMRPixelAnalysis();
    }
}

function generateSimulatedStudentScan() {
    stopCameraStream();
    drawReferenceSheetOnScannerCanvas(true);
    const names = ['Caroll Lopez', 'Sofía Martínez', 'Luis Fernando Ríos', 'Daniela Gómez', 'Mateo Vargas'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    // document.getElementById('scannedStudentName').value = `${randomName} - ${appState.activeExam.course}`;
    document.getElementById('scannedStudentName').value = `${randomName}`;
    extractStudentNameStripFromAlignedCanvas();
    showToast(t('toastScanComplete'), 'fa-wand-magic-sparkles');
}

function stopLiveFiducialLoop() {
    if (liveScanRafId) {
        cancelAnimationFrame(liveScanRafId);
        liveScanRafId = null;
    }
    stableCornersFrames = 0;
    prevCornersCenter = null;
    isAutoCapturing = false;
    document.getElementById('liveScanStatusPill')?.classList.add('hidden');
    document.getElementById('btnCaptureFloating')?.classList.add('hidden');
    document.getElementById('cameraGuideOverlay')?.classList.remove('is-locked');
}

function startLiveFiducialLoop() {
    stopLiveFiducialLoop();
    const video = document.getElementById('scannerVideo');
    const guide = document.getElementById('cameraGuideOverlay');
    const pill = document.getElementById('liveScanStatusPill');
    const floatBtn = document.getElementById('btnCaptureFloating');
    const autoChk = document.getElementById('autoCaptureSheetToggle');

    if (!video || !appState.scanner.stream) return;
    if (pill) {
        pill.classList.remove('hidden');
        pill.textContent = t('livePointAtCorners');
    }
    if (floatBtn) floatBtn.classList.remove('hidden');

    const workCanvas = document.createElement('canvas');
    const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    let holdStartTime = null;
    let focusTriggeredForLock = false;

    const triggerCameraAutofocus = () => {
        if (!appState.scanner.stream) return;
        const track = appState.scanner.stream.getVideoTracks()[0];
        if (!track || typeof track.getCapabilities !== 'function' || typeof track.applyConstraints !== 'function') return;
        try {
            const caps = track.getCapabilities();
            if (Array.isArray(caps.focusMode)) {
                const mode = caps.focusMode.includes('continuous')
                    ? 'continuous'
                    : (caps.focusMode.includes('single-shot') ? 'single-shot' : null);
                if (mode) {
                    track.applyConstraints({ advanced: [{ focusMode: mode }] }).catch(() => {});
                }
            }
        } catch (_) {}
    };

    const step = (now) => {
        if (!appState.scanner.stream || isAutoCapturing) return;
        if (now - lastLiveScanTime >= 160 && video.readyState >= video.HAVE_ENOUGH_DATA) {
            lastLiveScanTime = now;
            const scale = Math.min(1, 540 / Math.max(video.videoWidth, video.videoHeight));
            workCanvas.width = Math.max(1, Math.round(video.videoWidth * scale));
            workCanvas.height = Math.max(1, Math.round(video.videoHeight * scale));
            workCtx.drawImage(video, 0, 0, workCanvas.width, workCanvas.height);

            const corners = detectFiducialCornersInPhoto(workCanvas);
            if (corners) {
                const cx = (corners.tl.x + corners.tr.x + corners.bl.x + corners.br.x) / 4;
                const cy = (corners.tl.y + corners.tr.y + corners.bl.y + corners.br.y) / 4;
                const moved = prevCornersCenter
                    ? Math.hypot(cx - prevCornersCenter.x, cy - prevCornersCenter.y)
                    : 0;
                prevCornersCenter = { x: cx, y: cy };

                if (!focusTriggeredForLock) {
                    focusTriggeredForLock = true;
                    triggerCameraAutofocus();
                }

                if (moved > workCanvas.width * 0.055) {
                    holdStartTime = now;
                } else if (!holdStartTime) {
                    holdStartTime = now;
                }

                const elapsedMs = now - holdStartTime;
                const remainingSec = Math.max(0.1, ((2000 - elapsedMs) / 1000)).toFixed(1);

                guide?.classList.add('is-locked');
                if (pill) {
                    if (autoChk?.checked) {
                        pill.textContent = appState.lang === 'en'
                            ? `Focusing & holding... ${remainingSec}s`
                            : `Enfocando y estabilizando... ${remainingSec}s`;
                    } else {
                        pill.textContent = t('liveCornersDetectedManual');
                    }
                }

                if (autoChk?.checked && elapsedMs >= 2000) {
                    isAutoCapturing = true;
                    holdStartTime = null;
                    focusTriggeredForLock = false;
                    if (pill) {
                        pill.textContent = appState.lang === 'en' ? 'Capturing sharp photo...' : 'Tomando foto...';
                    }
                    captureFromVideoAndScan();
                    return;
                }
            } else {
                holdStartTime = null;
                focusTriggeredForLock = false;
                prevCornersCenter = null;
                guide?.classList.remove('is-locked');
                if (pill) pill.textContent = t('liveSearchingCorners');
            }
        }
        liveScanRafId = requestAnimationFrame(step);
    };

    liveScanRafId = requestAnimationFrame(step);
}

let scannerViewportOrientation = 'portrait';

let scannerHomeParent = null;
let scannerHomeNextSibling = null;
let openedCameraInModal = false;

function shouldOpenCameraInModal() {
    const isSmallViewport = window.innerWidth <= 760 || window.innerHeight < 640;
    const isInsideSuiteIframe = window.self !== window.top;
    return isSmallViewport || (isInsideSuiteIframe && window.innerHeight < 780);
}

function mountScannerViewportMode(useModal) {
    const wrapper = document.querySelector('#viewScanner .scanner-viewport-wrapper') ||
                    document.querySelector('#cameraModalHost .scanner-viewport-wrapper');
    const modalOverlay = document.getElementById('cameraModalOverlay');
    const modalHost = document.getElementById('cameraModalHost');
    if (!wrapper) return;

    if (!scannerHomeParent) {
        scannerHomeParent = wrapper.parentElement;
        scannerHomeNextSibling = wrapper.nextElementSibling;
    }

    openedCameraInModal = Boolean(useModal && modalOverlay && modalHost);

    if (openedCameraInModal) {
        modalHost.appendChild(wrapper);
        modalOverlay.classList.remove('hidden');
    } else {
        if (modalOverlay) modalOverlay.classList.add('hidden');
        if (scannerHomeParent && wrapper.parentElement !== scannerHomeParent) {
            if (scannerHomeNextSibling && scannerHomeNextSibling.parentElement === scannerHomeParent) {
                scannerHomeParent.insertBefore(wrapper, scannerHomeNextSibling);
            } else {
                scannerHomeParent.appendChild(wrapper);
            }
        }
        wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function toggleScannerViewportOrientation() {
    scannerViewportOrientation = scannerViewportOrientation === 'portrait' ? 'landscape' : 'portrait';
    const wrapper = document.querySelector('.scanner-viewport-wrapper');
    const lbl = document.getElementById('uiScannerOrientLabel');
    const modalLbl = document.getElementById('uiModalOrientLabel');
    const isLand = scannerViewportOrientation === 'landscape';
    const text = isLand ? t('scannerOrientLandscape') : t('scannerOrientPortrait');

    if (wrapper) wrapper.classList.toggle('is-landscape', isLand);
    if (lbl) lbl.textContent = text;
    if (modalLbl) modalLbl.textContent = text;

    if (appState.scanner.stream) {
        stableCornersFrames = 0;
        prevCornersCenter = null;
    }
}

async function toggleCameraStream() {
    const video = document.getElementById('scannerVideo');
    const canvas = document.getElementById('omrScannerCanvas');
    const guide = document.getElementById('cameraGuideOverlay');
    const btnCam = document.getElementById('uiBtnCameraToggle');
    const btnCap = document.getElementById('btnCaptureFrame');

    if (appState.scanner.stream) {
        stopCameraStream();
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment',
                width: { ideal: 1400 },
                height: { ideal: 1800 },
                focusMode: { ideal: 'continuous' }
            }
        });
        appState.scanner.stream = stream;
        mountScannerViewportMode(shouldOpenCameraInModal());
        video.srcObject = stream;
        video.classList.remove('hidden');
        canvas.classList.add('hidden');
        guide.classList.remove('hidden');
        btnCap.classList.remove('hidden');
        btnCam.textContent = t('btnCameraOff');
        startLiveFiducialLoop();
    } catch (err) {
        mountScannerViewportMode(false);
        showToast('No se pudo acceder a la cámara. Puedes usar "Subir Foto de Hoja".', 'fa-triangle-exclamation');
    }
}

function stopCameraStream() {
    stopLiveFiducialLoop();
    if (appState.scanner.stream) {
        appState.scanner.stream.getTracks().forEach(tr => tr.stop());
        appState.scanner.stream = null;
    }
    document.getElementById('scannerVideo')?.classList.add('hidden');
    document.getElementById('omrScannerCanvas')?.classList.remove('hidden');
    document.getElementById('cameraGuideOverlay')?.classList.add('hidden');
    document.getElementById('btnCaptureFrame')?.classList.add('hidden');

    if (openedCameraInModal) {
        mountScannerViewportMode(false);
        openedCameraInModal = false;
    } else {
        document.getElementById('cameraModalOverlay')?.classList.add('hidden');
    }

    const btnCam = document.getElementById('uiBtnCameraToggle');
    if (btnCam) btnCam.textContent = t('btnCameraOn');
}

// function captureFromVideoAndScan() {
//     const video = document.getElementById('scannerVideo');
//     if (!video || !video.videoWidth || !video.videoHeight) return;

//     const vw = video.videoWidth;
//     const vh = video.videoHeight;
//     const targetAspect = scannerViewportOrientation === 'landscape' ? (4 / 3) : (3 / 4);
//     const srcAspect = vw / vh;

//     let sx = 0, sy = 0, sw = vw, sh = vh;
//     if (srcAspect > targetAspect) {
//         sw = Math.round(vh * targetAspect);
//         sx = Math.round((vw - sw) / 2);
//     } else if (srcAspect < targetAspect) {
//         sh = Math.round(vw / targetAspect);
//         sy = Math.round((vh - sh) / 2);
//     }

//     const outW = Math.min(1200, sw);
//     const outH = Math.round(outW / targetAspect);

//     const rawCanvas = document.createElement('canvas');
//     rawCanvas.width = outW;
//     rawCanvas.height = outH;
//     rawCanvas.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);

//     stopCameraStream();
//     processRawPhotoThroughHomography(rawCanvas);
//     showToast(t('toastScanComplete'), 'fa-camera');
// }

function captureFromVideoAndScan() {
    const video = document.getElementById('scannerVideo');
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const isLandscapeFrame = scannerViewportOrientation === 'landscape';
    const targetAspect = isLandscapeFrame ? (4 / 3) : (3 / 4);
    const srcAspect = vw / vh;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (srcAspect > targetAspect) {
        sw = Math.round(vh * targetAspect);
        sx = Math.round((vw - sw) / 2);
    } else if (srcAspect < targetAspect) {
        sh = Math.round(vw / targetAspect);
        sy = Math.round((vh - sh) / 2);
    }

    const maxLongSide = 1280;
    let outW;
    let outH;
    if (isLandscapeFrame) {
        outW = Math.min(maxLongSide, sw);
        outH = Math.round(outW / targetAspect);
    } else {
        outH = Math.min(maxLongSide, sh);
        outW = Math.round(outH * targetAspect);
    }

    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = Math.max(1, outW);
    rawCanvas.height = Math.max(1, outH);
    rawCanvas.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, rawCanvas.width, rawCanvas.height);

    stopCameraStream();
    processRawPhotoThroughHomography(rawCanvas);
    showToast(t('toastScanComplete'), 'fa-camera');
}

// 

function handleSheetImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    stopCameraStream();
    const img = new Image();
    img.onload = () => {
        const rawCanvas = document.createElement('canvas');
        const scale = Math.min(1, 2000 / Math.max(img.width, img.height));
        rawCanvas.width = Math.round(img.width * scale);
        rawCanvas.height = Math.round(img.height * scale);
        rawCanvas.getContext('2d').drawImage(img, 0, 0, rawCanvas.width, rawCanvas.height);

        processRawPhotoThroughHomography(rawCanvas);
        showToast(t('toastScanComplete'), 'fa-file-image');
        event.target.value = '';
    };
    img.src = URL.createObjectURL(file);
}

/**
 * PASO CLAVE 1: Detecta automáticamente los 4 cuadros negros (fiducial marks)
 * en las esquinas de la hoja fotografiada usando umbral adaptativo local.
 */
function detectFiducialCornersInPhoto(rawCanvas) {
    const W = rawCanvas.width;
    const H = rawCanvas.height;
    const ctx = rawCanvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, W, H).data;

    const gray = new Uint8Array(W * H);
    const integral = new Float64Array((W + 1) * (H + 1));

    for (let y = 0; y < H; y++) {
        let rowSum = 0;
        for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            const luma = Math.round(0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2]);
            gray[y * W + x] = luma;
            rowSum += luma;
            integral[(y + 1) * (W + 1) + (x + 1)] = integral[y * (W + 1) + (x + 1)] + rowSum;
        }
    }

    function getLocalMean(x, y, radius) {
        const x1 = Math.max(0, x - radius);
        const y1 = Math.max(0, y - radius);
        const x2 = Math.min(W - 1, x + radius);
        const y2 = Math.min(H - 1, y + radius);
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);
        const sum = integral[(y2 + 1) * (W + 1) + (x2 + 1)]
            - integral[y1 * (W + 1) + (x2 + 1)]
            - integral[(y2 + 1) * (W + 1) + x1]
            + integral[y1 * (W + 1) + x1];
        return sum / count;
    }

    const binary = new Uint8Array(W * H);
    const winR = Math.max(18, Math.round(Math.min(W, H) * 0.045));
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const mean = getLocalMean(x, y, winR);
            binary[y * W + x] = (gray[y * W + x] < mean * 0.76 && gray[y * W + x] < 165) ? 1 : 0;
        }
    }

    const visited = new Uint8Array(W * H);
    const candidates = [];
    const minSide = Math.max(5, Math.round(Math.min(W, H) * 0.008));
    const maxSide = Math.round(Math.min(W, H) * 0.10);

    const stackX = new Int32Array(W * H);
    const stackY = new Int32Array(W * H);

    for (let y = 4; y < H - 4; y += 2) {
        for (let x = 4; x < W - 4; x += 2) {
            const startIdx = y * W + x;
            if (!binary[startIdx] || visited[startIdx]) continue;

            let top = 0;
            stackX[top] = x;
            stackY[top] = y;
            top++;
            visited[startIdx] = 1;

            let minX = x, maxX = x, minY = y, maxY = y;
            let pixelCount = 0;

            while (top > 0) {
                top--;
                const cx = stackX[top];
                const cy = stackY[top];
                pixelCount++;

                if (cx < minX) minX = cx;
                if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy;
                if (cy > maxY) maxY = cy;

                const neighbors = [
                    [cx - 1, cy], [cx + 1, cy],
                    [cx, cy - 1], [cx, cy + 1]
                ];
                for (let n = 0; n < 4; n++) {
                    const nx = neighbors[n][0];
                    const ny = neighbors[n][1];
                    if (nx >= 1 && nx < W - 1 && ny >= 1 && ny < H - 1) {
                        const nIdx = ny * W + nx;
                        if (binary[nIdx] && !visited[nIdx]) {
                            visited[nIdx] = 1;
                            stackX[top] = nx;
                            stackY[top] = ny;
                            top++;
                        }
                    }
                }
            }

            const bw = maxX - minX + 1;
            const bh = maxY - minY + 1;
            if (bw < minSide || bh < minSide || bw > maxSide || bh > maxSide) continue;

            const aspect = bw / bh;
            if (aspect < 0.55 || aspect > 1.85) continue;

            const bboxArea = bw * bh;
            const fillRatio = pixelCount / bboxArea;
            if (fillRatio < 0.48) continue;

            candidates.push({
                cx: (minX + maxX) / 2,
                cy: (minY + maxY) / 2,
                w: bw,
                h: bh,
                area: bboxArea,
                fill: fillRatio
            });
        }
    }

    if (candidates.length < 4) return null;

    function pickBestInQuadrant(filterFn, targetX, targetY) {
        const list = candidates.filter(filterFn);
        if (list.length === 0) return null;
        list.sort((a, b) => {
            const distA = Math.hypot(a.cx - targetX, a.cy - targetY);
            const distB = Math.hypot(b.cx - targetX, b.cy - targetY);
            return (distA - a.fill * 45) - (distB - b.fill * 45);
        });
        return list[0];
    }

    const tl = pickBestInQuadrant(c => c.cx < W * 0.50 && c.cy < H * 0.48, W * 0.12, H * 0.12);
    const bl = pickBestInQuadrant(c => c.cx < W * 0.50 && c.cy > H * 0.52, W * 0.12, H * 0.88);

    const trCandidates = candidates.filter(c => c.cx > W * 0.45 && c.cy < H * 0.48);
    const brCandidates = candidates.filter(c => c.cx > W * 0.45 && c.cy > H * 0.52);

    let bestQuad = null;
    let bestScore = Infinity;

    for (const trC of trCandidates) {
        for (const brC of brCandidates) {
            const dxRight = Math.abs(trC.cx - brC.cx);
            if (dxRight > W * 0.14) continue;

            let score = dxRight * 2.2;
            if (tl) {
                const topW = trC.cx - tl.cx;
                if (topW < W * 0.28) continue;
                score += Math.abs(trC.cy - tl.cy) * 1.5;
                score += Math.abs(tl.cx - (W - trC.cx)) * 0.4;
            }
            if (bl) {
                const botW = brC.cx - bl.cx;
                if (botW < W * 0.28) continue;
                score += Math.abs(brC.cy - bl.cy) * 1.5;
            }
            if (tl && bl) {
                const leftH = bl.cy - tl.cy;
                const rightH = brC.cy - trC.cy;
                if (leftH < H * 0.28 || rightH < H * 0.28) continue;
                score += Math.abs(leftH - rightH) * 1.8;
            }

            if (score < bestScore) {
                bestScore = score;
                bestQuad = { tr: trC, br: brC };
            }
        }
    }

    const tr = bestQuad ? bestQuad.tr : pickBestInQuadrant(c => c.cx > W * 0.50 && c.cy < H * 0.48, W * 0.88, H * 0.12);
    const br = bestQuad ? bestQuad.br : pickBestInQuadrant(c => c.cx > W * 0.50 && c.cy > H * 0.52, W * 0.88, H * 0.88);

    if (!tl || !tr || !bl || !br) return null;

    const spanW = Math.hypot(tr.x ?? tr.cx - (tl.x ?? tl.cx), (tr.y ?? tr.cy) - (tl.y ?? tl.cy));
    const spanH = Math.hypot((bl.x ?? bl.cx) - (tl.x ?? tl.cx), (bl.y ?? bl.cy) - (tl.y ?? tl.cy));
    if (spanW < W * 0.25 || spanH < H * 0.25) return null;

    return {
        tl: { x: tl.cx, y: tl.cy },
        tr: { x: tr.cx, y: tr.cy },
        bl: { x: bl.cx, y: bl.cy },
        br: { x: br.cx, y: br.cy }
    };
}

/**
 * PASO CLAVE 2: Transforma (endereza) cualquier foto inclinada haciendo que los 4 cuadros
 * negros detectados calcen exactamente con los 4 centros fiduciales del modelo OMR.
 */
function warpSheetPerspectiveToCanonical(rawCanvas, corners, destW, destH, isMinimal) {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = destW;
    outCanvas.height = destH;
    const outCtx = outCanvas.getContext('2d');

    const srcW = rawCanvas.width;
    const srcH = rawCanvas.height;
    const srcData = rawCanvas.getContext('2d').getImageData(0, 0, srcW, srcH).data;
    const outImg = outCtx.createImageData(destW, destH);
    const dstData = outImg.data;

    // Coordenadas exactas donde están los centros de los 4 cuadros negros en nuestro modelo canónico
    const s = Math.min(destW / 560, destH / 720);
    const fSize = Math.round((isMinimal ? 14 : 20) * s);
    const fMargin = Math.round((isMinimal ? 10 : 14) * s);

    const dLeft = fMargin + fSize / 2;
    const dRight = destW - fMargin - fSize / 2;
    const dTop = fMargin + fSize / 2;
    const dBottom = destH - fMargin - fSize / 2;

    const spanW = dRight - dLeft;
    const spanH = dBottom - dTop;

    for (let y = 0; y < destH; y++) {
        const v = (y - dTop) / spanH;
        for (let x = 0; x < destW; x++) {
            const u = (x - dLeft) / spanW;

            // Interpolación bilineal proyectiva desde las 4 esquinas detectadas en la foto
            const srcX = (1 - u) * (1 - v) * corners.tl.x
                       + u * (1 - v) * corners.tr.x
                       + (1 - u) * v * corners.bl.x
                       + u * v * corners.br.x;

            const srcY = (1 - u) * (1 - v) * corners.tl.y
                       + u * (1 - v) * corners.tr.y
                       + (1 - u) * v * corners.bl.y
                       + u * v * corners.br.y;

            const ix = Math.round(srcX);
            const iy = Math.round(srcY);
            const dstIdx = (y * destW + x) * 4;

            if (ix >= 0 && ix < srcW && iy >= 0 && iy < srcH) {
                const srcIdx = (iy * srcW + ix) * 4;
                dstData[dstIdx] = srcData[srcIdx];
                dstData[dstIdx + 1] = srcData[srcIdx + 1];
                dstData[dstIdx + 2] = srcData[srcIdx + 2];
                dstData[dstIdx + 3] = 255;
            } else {
                dstData[dstIdx] = 255;
                dstData[dstIdx + 1] = 255;
                dstData[dstIdx + 2] = 255;
                dstData[dstIdx + 3] = 255;
            }
        }
    }

    outCtx.putImageData(outImg, 0, 0);
    return outCanvas;
}

/**
 * Evalúa qué tan bien calza la imagen enderezada con el formato Completo vs Simplificado
 * midiendo el contraste de las burbujas respecto al fondo blanco entre columnas.
 */
function measureSheetFormatConfidence(warpedCanvas, ex, isMinimal) {
    const ctx = warpedCanvas.getContext('2d');
    const W = warpedCanvas.width;
    const H = warpedCanvas.height;
    const pixels = ctx.getImageData(0, 0, W, H).data;
    const geom = getOMRBubbleGeometry(ex, W, H, isMinimal);

    let ringDarknessSum = 0;
    let ringSamples = 0;

    for (let q = 1; q <= ex.questionCount; q++) {
        const qLetters = getQuestionLetters(ex, q);
        qLetters.forEach(letter => {
            const { x, y, r } = geom.coords[q][letter];
            // Muestrear el borde circular de cada burbuja (donde siempre hay tinta impresa del círculo)
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
                const px = Math.round(x + Math.cos(angle) * r);
                const py = Math.round(y + Math.sin(angle) * r);
                if (px >= 0 && px < W && py >= 0 && py < H) {
                    const idx = (py * W + px) * 4;
                    const luma = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
                    ringDarknessSum += (1 - luma);
                    ringSamples++;
                }
            }
        });
    }
    return ringSamples > 0 ? (ringDarknessSum / ringSamples) : 0;
}

function enhanceSheetContrast(canvas) {
    if (!canvas || !canvas.width || !canvas.height) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // 1. Balance de blancos / normalización suave según percentil alto de luminancia
    const hist = new Uint32Array(256);
    const lumaArr = new Float32Array(w * h);

    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        lumaArr[p] = luma;
        hist[Math.min(255, Math.max(0, Math.round(luma)))]++;
    }

    const totalPx = w * h;
    let acc = 0;
    let whitePoint = 245;
    for (let v = 255; v >= 120; v--) {
        acc += hist[v];
        if (acc >= totalPx * 0.04) {
            whitePoint = Math.max(190, v);
            break;
        }
    }

    const whiteGain = 252 / whitePoint;
    const contrast = 1.24;
    const intercept = 128 * (1 - contrast);

    const balanced = new Float32Array(d.length);
    for (let i = 0; i < d.length; i += 4) {
        for (let c = 0; c < 3; c++) {
            const wb = Math.min(255, d[i + c] * whiteGain);
            balanced[i + c] = Math.max(0, Math.min(255, wb * contrast + intercept));
        }
        balanced[i + 3] = d[i + 3];
    }

    // 2. Nitidez ligera (unsharp mask 3x3 sobre luminancia) para definir bordes de burbujas y texto
    const sharpAmount = 0.45;
    for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
            const idx = (y * w + x) * 4;
            const centerLuma = 0.299 * balanced[idx] + 0.587 * balanced[idx + 1] + 0.114 * balanced[idx + 2];

            const topIdx = ((y - 1) * w + x) * 4;
            const botIdx = ((y + 1) * w + x) * 4;
            const leftIdx = (y * w + (x - 1)) * 4;
            const rightIdx = (y * w + (x + 1)) * 4;

            const neighborsAvg = (
                (0.299 * balanced[topIdx] + 0.587 * balanced[topIdx + 1] + 0.114 * balanced[topIdx + 2]) +
                (0.299 * balanced[botIdx] + 0.587 * balanced[botIdx + 1] + 0.114 * balanced[botIdx + 2]) +
                (0.299 * balanced[leftIdx] + 0.587 * balanced[leftIdx + 1] + 0.114 * balanced[leftIdx + 2]) +
                (0.299 * balanced[rightIdx] + 0.587 * balanced[rightIdx + 1] + 0.114 * balanced[rightIdx + 2])
            ) * 0.25;

            const delta = (centerLuma - neighborsAvg) * sharpAmount;
            d[idx] = Math.max(0, Math.min(255, balanced[idx] + delta));
            d[idx + 1] = Math.max(0, Math.min(255, balanced[idx + 1] + delta));
            d[idx + 2] = Math.max(0, Math.min(255, balanced[idx + 2] + delta));
        }
    }

    ctx.putImageData(imgData, 0, 0);
}

/**
 * Procesa cualquier foto subida o capturada:
 * 1) Detecta las 4 esquinas negras.
 * 2) Auto-detecta si la hoja impresa es Formato Completo o Simplificado.
 * 3) Endereza la perspectiva y califica.
 */
async function processRawPhotoThroughHomography(rawCanvas) {
    const ex = appState.activeExam;
    appState.scanner.rawPhotoCanvas = rawCanvas;

    let matchedExam = ex;
    let qrForcedMinimal = null;

    try {
        await loadScriptOnce('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', 'jsQR');
        const rCtx = rawCanvas.getContext('2d');
        const rImg = rCtx.getImageData(0, 0, rawCanvas.width, rawCanvas.height);
        const qrCode = window.jsQR(rImg.data, rImg.width, rImg.height, { inversionAttempts: 'attemptBoth' });
        if (qrCode && typeof qrCode.data === 'string' && qrCode.data.startsWith('UPG|')) {
            const [, qrExamId, qrStyle] = qrCode.data.split('|');
            const foundEx = appState.exams.find(item => item.id === qrExamId);
            if (foundEx && foundEx.id !== appState.activeExam?.id) {
                appState.activeExam = JSON.parse(JSON.stringify(foundEx));
                localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM_ID, foundEx.id);
                populateExamFormInputs();
                renderAnswerKeyGrid();
                matchedExam = appState.activeExam;
            }
            if (qrStyle === 'minimal') qrForcedMinimal = true;
            else if (qrStyle === 'full') qrForcedMinimal = false;
        }
    } catch (_) {}

    let corners = detectFiducialCornersInPhoto(rawCanvas);
    if (!corners) {
        // Si la foto recortó alguna esquina negra, usar margen del 5% por defecto
        corners = {
            tl: { x: rawCanvas.width * 0.05, y: rawCanvas.height * 0.04 },
            tr: { x: rawCanvas.width * 0.95, y: rawCanvas.height * 0.04 },
            bl: { x: rawCanvas.width * 0.05, y: rawCanvas.height * 0.96 },
            br: { x: rawCanvas.width * 0.95, y: rawCanvas.height * 0.96 }
        };
    }
    appState.scanner.fiducialCorners = corners;

    const detectedW = Math.hypot(corners.tr.x - corners.tl.x, corners.tr.y - corners.tl.y);
    const detectedH = Math.hypot(corners.bl.x - corners.tl.x, corners.bl.y - corners.tl.y);
    const isCardLandscape = detectedW > detectedH * 1.08;

    const destW = isCardLandscape ? 920 : 700;
    const destH = isCardLandscape ? 700 : 920;

    const scannerCanvas = document.getElementById('omrScannerCanvas');
    if (scannerCanvas) {
        scannerCanvas.width = destW;
        scannerCanvas.height = destH;
    }

    // Probar ambos formatos (Completo vs Simplificado) y elegir automáticamente el que mejor calza con los círculos impresos
    const warpedFull = warpSheetPerspectiveToCanonical(rawCanvas, corners, destW, destH, false);
    const warpedMin = warpSheetPerspectiveToCanonical(rawCanvas, corners, destW, destH, true);

    enhanceSheetContrast(warpedFull);
    enhanceSheetContrast(warpedMin);

    const scoreFull = measureSheetFormatConfidence(warpedFull, matchedExam, false);
    const scoreMin = measureSheetFormatConfidence(warpedMin, matchedExam, true);

    const isMinimalDetected = qrForcedMinimal !== null ? qrForcedMinimal : (scoreMin > scoreFull * 1.04);
    appState.scanner.detectedSheetMinimal = isMinimalDetected;
    appState.scanner.lastImageSource = isMinimalDetected ? warpedMin : warpedFull;

    const statusBadge = document.getElementById('scanStatusBadge');
    if (statusBadge) {
        statusBadge.textContent = isMinimalDetected
            ? t('liveSheetMinimalOk')
            : t('liveSheetFullOk');
    }

    runOMRPixelAnalysis();
    extractStudentNameStripFromAlignedCanvas();
}


let isEditingManualCorners = false;
let draggingCornerKey = null;
let lastPointerCanvasPt = null;

function toggleManualCornerEditor() {
    if (!appState.scanner.rawPhotoCanvas) return;
    isEditingManualCorners = !isEditingManualCorners;

    const btnApply = document.getElementById('btnApplyManualCorners');
    const btnEdit = document.getElementById('uiBtnEditCorners');
    if (btnApply) btnApply.classList.toggle('hidden', !isEditingManualCorners);
    if (btnEdit) {
        btnEdit.textContent = isEditingManualCorners
            ? (appState.lang === 'en' ? 'Cancel' : 'Cancelar')
            : (appState.lang === 'en' ? 'Adjust 4 Corners' : 'Ajustar 4 Esquinas');
    }

    if (isEditingManualCorners) {
        initManualCornerCanvasEvents();
        renderManualCornerEditorCanvas();
    } else {
        lastPointerCanvasPt = null;
        runOMRPixelAnalysis();
    }
}

function drawCornerLoupe(ctx, rawCanvas, focusPt, canvasW, canvasH) {
    if (!focusPt) return;
    const loupeR = Math.max(48, Math.round(canvasW * 0.095));
    const zoom = 2.5;
    const srcSpan = (loupeR * 2) / zoom;

    const margin = loupeR + 12;
    let lx = focusPt.x < canvasW * 0.5 ? canvasW - margin : margin;
    let ly = focusPt.y < canvasH * 0.35 ? canvasH - margin : margin;

    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.clip();

    const sx = focusPt.x - srcSpan / 2;
    const sy = focusPt.y - srcSpan / 2;
    ctx.drawImage(rawCanvas, sx, sy, srcSpan, srcSpan, lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2);

    // Mira central en la lupa para ubicar el cuadro negro exacto
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 14, ly);
    ctx.lineTo(lx + 14, ly);
    ctx.moveTo(lx, ly - 14);
    ctx.lineTo(lx, ly + 14);
    ctx.stroke();

    ctx.restore();

    ctx.beginPath();
    ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
}

function renderManualCornerEditorCanvas() {
    const canvas = document.getElementById('omrScannerCanvas');
    const raw = appState.scanner.rawPhotoCanvas;
    const corners = appState.scanner.fiducialCorners;
    if (!canvas || !raw || !corners) return;

    canvas.width = raw.width;
    canvas.height = raw.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(raw, 0, 0);

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.moveTo(corners.tl.x, corners.tl.y);
    ctx.lineTo(corners.bl.x, corners.bl.y);
    ctx.lineTo(corners.br.x, corners.br.y);
    ctx.lineTo(corners.tr.x, corners.tr.y);
    ctx.closePath();
    ctx.fill('evenodd');
    ctx.restore();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = Math.max(3, Math.round(canvas.width * 0.004));
    ctx.beginPath();
    ctx.moveTo(corners.tl.x, corners.tl.y);
    ctx.lineTo(corners.tr.x, corners.tr.y);
    ctx.lineTo(corners.br.x, corners.br.y);
    ctx.lineTo(corners.bl.x, corners.bl.y);
    ctx.closePath();
    ctx.stroke();

    const handleR = Math.max(14, Math.round(canvas.width * 0.022));
    ['tl', 'tr', 'bl', 'br'].forEach(key => {
        const pt = corners[key];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, handleR, 0, Math.PI * 2);
        ctx.fillStyle = draggingCornerKey === key ? '#f59e0b' : '#10b981';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
    });

    if (draggingCornerKey && lastPointerCanvasPt) {
        drawCornerLoupe(ctx, raw, lastPointerCanvasPt, canvas.width, canvas.height);
    }
}

function getCanvasPointerCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
    };
}

function initManualCornerCanvasEvents() {
    const canvas = document.getElementById('omrScannerCanvas');
    if (!canvas || canvas.dataset.cornerEventsBound === '1') return;
    canvas.dataset.cornerEventsBound = '1';
    canvas.style.touchAction = 'none';

    const onDown = (clientX, clientY) => {
        if (!isEditingManualCorners || !appState.scanner.fiducialCorners) return;
        const pt = getCanvasPointerCoords(canvas, clientX, clientY);
        const corners = appState.scanner.fiducialCorners;
        const hitRadius = Math.max(40, canvas.width * 0.08);

        let closestKey = null;
        let minDist = Infinity;
        ['tl', 'tr', 'bl', 'br'].forEach(k => {
            const d = Math.hypot(corners[k].x - pt.x, corners[k].y - pt.y);
            if (d < hitRadius && d < minDist) {
                minDist = d;
                closestKey = k;
            }
        });
        draggingCornerKey = closestKey;
        lastPointerCanvasPt = closestKey ? pt : null;
        if (draggingCornerKey) renderManualCornerEditorCanvas();
    };

    const onMove = (clientX, clientY) => {
        if (!isEditingManualCorners || !draggingCornerKey || !appState.scanner.fiducialCorners) return;
        const pt = getCanvasPointerCoords(canvas, clientX, clientY);
        const clamped = {
            x: Math.max(0, Math.min(canvas.width, pt.x)),
            y: Math.max(0, Math.min(canvas.height, pt.y))
        };
        appState.scanner.fiducialCorners[draggingCornerKey] = clamped;
        lastPointerCanvasPt = clamped;
        renderManualCornerEditorCanvas();
    };

    const onUp = () => {
        if (!draggingCornerKey) return;
        draggingCornerKey = null;
        lastPointerCanvasPt = null;
        renderManualCornerEditorCanvas();
    };

    canvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onUp);

    canvas.addEventListener('touchstart', e => {
        if (!isEditingManualCorners) return;
        const t0 = e.touches[0];
        if (t0) {
            e.preventDefault();
            onDown(t0.clientX, t0.clientY);
        }
    }, { passive: false });

    canvas.addEventListener('touchmove', e => {
        if (!isEditingManualCorners || !draggingCornerKey) return;
        const t0 = e.touches[0];
        if (t0) {
            e.preventDefault();
            onMove(t0.clientX, t0.clientY);
        }
    }, { passive: false });

    canvas.addEventListener('touchend', onUp);
}

function applyManualCornersAndRescan() {
    const raw = appState.scanner.rawPhotoCanvas;
    const corners = appState.scanner.fiducialCorners;
    const ex = appState.activeExam;
    if (!raw || !corners || !ex) return;

    isEditingManualCorners = false;
    draggingCornerKey = null;
    lastPointerCanvasPt = null;
    document.getElementById('btnApplyManualCorners')?.classList.add('hidden');
    const btnEdit = document.getElementById('uiBtnEditCorners');
    if (btnEdit) btnEdit.textContent = appState.lang === 'en' ? 'Adjust 4 Corners' : 'Ajustar 4 Esquinas';

    const detectedW = Math.hypot(corners.tr.x - corners.tl.x, corners.tr.y - corners.tl.y);
    const detectedH = Math.hypot(corners.bl.x - corners.tl.x, corners.bl.y - corners.tl.y);
    const isCardLandscape = detectedW > detectedH * 1.08;

    const destW = isCardLandscape ? 920 : 700;
    const destH = isCardLandscape ? 700 : 920;

    const scannerCanvas = document.getElementById('omrScannerCanvas');
    if (scannerCanvas) {
        scannerCanvas.width = destW;
        scannerCanvas.height = destH;
    }

    const warpedFull = warpSheetPerspectiveToCanonical(raw, corners, destW, destH, false);
    const warpedMin = warpSheetPerspectiveToCanonical(raw, corners, destW, destH, true);

    const scoreFull = measureSheetFormatConfidence(warpedFull, ex, false);
    const scoreMin = measureSheetFormatConfidence(warpedMin, ex, true);

    const isMinimalDetected = scoreMin > scoreFull * 1.04;
    appState.scanner.detectedSheetMinimal = isMinimalDetected;
    appState.scanner.lastImageSource = isMinimalDetected ? warpedMin : warpedFull;

    runOMRPixelAnalysis();
    extractStudentNameStripFromAlignedCanvas();
    showToast(t('toastScanComplete'), 'fa-check');
}

function updateSensitivityLabel(val) {
    appState.scanner.threshold = parseInt(val, 10) || 38;
    document.getElementById('sensitivityValueLabel').textContent = `${appState.scanner.threshold}%`;
}

function updateBubbleWidthScale(val) {
    appState.scanner.bubbleWidthScale = parseInt(val, 10) || 100;
    const lbl = document.getElementById('bubbleWidthValueLabel');
    if (lbl) lbl.textContent = `${appState.scanner.bubbleWidthScale}%`;
    if (appState.scanner.lastImageSource) {
        runOMRPixelAnalysis();
    }
}

function rescanCurrentCanvasImage() {
    if (!appState.scanner.lastImageSource) return;
    runOMRPixelAnalysis();
}

/**
 * Análisis óptico mejorado: compara la oscuridad relativa de cada burbuja dentro de la misma
 * pregunta (normalización local por fila), por lo que funciona incluso con fotos oscuras o con sombra.
 */
function runOMRPixelAnalysis() {
    const canvas = document.getElementById('omrScannerCanvas');
    const ctx = canvas.getContext('2d');
    const ex = appState.activeExam;
    if (!canvas || !ex || !appState.scanner.lastImageSource) return;

    const isMinimal = Boolean(appState.scanner.detectedSheetMinimal);
    ctx.drawImage(appState.scanner.lastImageSource, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;

    const geom = getOMRBubbleGeometry(ex, canvas.width, canvas.height, isMinimal);
    const sensitivityRatio = appState.scanner.threshold / 100;

    const detected = {};

    for (let q = 1; q <= ex.questionCount; q++) {
        const qLetters = getQuestionLetters(ex, q);
        const darknessByLetter = {};
        let minDark = 1;
        let maxDark = 0;

        qLetters.forEach(letter => {
            const { x, y, r } = geom.coords[q][letter];
            let lumaSum = 0;
            let totalSampled = 0;
            const sampleR = Math.max(4, Math.round(r * 0.72));

            for (let dy = -sampleR; dy <= sampleR; dy++) {
                for (let dx = -sampleR; dx <= sampleR; dx++) {
                    if (dx * dx + dy * dy <= sampleR * sampleR) {
                        const px = Math.round(x + dx);
                        const py = Math.round(y + dy);
                        if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
                            const idx = (py * canvas.width + px) * 4;
                            const luma = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
                            lumaSum += (1 - luma); // 0 = blanco puro, 1 = negro puro
                            totalSampled++;
                        }
                    }
                }
            }
            const avgDark = totalSampled > 0 ? (lumaSum / totalSampled) : 0;
            darknessByLetter[letter] = avgDark;
            if (avgDark < minDark) minDark = avgDark;
            if (avgDark > maxDark) maxDark = avgDark;
        });

        // Una burbuja rellenada destaca claramente sobre las burbujas vacías de esa misma fila
        const relativeDeltaCutoff = Math.max(0.06, sensitivityRatio * 0.32);
        const markedLetters = qLetters.filter(
            l => (darknessByLetter[l] - minDark) >= relativeDeltaCutoff && darknessByLetter[l] >= minDark * 1.18
        );

        if (markedLetters.length === 0) {
            detected[q] = 'BLANK';
        } else if (markedLetters.length === 1) {
            detected[q] = markedLetters[0];
        } else {
            markedLetters.sort((a, b) => darknessByLetter[b] - darknessByLetter[a]);
            if (darknessByLetter[markedLetters[0]] - darknessByLetter[markedLetters[1]] > 0.08) {
                detected[q] = markedLetters[0];
            } else {
                detected[q] = 'DOUBLE';
            }
        }
    }

    appState.scanner.detectedAnswers = detected;
    drawOMRAuditOverlayAndScore();
}

function drawOMRAuditOverlayAndScore() {
    const canvas = document.getElementById('omrScannerCanvas');
    const ctx = canvas.getContext('2d');
    const ex = appState.activeExam;
    if (!canvas || !ex) return;

    const isMinimal = Boolean(appState.scanner.detectedSheetMinimal);

    if (appState.scanner.lastImageSource) {
        ctx.drawImage(appState.scanner.lastImageSource, 0, 0);
    }

    // Dibujar marcadores verdes sobre las 4 esquinas fiduciales alineadas
    const s = Math.min(canvas.width / 560, canvas.height / 720);
    const fSize = Math.round((isMinimal ? 14 : 20) * s);
    const fMargin = Math.round((isMinimal ? 10 : 14) * s);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.strokeRect(fMargin - 2, fMargin - 2, fSize + 4, fSize + 4);
    ctx.strokeRect(canvas.width - fMargin - fSize - 2, fMargin - 2, fSize + 4, fSize + 4);
    ctx.strokeRect(fMargin - 2, canvas.height - fMargin - fSize - 2, fSize + 4, fSize + 4);
    ctx.strokeRect(canvas.width - fMargin - fSize - 2, canvas.height - fMargin - fSize - 2, fSize + 4, fSize + 4);

    const geom = getOMRBubbleGeometry(ex, canvas.width, canvas.height, isMinimal);
    const detected = appState.scanner.detectedAnswers;

    let hits = 0;
    let wrongs = 0;
    let blanks = 0;

    for (let q = 1; q <= ex.questionCount; q++) {
        const studentAns = detected[q] || 'BLANK';
        const correctAns = ex.answers[q];

        if (studentAns === 'BLANK' || studentAns === 'DOUBLE') {
            blanks++;
            const cb = geom.coords[q][correctAns];
            if (cb) {
                ctx.beginPath();
                ctx.arc(cb.x, cb.y, cb.r + 3, 0, Math.PI * 2);
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 2.5;
                ctx.stroke();
            }
        } else if (studentAns === correctAns) {
            hits++;
            const b = geom.coords[q][studentAns];
            if (b) {
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r + 3, 0, Math.PI * 2);
                ctx.strokeStyle = '#10b981';
                ctx.lineWidth = 3.5;
                ctx.stroke();
            }
        } else {
            wrongs++;
            const bWrong = geom.coords[q][studentAns];
            if (bWrong) {
                ctx.beginPath();
                ctx.arc(bWrong.x, bWrong.y, bWrong.r + 3, 0, Math.PI * 2);
                ctx.strokeStyle = '#e11d48';
                ctx.lineWidth = 3.5;
                ctx.stroke();
            }
            const bRight = geom.coords[q][correctAns];
            if (bRight) {
                ctx.beginPath();
                ctx.arc(bRight.x, bRight.y, bRight.r + 3, 0, Math.PI * 2);
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 2.5;
                ctx.stroke();
            }
        }
    }

    const pct = ex.questionCount > 0 ? (hits / ex.questionCount) : 0;
    const rawGrade = ex.minGrade + pct * (ex.maxGrade - ex.minGrade);
    const finalGrade = Math.min(ex.maxGrade, Math.max(ex.minGrade, rawGrade));

    document.getElementById('scannedFinalGrade').textContent = finalGrade.toFixed(2);
    document.getElementById('scannedMaxGradeLabel').textContent = `/ ${ex.maxGrade.toFixed(1)}`;
    document.getElementById('scannedCorrectCount').textContent = hits;
    document.getElementById('scannedWrongCount').textContent = wrongs;
    document.getElementById('scannedBlankCount').textContent = blanks;
    document.getElementById('scannedPercentText').textContent = `${Math.round(pct * 100)}%`;

    renderScannedAuditList();
}

function renderScannedAuditList() {
    const ex = appState.activeExam;
    const listEl = document.getElementById('scannedAuditList');
    if (!listEl || !ex) return;

    const maxOpt = getMaxOptionsInExam(ex);
    listEl.classList.toggle('has-wide-options', maxOpt > 5);

    let html = '';

    for (let q = 1; q <= ex.questionCount; q++) {
        const qLetters = getQuestionLetters(ex, q);
        const isWide = qLetters.length > 5;
        const studentAns = appState.scanner.detectedAnswers[q] || 'BLANK';
        const correctAns = ex.answers[q];
        const statusCls = studentAns === correctAns
            ? 'is-correct'
            : ((studentAns === 'BLANK' || studentAns === 'DOUBLE') ? 'is-blank' : 'is-wrong');

        const miniBubbles = qLetters.map(l => {
            const isMarked = studentAns === l ? 'selected' : '';
            return `<button type="button" class="bubble-btn ${isMarked}" style="width:22px;height:22px;font-size:0.65rem;" onclick="overrideScannedQuestion(${q}, '${l}')">${l}</button>`;
        }).join('');

        html += `
            <div class="audit-item ${statusCls} ${isWide ? 'is-wide-options' : ''}">
                <span class="font-mono"><strong>${String(q).padStart(2, '0')}</strong> (${t('auditKeyLabel')}: ${correctAns})</span>
                <div class="key-bubbles-group">${miniBubbles}</div>
            </div>
        `;
    }
    listEl.innerHTML = html;
}

function overrideScannedQuestion(qNum, newLetter) {
    const current = appState.scanner.detectedAnswers[qNum];
    appState.scanner.detectedAnswers[qNum] = current === newLetter ? 'BLANK' : newLetter;
    drawOMRAuditOverlayAndScore();
}

/**
 * Extrae el recorte visual de la zona donde el estudiante escribió su nombre
 * para mostrarlo encima del input y permitir OCR con 1 clic.
 */
function extractStudentNameStripFromAlignedCanvas() {
    const src = appState.scanner.lastImageSource;
    const cropBox = document.getElementById('studentNameCropBox');
    const cropCanvas = document.getElementById('studentNameCropCanvas');
    if (!src || !cropBox || !cropCanvas) return;

    const isMinimal = Boolean(appState.scanner.detectedSheetMinimal);
    const W = src.width;
    const H = src.height;
    const s = Math.min(W / 560, H / 720);
    const geom = getOMRBubbleGeometry(appState.activeExam || { questionCount: 20, optionsCount: 4 }, W, H, isMinimal);
    const mx = geom.marginX;
    const innerW = W - mx * 2;

    let sx;
    let sy;
    let sw;
    let sh;

    if (isMinimal) {
        const fSize = Math.round(15 * s);
        const fMargin = Math.round(10 * s);
        const headerY = fMargin + fSize + Math.round(13 * s);
        const sepY = headerY + Math.round(6 * s);
        const nameY = Math.max(sepY + Math.round(22 * s), Math.round(geom.startY - 12 * s));
        const gradeBlockW = Math.round(86 * s);

        sx = Math.max(2, Math.round(mx - 4 * s));
        sy = Math.max(2, Math.round(sepY + 2 * s));
        sw = Math.max(90, Math.round(innerW - gradeBlockW - 8 * s));
        sh = Math.max(24, Math.round((nameY + 10 * s) - sy));
    } else {
        const boxTop = Math.round(34 * s);
        const boxH = Math.round(52 * s);
        const stTop = boxTop + boxH + Math.round(8 * s);
        const stH = Math.round(44 * s);
        const padIn = Math.round(10 * s);
        const colGapSt = Math.round(12 * s);
        const usableStW = innerW - padIn * 2 - colGapSt * 2;
        const wCol1 = Math.floor(usableStW * 0.52);

        sx = Math.max(2, Math.round(mx + padIn - 4 * s));
        sy = Math.max(2, Math.round(stTop + 2 * s));
        sw = Math.max(90, Math.round(wCol1 + 12 * s));
        sh = Math.max(24, Math.round(stH - 4 * s));
    }

    sx = Math.max(0, Math.min(W - 1, sx));
    sy = Math.max(0, Math.min(H - 1, sy));
    sw = Math.max(1, Math.min(W - sx, sw));
    sh = Math.max(1, Math.min(H - sy, sh));

    cropBox.classList.remove('hidden');
    const ctx = cropCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cropCanvas.width, cropCanvas.height);

    const fitScale = Math.min(cropCanvas.width / sw, cropCanvas.height / sh);
    const dw = Math.max(1, Math.round(sw * fitScale));
    const dh = Math.max(1, Math.round(sh * fitScale));
    const dx = Math.round((cropCanvas.width - dw) / 2);
    const dy = Math.round((cropCanvas.height - dh) / 2);

    ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
}

async function runHandwritingOcrOnCrop() {
    const cropCanvas = document.getElementById('studentNameCropCanvas');
    const btn = document.getElementById('btnRunNameOcr');
    const nameInput = document.getElementById('scannedStudentName');
    const ex = appState.activeExam;
    if (!cropCanvas || !nameInput || !ex) return;

    const prevHtml = btn ? btn.innerHTML : '';
    if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Leyendo...`;

    try {
        await loadScriptOnce('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', 'Tesseract');

        const ocrCanvas = document.createElement('canvas');
        const scale = 2;
        ocrCanvas.width = cropCanvas.width * scale;
        ocrCanvas.height = cropCanvas.height * scale;
        const oCtx = ocrCanvas.getContext('2d');
        oCtx.fillStyle = '#ffffff';
        oCtx.fillRect(0, 0, ocrCanvas.width, ocrCanvas.height);
        oCtx.drawImage(cropCanvas, 0, 0, ocrCanvas.width, ocrCanvas.height);

        const imgData = oCtx.getImageData(0, 0, ocrCanvas.width, ocrCanvas.height);
        const data = imgData.data;
        const factor = 1.35;
        const intercept = 128 * (1 - factor);

        for (let i = 0; i < data.length; i += 4) {
            const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const softEnhanced = Math.max(0, Math.min(255, luma * factor + intercept));
            data[i] = softEnhanced;
            data[i + 1] = softEnhanced;
            data[i + 2] = softEnhanced;
        }
        oCtx.putImageData(imgData, 0, 0);

        const { data: result } = await window.Tesseract.recognize(ocrCanvas, 'spa');
        const rawText = result?.text || '';
        const confidence = typeof result?.confidence === 'number' ? result.confidence : 0;

        const cleaned = rawText
            .replace(/NOMBRE\s*(COMPLETO)?\s*(DEL)?\s*(ESTUDIANTE)?\s*[:.]?/gi, '')
            .replace(/\bNOMBRE\b\s*[:.]?/gi, '')
            .replace(/\bNOTA\b\s*[:.]?/gi, '')
            .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        const words = cleaned.split(' ').filter(w => w.length >= 2);
        const looksPlausibleName = confidence >= 55 && words.length >= 1 && words.length <= 5 && cleaned.length >= 3;

        if (looksPlausibleName) {
            nameInput.value = cleaned;
            showToast(`Nombre detectado: ${nameInput.value}`, 'fa-user-check');
        } else {
            nameInput.focus();
            showToast('Caligrafía difícil para OCR. Elige de la lista base o escríbelo mirando el recorte.', 'fa-pen');
        }
    } catch (e) {
        showToast('No se pudo cargar el motor OCR.', 'fa-circle-exclamation');
    } finally {
        if (btn) btn.innerHTML = prevHtml;
    }
}

function saveScannedResultToGradebook() {
    let studentName = document.getElementById('scannedStudentName').value.trim();
    if (!studentName) {
        showToast(t('toastStudentRequired'), 'fa-user-pen');
        document.getElementById('scannedStudentName').focus();
        return;
    }

    const ex = appState.activeExam;
    // * // Si el nombre escrito no incluye ya el grado/curso, anexarlo automáticamente (ANTES, ya no)
    // if (ex.course && !studentName.toLowerCase().includes(ex.course.toLowerCase())) {
    //     studentName = `${studentName} - ${ex.course}`;
    // }

    const studentCode = document.getElementById('scannedStudentId').value.trim() || '---';
    const detected = appState.scanner.detectedAnswers;

    let hits = 0;
    for (let q = 1; q <= ex.questionCount; q++) {
        if (detected[q] === ex.answers[q]) hits++;
    }

    const pct = ex.questionCount > 0 ? (hits / ex.questionCount) : 0;
    const finalGrade = ex.minGrade + pct * (ex.maxGrade - ex.minGrade);

    appState.results.unshift({
        id: generateScopedId('res'),
        studentName,
        studentCode,
        examId: ex.id,
        examTitle: ex.title,
        course: ex.course,
        hits,
        totalQuestions: ex.questionCount,
        percentage: Math.round(pct * 100),
        grade: Number(finalGrade.toFixed(2)),
        maxGrade: ex.maxGrade,
        date: new Date().toLocaleString()
    });

    saveResultsToStorage();
    removeMatchedStudentFromRoster(studentName);
    document.getElementById('scannedStudentName').value = '';
    document.getElementById('scannedStudentId').value = '';
    showToast(`${t('toastGradeSaved')}: ${studentName} (${finalGrade.toFixed(2)})`);
}

function capitalizeWord(str) {
    return str.toLowerCase().replace(/(?:^|\s|[-'])\S/g, (char) => char.toUpperCase());
}

function extractNamesFromRawText(rawText, shouldInvert, shouldTitleCase) {
    const lines = rawText.split('\n');
    const foundNames = [];
    const seen = new Set();

    const noiseWords = [
        'FALTA', 'FALTAS', 'PRESENTE', 'NOTAS', 'ESTUDIANTE',
        'CALIFICACIONES', 'ASISTENCIA', 'BUENAS TARDES', 'DOCENTE',
        'GRUPO', 'TECNOLOGÍA'
    ];

    for (let line of lines) {
        let clean = line
            .replace(/["'“”«»]/g, '')
            .replace(/^[\s\-\*•—\t]+/, '')
            .trim();

        if (!clean || clean.includes('@') || /^\d+/.test(clean)) continue;
        if (!clean.includes(',')) continue;

        let upperClean = clean.toUpperCase();
        if (noiseWords.some((noise) => upperClean.includes(noise))) continue;

        let commaIndex = clean.indexOf(',');
        let part1 = clean.substring(0, commaIndex).trim();
        let part2 = clean.substring(commaIndex + 1).trim();

        if (part1.length < 2 || part2.length < 2) continue;

        let lettersOnly = (part1 + part2).replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
        if (lettersOnly.length < 4) continue;

        let upperCount = 0;
        for (let ch of lettersOnly) {
            if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) upperCount++;
        }

        if (upperCount / lettersOnly.length >= 0.8) {
            let finalName = shouldInvert ? `${part2} ${part1}` : `${part1}, ${part2}`;
            if (shouldTitleCase) {
                finalName = capitalizeWord(finalName);
            }
            if (!seen.has(finalName)) {
                seen.add(finalName);
                foundNames.push(finalName);
            }
        }
    }

    return foundNames;
}

function openRosterImporterModal() {
    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay no-print';
    overlay.innerHTML = `
        <div class="upar-modal-box" style="max-width:520px; width:95%; text-align:left;">
            <h3 style="text-align:center;"><i class="fa-solid fa-users text-indigo"></i> Plantilla Base de Estudiantes</h3>
            <p style="font-size:0.78rem; margin-bottom:0.65rem;">
                Pega aquí el texto copiado de la plataforma (con comas, notas, faltas o correos). Se limpiará automáticamente y quedará listo para elegir en el escáner.
            </p>
            <div style="display:flex; justify-content:flex-end; margin-bottom:0.35rem;">
                <button type="button" class="btn-mini-danger" id="btnClearRosterTextarea" title="Borrar el contenido actual del cuadro de texto">
                    <i class="fa-regular fa-trash-can"></i> Vaciar campo
                </button>
            </div>
            <textarea id="rosterRawTextarea" rows="7" placeholder="APELLIDOS, NOMBRES..." style="width:100%; background:var(--card-inner); color:var(--text); border:1px solid var(--border); border-radius:0.7rem; padding:0.6rem; font-size:0.8rem; margin-bottom:0.65rem;">${studentRoster.join('\n')}</textarea>
            <label class="inline-switch" style="display:flex; margin-bottom:0.4rem;">
                <input type="checkbox" id="rosterInvertChk">
                <span>Invertir a orden natural ("Nombres Apellidos")</span>
            </label>
            <label class="inline-switch" style="display:flex; margin-bottom:0.75rem;">
                <input type="checkbox" id="rosterTitleChk" checked>
                <span>Convertir a tipo Título</span>
            </label>
            <div id="rosterModalMsg" class="text-muted-xs" style="min-height:1.1rem; margin-bottom:0.65rem;"></div>
            <div class="upar-modal-actions">
                <button type="button" class="btn-utility" id="btnCancelRosterModal">${t('btnImportCancel')}</button>
                <button type="button" class="btn-primary-md" id="btnSaveRosterModal">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Limpiar y Guardar Lista
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const ta = overlay.querySelector('#rosterRawTextarea');
    const msgEl = overlay.querySelector('#rosterModalMsg');

    overlay.querySelector('#btnClearRosterTextarea').onclick = () => {
        ta.value = '';
        if (msgEl) msgEl.textContent = '';
        ta.focus();
    };

    overlay.querySelector('#btnCancelRosterModal').onclick = () => overlay.remove();
    overlay.querySelector('#btnSaveRosterModal').onclick = () => {
        const rawVal = ta.value.trim();
        if (!rawVal) {
            saveStudentRoster([]);
            overlay.remove();
            showToast('Plantilla base vaciada', 'fa-trash-can');
            return;
        }

        const invert = overlay.querySelector('#rosterInvertChk').checked;
        const titleCase = overlay.querySelector('#rosterTitleChk').checked;
        const cleaned = extractNamesFromRawText(rawVal, invert, titleCase);

        if (cleaned.length > 0) {
            saveStudentRoster(cleaned);
            overlay.remove();
            showToast(`${cleaned.length} estudiantes limpios guardados en la plantilla base`);
        } else {
            // Si el usuario pegó una lista ya limpia por líneas sin comas, la conserva limpia línea a línea
            const fallbackLines = rawVal.split('\n').map(l => l.trim()).filter(Boolean);
            if (fallbackLines.length > 0) {
                saveStudentRoster(fallbackLines);
                overlay.remove();
                showToast(`${fallbackLines.length} nombres guardados en la plantilla base`);
            } else {
                msgEl.textContent = 'No se detectaron nombres válidos.';
            }
        }
    };
}

/* --------------------------------------------------------------------------
   5. PLANILLA DE CALIFICACIONES, EXPORTACIÓN CSV E IMPORTACIÓN JSON CON ELECCIÓN
   -------------------------------------------------------------------------- */
   //FUNCION NUEVA getResultExamDisplayLabel, renderGradebookTable y clearGradebookForCurrentExam se modificaron para usar la nueva funcion//
function getResultExamDisplayLabel(r) {
    if (!r) return '';
    const title = r.examTitle || '';
    const course = r.course || '';
    if (course && !title.toLowerCase().includes(course.toLowerCase())) {
        return `${title} (${course})`;
    }
    return title;
}

let gradebookSort = { key: 'date', dir: 'desc' }; // 'studentName' | 'studentCode' | 'exam' | 'hits' | 'percentage' | 'grade' | 'date'

function toggleGradebookSort(key) {
    if (gradebookSort.key === key) {
        gradebookSort.dir = gradebookSort.dir === 'asc' ? 'desc' : 'asc';
    } else {
        gradebookSort.key = key;
        gradebookSort.dir = (key === 'grade' || key === 'hits' || key === 'percentage') ? 'desc' : 'asc';
    }
    renderGradebookTable();
}

function renderGradebookTable() {
    const filterSel = document.getElementById('resultsExamFilter');
    const searchVal = (document.getElementById('resultsStudentSearch')?.value || '').trim().toLowerCase();
    const tbody = document.getElementById('gradebookTableBody');
    if (!filterSel || !tbody) return;

    const currentFilter = filterSel.value || 'all';
    const uniqueExamLabels = [...new Set(appState.results.map(r => getResultExamDisplayLabel(r)))];
    filterSel.innerHTML = `<option value="all">${t('filterAllExams')} (${appState.results.length})</option>` +
        uniqueExamLabels.map(label => `<option value="${label}" ${label === currentFilter ? 'selected' : ''}>${label}</option>`).join('');

    const tableEl = tbody.closest('table');
    const thead = tableEl?.querySelector('thead');
    if (thead) {
        const sortIcon = (k) => gradebookSort.key === k
            ? (gradebookSort.dir === 'asc' ? ' ▲' : ' ▼')
            : ' ⇅';

        thead.innerHTML = `
            <tr>
                <th>#</th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('studentName')">${t('thResStudent')}<span>${sortIcon('studentName')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('studentCode')">${t('thResCode')}<span>${sortIcon('studentCode')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('exam')">${t('thResExam')}<span>${sortIcon('exam')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('hits')">${t('thResHits')}<span>${sortIcon('hits')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('percentage')">${t('thResPct')}<span>${sortIcon('percentage')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('grade')">${t('thResGrade')}<span>${sortIcon('grade')}</span></button></th>
                <th><button type="button" class="btn-mini" onclick="toggleGradebookSort('date')">${t('thResDate')}<span>${sortIcon('date')}</span></button></th>
                <th>${appState.lang === 'en' ? 'Action' : 'Acción'}</th>
            </tr>
        `;
    }

    const filtered = appState.results
        .filter(r => currentFilter === 'all' || getResultExamDisplayLabel(r) === currentFilter)
        .filter(r => !searchVal || String(r.studentName || '').toLowerCase().includes(searchVal) || String(r.studentCode || '').toLowerCase().includes(searchVal))
        .sort((a, b) => {
            const k = gradebookSort.key;
            const dir = gradebookSort.dir === 'asc' ? 1 : -1;
            if (k === 'grade' || k === 'hits' || k === 'percentage') {
                return ((Number(a[k]) || 0) - (Number(b[k]) || 0)) * dir;
            }
            if (k === 'exam') {
                return getResultExamDisplayLabel(a).localeCompare(getResultExamDisplayLabel(b), undefined, { sensitivity: 'base' }) * dir;
            }
            return String(a[k] || '').localeCompare(String(b[k] || ''), undefined, { sensitivity: 'base' }) * dir;
        });

    const minPassPct = Math.round(getGlobalPassingRatio() * 100);
    updatePassingLabelsUI(minPassPct);

    const totalEval = filtered.length;
    const avgGrade = totalEval > 0 ? (filtered.reduce((acc, r) => acc + r.grade, 0) / totalEval) : 0;
    const passCount = filtered.filter(r => r.percentage >= minPassPct).length;
    const passRate = totalEval > 0 ? Math.round((passCount / totalEval) * 100) : 0;
    const bestGrade = totalEval > 0 ? Math.max(...filtered.map(r => r.grade)) : 0;

    document.getElementById('kpiTotalEvaluated').textContent = totalEval;
    document.getElementById('kpiAverageGrade').textContent = avgGrade.toFixed(2);
    document.getElementById('kpiPassRate').textContent = `${passRate}%`;
    document.getElementById('kpiHighestGrade').textContent = bestGrade.toFixed(2);

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:2rem; color:var(--text-muted);">${t('emptyGradebook')}</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((r, idx) => {
        const badgeColor = r.percentage >= minPassPct ? 'text-emerald' : 'text-amber';
        const fullExamLabel = getResultExamDisplayLabel(r);
        return `
            <tr>
                <td class="font-mono">${idx + 1}</td>
                <td><strong>${r.studentName}</strong></td>
                <td class="font-mono">${r.studentCode}</td>
                <td><span class="badge-soft">${fullExamLabel}</span></td>
                <td class="font-mono">${r.hits} / ${r.totalQuestions}</td>
                <td class="font-mono">${r.percentage}%</td>
                <td class="font-mono ${badgeColor}"><strong>${r.grade.toFixed(2)}</strong> <span style="font-size:0.7rem;color:var(--text-muted);">/ ${r.maxGrade}</span></td>
                <td style="font-size:0.74rem; color:var(--text-muted);">${r.date}</td>
                <td>
                    <button class="btn-mini-danger" onclick="deleteSingleResult('${r.id}')"><i class="fa-regular fa-trash-can"></i></button>
                </td>
            </tr>
        `;
    }).join('');
}

function clearGradebookForCurrentExam() {
    if (appState.results.length === 0) return;

    const filterSel = document.getElementById('resultsExamFilter');
    const selectedExamLabel = filterSel ? filterSel.value : 'all';
    const isAllSelected = !selectedExamLabel || selectedExamLabel === 'all';

    const targetRecords = isAllSelected
        ? appState.results
        : appState.results.filter(r => getResultExamDisplayLabel(r) === selectedExamLabel);

    if (targetRecords.length === 0) return;

    const titleText = isAllSelected
        ? t('modalClearAllTitle')
        : t('modalClearExamTitle');

    const descHtml = isAllSelected
        ? t('modalClearAllDesc')(targetRecords.length)
        : t('modalClearExamDesc')(selectedExamLabel, targetRecords.length);

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay';
    overlay.innerHTML = `
        <div class="upar-modal-box">
            <h3><i class="fa-solid fa-triangle-exclamation text-amber"></i> ${titleText}</h3>
            <p>${descHtml}</p>
            <div class="upar-modal-actions">
                <button type="button" class="btn-utility" id="btnCancelClearGrades">
                    ${t('btnImportCancel')}
                </button>
                <button type="button" class="btn-danger-sm" id="btnAcceptClearGrades">
                    <i class="fa-regular fa-trash-can"></i> ${t('btnConfirmClearGrades')}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#btnCancelClearGrades').onclick = () => {
        overlay.remove();
    };

    overlay.querySelector('#btnAcceptClearGrades').onclick = () => {
        overlay.remove();
        if (isAllSelected) {
            appState.results = [];
            showToast(t('toastClearedAllGrades'), 'fa-trash-can');
        } else {
            appState.results = appState.results.filter(r => getResultExamDisplayLabel(r) !== selectedExamLabel);
            showToast(t('toastClearedExamGrades')(selectedExamLabel), 'fa-trash-can');
        }
        saveResultsToStorage();
        renderGradebookTable();
    };
}

function deleteSingleResult(resId) {
    const record = appState.results.find(r => r.id === resId);
    if (!record) return;

    const isEn = appState.lang === 'en';
    const titleText = isEn ? 'Delete student grade record?' : '¿Eliminar calificación del estudiante?';
    const safeStudent = String(record.studentName || '').replace(/</g, '<').replace(/>/g, '>');
    const safeExam = String(record.examTitle || '').replace(/</g, '<').replace(/>/g, '>');
    const gradeStr = `${Number(record.grade || 0).toFixed(2)} / ${record.maxGrade}`;

    const descHtml = isEn
        ? `You are about to remove the grade record for <strong>${safeStudent}</strong> in <strong>${safeExam}</strong> (<strong>${gradeStr}</strong>).`
        : `Se eliminará el registro de <strong>${safeStudent}</strong> en <strong>${safeExam}</strong> (nota: <strong>${gradeStr}</strong>).`;

    const confirmBtnText = isEn ? 'Yes, delete record' : 'Sí, eliminar registro';
    const toastMsg = isEn
        ? `Grade record deleted for ${safeStudent}`
        : `Calificación eliminada para ${safeStudent}`;

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay';
    overlay.innerHTML = `
        <div class="upar-modal-box">
            <h3><i class="fa-solid fa-triangle-exclamation text-amber"></i> ${titleText}</h3>
            <p>${descHtml}</p>
            <div class="upar-modal-actions">
                <button type="button" class="btn-utility" id="btnCancelDeleteSingleResult">
                    ${t('btnImportCancel')}
                </button>
                <button type="button" class="btn-danger-sm" id="btnConfirmDeleteSingleResult">
                    <i class="fa-regular fa-trash-can"></i> ${confirmBtnText}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#btnCancelDeleteSingleResult').onclick = () => {
        overlay.remove();
    };

    overlay.querySelector('#btnConfirmDeleteSingleResult').onclick = () => {
        overlay.remove();
        appState.results = appState.results.filter(r => r.id !== resId);
        saveResultsToStorage();
        renderGradebookTable();
        showToast(toastMsg, 'fa-trash-can');
    };
}

function exportGradebookCSV() {
    if (appState.results.length === 0) {
        showToast('No hay calificaciones registradas para exportar', 'fa-circle-exclamation');
        return;
    }

    const rawSep = document.getElementById('csvDelimiterSelect')?.value || ';';
    const delimiter = rawSep === 'tab' ? '\t' : rawSep;

    const headers = ['Estudiante', 'Codigo', 'Examen', 'Curso', 'Aciertos', 'Total_Preguntas', 'Porcentaje', 'Nota_Final', 'Nota_Maxima', 'Fecha'];
    const rows = appState.results.map(r => [
        `"${r.studentName.replace(/"/g, '""')}"`,
        `"${r.studentCode.replace(/"/g, '""')}"`,
        `"${r.examTitle.replace(/"/g, '""')}"`,
        `"${r.course.replace(/"/g, '""')}"`,
        r.hits,
        r.totalQuestions,
        `${r.percentage}%`,
        r.grade.toFixed(2),
        r.maxGrade,
        `"${r.date}"`
    ].join(delimiter));

    const csvContent = '\uFEFF' + [headers.join(delimiter), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `calificaciones-upargrade-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
}

function exportAllDataJSON() {
    const bundle = {
        app: 'UparGrade Studio',
        exportedAt: new Date().toISOString(),
        exams: appState.exams,
        results: appState.results
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `respaldo-upargrade.json`;
    a.click();
}

/**
 * Muestra un diálogo para preguntar si desea SUMAR los exámenes importados
 * a los existentes o SOBRESCRIBIR todo
 */
function promptImportModeModal(onChoice) {
    const isEn = appState.lang === 'en';
    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay';
    overlay.innerHTML = `
        <div class="upar-modal-box">
            <h3><i class="fa-solid fa-file-import text-indigo"></i> ${t('modalImportTitle')}</h3>
            <p>${t('modalImportDesc')}</p>
            <div class="upar-modal-actions" style="flex-wrap:wrap; gap:0.5rem;">
                <button type="button" class="btn-primary-md" id="btnModalMerge">
                    <i class="fa-solid fa-layer-group"></i> ${t('btnImportMerge')}
                </button>
                <button type="button" class="btn-utility" id="btnModalOverwriteExamsOnly">
                    <i class="fa-solid fa-file-pen text-indigo"></i> ${isEn ? 'Overwrite exams only (keep grades)' : 'Sobrescribir solo exámenes (conservar notas)'}
                </button>
                <button type="button" class="btn-danger-sm" id="btnModalOverwriteAll">
                    <i class="fa-solid fa-rotate"></i> ${isEn ? 'Overwrite EVERYTHING' : 'Sobrescribir TODO'}
                </button>
                <button type="button" class="btn-utility" id="btnModalCancelImport">
                    ${t('btnImportCancel')}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#btnModalMerge').onclick = () => {
        overlay.remove();
        onChoice('merge');
    };
    overlay.querySelector('#btnModalOverwriteExamsOnly').onclick = () => {
        overlay.remove();
        onChoice('overwrite_exams_only');
    };
    overlay.querySelector('#btnModalOverwriteAll').onclick = () => {
        overlay.remove();
        onChoice('overwrite_all');
    };
    overlay.querySelector('#btnModalCancelImport').onclick = () => {
        overlay.remove();
    };
}

function applyImportedData(data, mode) {
    const incomingExams = Array.isArray(data.exams)
        ? data.exams
        : (Array.isArray(data) ? data : (data.id && data.answers ? [data] : []));
    const incomingResults = (data && !Array.isArray(data) && Array.isArray(data.results))
        ? data.results
        : [];

    if (mode === 'overwrite_all' || mode === 'overwrite') {
        if (incomingExams.length > 0) {
            appState.exams = incomingExams;
            appState.activeExam = JSON.parse(JSON.stringify(appState.exams[0]));
        }
        appState.results = incomingResults;
        showToast(t('toastImportOverwritten'));
    } else if (mode === 'overwrite_exams_only') {
        if (incomingExams.length > 0) {
            appState.exams = incomingExams;
            appState.activeExam = JSON.parse(JSON.stringify(appState.exams[0]));
        }
        // Se conservan appState.results intactos aunque el examen se haya sobreescrito
        showToast(
            appState.lang === 'en'
                ? 'Exams overwritten; existing grades preserved'
                : 'Exámenes sobreescritos; calificaciones conservadas'
        );
    } else {
        // Modo SUMAR (Merge): conserva los actuales y agrega/actualiza los del JSON sin borrar nada
        incomingExams.forEach(incEx => {
            if (!incEx || !incEx.title) return;
            const existsIdx = appState.exams.findIndex(
                e => e.id === incEx.id || e.title.toLowerCase() === incEx.title.toLowerCase()
            );
            if (existsIdx >= 0) {
                if (appState.exams[existsIdx].id === incEx.id) {
                    appState.exams[existsIdx] = incEx;
                } else {
                    appState.exams.unshift({
                        ...incEx,
                        id: 'exam_' + Date.now() + '_' + Math.floor(Math.random() * 1000)
                    });
                }
            } else {
                appState.exams.unshift(incEx);
            }
        });

        incomingResults.forEach(incRes => {
            if (!incRes) return;
            const normalizedRes = {
                ...incRes,
                id: incRes.id || generateScopedId('res')
            };
            const already = appState.results.some(r =>
                r.id === normalizedRes.id ||
                (
                    String(r.studentName || '').trim().toLowerCase() === String(normalizedRes.studentName || '').trim().toLowerCase() &&
                    String(r.examId || '') === String(normalizedRes.examId || '') &&
                    String(r.date || '') === String(normalizedRes.date || '') &&
                    Number(r.grade) === Number(normalizedRes.grade)
                )
            );
            if (!already) {
                appState.results.push(normalizedRes);
            }
        });

        if (incomingExams.length > 0) {
            appState.activeExam = JSON.parse(JSON.stringify(incomingExams[0]));
        }
        showToast(t('toastImportMerged'));
    }

    saveExamsToStorage();
    saveResultsToStorage();
    populateExamFormInputs();
    renderAnswerKeyGrid();
    renderSavedExamsList();
    renderPrintableSheets();
    renderGradebookTable();
}

function handleImportJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (appState.exams.length > 0 || appState.results.length > 0) {
                promptImportModeModal((chosenMode) => {
                    applyImportedData(data, chosenMode);
                });
            } else {
                applyImportedData(data, 'overwrite');
            }
        } catch (err) {
            showToast('Archivo JSON inválido', 'fa-circle-exclamation');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}


/* --------------------------------------------------------------------------
   5.1 CENTRO DE SINCRONIZACIÓN QR BIDIRECCIONAL (PC ↔ CELULAR, 4G/WIFI & CÁMARA NATIVA)
   -------------------------------------------------------------------------- */
let qrActiveStream = null;
let qrActiveLoopId = null;
let qrActivePeer = null;

const PEER_ICE_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:cloudflare.com:3478' }
    ]
};

function loadScriptOnce(url, globalName) {
    if (window[globalName]) return Promise.resolve(window[globalName]);
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = () => resolve(window[globalName]);
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

function ensureQrLibs(needPeer = false) {
    const promises = [
        loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', 'qrcode'),
        loadScriptOnce('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', 'jsQR')
    ];
    if (needPeer) {
        promises.push(loadScriptOnce('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', 'Peer'));
    }
    return Promise.all(promises);
}

function cleanupQrSyncResources() {
    if (qrActiveLoopId) {
        cancelAnimationFrame(qrActiveLoopId);
        qrActiveLoopId = null;
    }
    if (qrActiveStream) {
        qrActiveStream.getTracks().forEach(tr => tr.stop());
        qrActiveStream = null;
    }
    if (qrActivePeer) {
        try { qrActivePeer.destroy(); } catch (_) {}
        qrActivePeer = null;
    }
}

function drawQrTextToElement(containerEl, textData) {
    const qr = window.qrcode(0, 'L');
    qr.addData(textData);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const cellSize = Math.max(3, Math.min(7, Math.floor(240 / moduleCount)));
    const margin = cellSize * 2;
    const size = moduleCount * cellSize + margin * 2;

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0f172a';

    for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
            if (qr.isDark(r, c)) {
                ctx.fillRect(margin + c * cellSize, margin + r * cellSize, cellSize, cellSize);
            }
        }
    }
    containerEl.innerHTML = '';
    containerEl.appendChild(canvas);
}

function getCurrentBundleForSync() {
    syncCurrentExamMeta();
    return {
        app: 'UparGrade Studio',
        exportedAt: new Date().toISOString(),
        exams: appState.exams,
        results: appState.results
    };
}

/**
 * Empaqueta los exámenes en Base64 URL-safe para que quepan directo en el link del QR
 */
function buildDirectQrDataParam() {
    syncCurrentExamMeta();
    const targetExams = appState.exams.length > 0 ? appState.exams : [appState.activeExam];
    const compactExams = targetExams.map(ex => {
        let ansStr = '';
        for (let i = 1; i <= ex.questionCount; i++) ansStr += (ex.answers[i] || 'A');
        const row = [
            ex.id, ex.title, ex.course, ex.questionCount,
            ex.optionsCount, ex.maxGrade, ex.minGrade, ansStr,
            ex.updatedAt || new Date().toISOString().slice(0, 10)
        ];
        const qOptStr = encodeQuestionOptionsCompact(ex);
        if (qOptStr) row.push(qOptStr);
        return row;
    });
    const jsonStr = JSON.stringify({ v: 1, e: compactExams });
    return btoa(unescape(encodeURIComponent(jsonStr)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

function decodeDirectQrDataParam(b64Param) {
    let b64 = b64Param.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const parsed = JSON.parse(decodeURIComponent(escape(atob(b64))));
    if (parsed && parsed.v === 1 && Array.isArray(parsed.e)) {
        const restoredExams = parsed.e.map(arr => {
            const [id, title, course, qCount, optCount, maxG, minG, ansStr, updatedAt, qOptStr] = arr;
            const answers = {};
            for (let i = 0; i < qCount; i++) answers[i + 1] = ansStr[i] || 'A';
            const restored = {
                id: id || ('exam_' + Date.now()),
                title: title || 'Examen QR',
                course: course || 'General',
                questionCount: Number(qCount) || 20,
                optionsCount: clampOptionsCount(optCount, 4),
                maxGrade: Number(maxG) ?? 10,
                minGrade: Number(minG) ?? 0,
                answers,
                updatedAt: updatedAt || new Date().toISOString().slice(0, 10)
            };
            const decodedQOpts = decodeQuestionOptionsCompact(qOptStr);
            if (decodedQOpts) restored.questionOptions = decodedQOpts;
            return restored;
        });
        return { exams: restoredExams, results: [] };
    }
    return null;
}

/**
 * Construye una URL real para el QR (así funciona tanto con la cámara nativa del celular
 * como con el escáner interno de UparGrade).
 */
function buildSyncUrl(paramsObj) {
    const baseUrl = window.location.origin + window.location.pathname;
    const usp = new URLSearchParams(paramsObj);
    return `${baseUrl}?${usp.toString()}`;
}

function openPhoneExamSelectionModal(onConfirmSend) {
    const isEn = appState.lang === 'en';
    const examsList = Array.isArray(appState.exams) ? appState.exams : [];

    if (examsList.length === 0) {
        onConfirmSend([]);
        return;
    }

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay no-print';
    overlay.style.zIndex = '10050';

    const itemsHtml = examsList.map((ex, idx) => {
        const safeTitle = String(ex.title || 'Examen').replace(/</g, '<').replace(/>/g, '>');
        const safeCourse = String(ex.course || '').replace(/</g, '<').replace(/>/g, '>');
        return `
            <label style="display:flex; align-items:center; justify-content:space-between; gap:0.6rem; padding:0.55rem 0.7rem; background:var(--card-inner); border:1px solid var(--border); border-radius:0.65rem; cursor:pointer; text-align:left;">
                <span style="display:flex; align-items:center; gap:0.55rem; flex:1;">
                    <input type="checkbox" class="phone-qr-exam-chk" data-exam-idx="${idx}" checked style="width:16px; height:16px; cursor:pointer;">
                    <span>
                        <strong style="display:block; font-size:0.82rem;">${safeTitle}</strong>
                        <small style="color:var(--text-muted); font-size:0.72rem;">${safeCourse} • ${ex.questionCount || 20} ${t('questionsShort')}</small>
                    </span>
                </span>
            </label>
        `;
    }).join('');

    overlay.innerHTML = `
        <div class="upar-modal-box" style="max-width:460px; width:95%;">
            <h3><i class="fa-solid fa-list-check text-indigo"></i> ${isEn ? 'Select Exams to Send to PC' : 'Seleccionar Exámenes para Enviar al PC'}</h3>
            <p style="font-size:0.78rem; margin-bottom:0.6rem;">
                ${isEn
                    ? 'All exams are selected by default. Uncheck or select the ones you want to send:'
                    : 'Todos vienen seleccionados por defecto. Desmarca o elige los que quieras enviar:'}
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.65rem;">
                <button type="button" class="btn-mini" id="btnPhoneToggleAllExams">
                    <i class="fa-regular fa-square"></i> ${isEn ? 'Deselect all' : 'Deseleccionar todos'}
                </button>
                <span id="phoneSelectedExamsCount" class="text-muted-xs" style="font-weight:700;">
                    ${examsList.length} / ${examsList.length}
                </span>
            </div>
            <div style="max-height:240px; overflow-y:auto; display:flex; flex-direction:column; gap:0.45rem; margin-bottom:0.85rem;">
                ${itemsHtml}
            </div>
            <div class="upar-modal-actions">
                <button type="button" class="btn-utility" id="btnCancelPhoneExamPick">${t('btnImportCancel')}</button>
                <button type="button" class="btn-primary-md" id="btnConfirmPhoneExamPick">
                    <i class="fa-solid fa-paper-plane"></i> ${isEn ? 'Send Selected' : 'Enviar Seleccionados'}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const checkboxes = Array.from(overlay.querySelectorAll('.phone-qr-exam-chk'));
    const countEl = overlay.querySelector('#phoneSelectedExamsCount');
    const btnToggleAll = overlay.querySelector('#btnPhoneToggleAllExams');
    const btnConfirm = overlay.querySelector('#btnConfirmPhoneExamPick');

    const refreshSelectionState = () => {
        const checkedCount = checkboxes.filter(c => c.checked).length;
        countEl.textContent = `${checkedCount} / ${checkboxes.length}`;
        btnConfirm.disabled = checkedCount === 0;
        const allChecked = checkedCount === checkboxes.length;
        btnToggleAll.innerHTML = allChecked
            ? `<i class="fa-regular fa-square"></i> ${isEn ? 'Deselect all' : 'Deseleccionar todos'}`
            : `<i class="fa-regular fa-square-check"></i> ${isEn ? 'Select all' : 'Seleccionar todos'}`;
    };

    checkboxes.forEach(chk => chk.addEventListener('change', refreshSelectionState));

    btnToggleAll.onclick = () => {
        const allChecked = checkboxes.every(c => c.checked);
        checkboxes.forEach(c => { c.checked = !allChecked; });
        refreshSelectionState();
    };

    overlay.querySelector('#btnCancelPhoneExamPick').onclick = () => {
        overlay.remove();
        onConfirmSend(null);
    };

    btnConfirm.onclick = () => {
        const chosenExams = checkboxes
            .filter(c => c.checked)
            .map(c => examsList[Number(c.dataset.examIdx)])
            .filter(Boolean);
        overlay.remove();
        onConfirmSend(chosenExams);
    };
}

/**
 * Conecta con el Peer remoto forzando serialization:'json' y servidores STUN
 * para que funcione entre datos móviles (4.5G) y Wi-Fi sin quedarse en pantalla negra.
 */
function connectAndTransferWithPeer(peerId, mode, statusEl, onDoneCallback) {
    const isEn = appState.lang === 'en';
    if (statusEl) {
        statusEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-indigo"></i> ${isEn ? 'Linking with PC (4G/Wi-Fi)...' : 'Enlazando con el PC (4G/Wi-Fi)...'}`;
    }

    cleanupQrSyncResources();
    qrActivePeer = new window.Peer({ config: PEER_ICE_CONFIG });

    let finished = false;
    const timeoutId = setTimeout(() => {
        if (!finished && statusEl) {
            statusEl.innerHTML = `<span class="text-amber">${isEn ? 'Connection timed out. Try scanning again.' : 'Tiempo agotado. Verifica que el QR del PC siga abierto e intenta de nuevo.'}</span>`;
        }
    }, 14000);

    qrActivePeer.on('open', () => {
        const conn = qrActivePeer.connect(peerId, {
            reliable: true,
            serialization: 'json'
        });

        conn.on('open', () => {
            if (mode === 'UPAR_P2P_RECEIVE') {
                openPhoneExamSelectionModal((selectedExams) => {
                    if (!Array.isArray(selectedExams)) {
                        if (statusEl) statusEl.textContent = isEn ? 'Send cancelled.' : 'Envío cancelado.';
                        return;
                    }
                    if (selectedExams.length === 0) {
                        showToast(isEn ? 'Select at least one exam' : 'Selecciona al menos un examen', 'fa-triangle-exclamation');
                        return;
                    }
                    if (statusEl) {
                        statusEl.innerHTML = `<i class="fa-solid fa-paper-plane text-emerald"></i> ${isEn ? 'Sending selected exams to PC...' : 'Enviando exámenes seleccionados al PC...'}`;
                    }
                    const payloadToSend = {
                        app: 'UparGrade Studio',
                        scope: selectedExams.length === 1 ? 'single_exam' : 'selected_exams',
                        exportedAt: new Date().toISOString(),
                        exams: JSON.parse(JSON.stringify(selectedExams)),
                        results: []
                    };
                    conn.send({ type: 'UPAR_DATA_BUNDLE', payload: payloadToSend });
                });
            } else {
                if (statusEl) statusEl.innerHTML = `<i class="fa-solid fa-download text-indigo"></i> ${isEn ? 'Receiving data from PC...' : 'Recibiendo datos desde el PC...'}`;
                conn.send({ type: 'UPAR_REQUEST_BUNDLE' });
            }
        });

        conn.on('data', (msg) => {
            if (msg && msg.type === 'UPAR_DATA_BUNDLE' && msg.payload) {
                finished = true;
                clearTimeout(timeoutId);
                cleanupQrSyncResources();
                if (onDoneCallback) onDoneCallback();
                promptImportModeModal((chosenMode) => {
                    applyImportedData(msg.payload, chosenMode);
                });
            } else if (msg && msg.type === 'UPAR_ACK') {
                finished = true;
                clearTimeout(timeoutId);
                showToast(isEn ? 'Data sent to PC successfully!' : '¡Datos recibidos en el PC correctamente!');
                cleanupQrSyncResources();
                if (onDoneCallback) onDoneCallback();
            }
        });

        conn.on('error', () => {
            clearTimeout(timeoutId);
            if (statusEl) statusEl.textContent = isEn ? 'Transfer error.' : 'Error en la transferencia.';
        });
    });
}

/**
 * Procesa cualquier QR leído (ya sea URL directa con ?qrdata=..., URL P2P con ?qrpeer=..., o JSON)
 */
function processScannedQrText(rawText, statusEl, closeOverlayFn) {
    const isEn = appState.lang === 'en';
    if (!rawText) return false;
    const trimmed = rawText.trim();

    try {
        // Caso 1: Es una URL con parámetros (?qrdata=... o ?qrpeer=...)
        if (trimmed.includes('qrdata=') || trimmed.includes('qrpeer=')) {
            const urlObj = new URL(trimmed, window.location.origin);
            const qrdata = urlObj.searchParams.get('qrdata');
            const qrpeer = urlObj.searchParams.get('qrpeer');
            const qrmode = urlObj.searchParams.get('qrmode') || 'UPAR_P2P_SEND';

            // Si trae los exámenes incrustados directamente en el QR, importa instantáneamente
            if (qrdata) {
                const decoded = decodeDirectQrDataParam(qrdata);
                if (decoded) {
                    cleanupQrSyncResources();
                    if (closeOverlayFn) closeOverlayFn();
                    promptImportModeModal((chosenMode) => {
                        applyImportedData(decoded, chosenMode);
                    });
                    return true;
                }
            }

            // Si trae un canal P2P en vivo (ej. para enviar del celular al PC o grandes volúmenes)
            if (qrpeer) {
                connectAndTransferWithPeer(qrpeer, qrmode, statusEl, closeOverlayFn);
                return true;
            }
        }

        // Caso 2: Compatibilidad con el JSON anterior {"mode":"UPAR_P2P_SEND","peerId":"..."}
        if (trimmed.startsWith('{')) {
            const parsed = JSON.parse(trimmed);
            if (parsed && parsed.peerId) {
                connectAndTransferWithPeer(parsed.peerId, parsed.mode || 'UPAR_P2P_SEND', statusEl, closeOverlayFn);
                return true;
            }
        }
    } catch (err) {
        console.warn('Error procesando QR:', err);
    }

    showToast(isEn ? 'Unrecognized QR code' : 'Código QR no reconocido', 'fa-triangle-exclamation');
    return false;
}

function buildSingleExamSyncPayload(examId) {
    syncCurrentExamMeta();
    const targetExam = appState.exams.find(e => e.id === examId);
    if (!targetExam) return null;
    return {
        app: 'UparGrade Studio',
        scope: 'single_exam',
        exportedAt: new Date().toISOString(),
        exams: [JSON.parse(JSON.stringify(targetExam))],
        results: []
    };
}

function buildCompactSingleExamQrParam(examId) {
    const ex = appState.exams.find(e => e.id === examId);
    if (!ex) return '';
    let ansStr = '';
    for (let i = 1; i <= ex.questionCount; i++) ansStr += (ex.answers[i] || 'A');
    const row = [
        ex.id, ex.title, ex.course, ex.questionCount,
        ex.optionsCount, ex.maxGrade, ex.minGrade, ansStr,
        ex.updatedAt || new Date().toISOString().slice(0, 10)
    ];
    const qOptStr = encodeQuestionOptionsCompact(ex);
    if (qOptStr) row.push(qOptStr);
    const jsonStr = JSON.stringify({ v: 1, scope: 'single_exam', e: [row] });
    return btoa(unescape(encodeURIComponent(jsonStr)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

async function openSingleExamQrModal(examId) {
    const targetExam = appState.exams.find(e => e.id === examId);
    if (!targetExam) return;

    cleanupQrSyncResources();
    const isEn = appState.lang === 'en';
    const singlePayload = buildSingleExamSyncPayload(examId);

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay no-print';
    overlay.innerHTML = `
        <div class="upar-modal-box" style="max-width: 440px; width: 95%;">
            <h3><i class="fa-solid fa-qrcode text-indigo"></i> ${isEn ? 'Share Single Exam (QR)' : 'Enviar Solo Este Examen (QR)'}</h3>
            <p style="margin-bottom:0.75rem; font-size:0.78rem;">
                <strong>${targetExam.title}</strong> (${targetExam.course})
            </p>
            <div id="singleExamQrRenderBox" style="min-height:220px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                <span class="text-muted-xs">${isEn ? 'Generating QR...' : 'Generando QR...'}</span>
            </div>
            <div class="upar-modal-actions" style="margin-top:0.9rem;">
                <button type="button" class="btn-utility" id="btnCloseSingleExamQr">
                    ${t('btnImportCancel')}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const boxEl = overlay.querySelector('#singleExamQrRenderBox');
    overlay.querySelector('#btnCloseSingleExamQr').onclick = () => {
        cleanupQrSyncResources();
        overlay.remove();
    };

    try {
        await ensureQrLibs(true);
        const compactB64 = buildCompactSingleExamQrParam(examId);
        if (compactB64 && compactB64.length < 1800) {
            const directUrl = buildSyncUrl({ qrdata: compactB64 });
            boxEl.innerHTML = `
                <div id="qrSingleCanvasHost" style="background:#fff; padding:12px; border-radius:0.9rem; border:2px solid var(--border); margin-bottom:0.5rem;"></div>
                <span class="text-muted-xs">${isEn ? 'Contains only this exam.' : 'Contiene únicamente este examen.'}</span>
            `;
            drawQrTextToElement(boxEl.querySelector('#qrSingleCanvasHost'), directUrl);
            return;
        }

        const roomId = 'upar_one_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
        qrActivePeer = new window.Peer(roomId, { config: PEER_ICE_CONFIG });

        qrActivePeer.on('open', (id) => {
            const p2pUrl = buildSyncUrl({ qrpeer: id, qrmode: 'UPAR_P2P_SEND' });
            boxEl.innerHTML = `
                <div id="qrSingleCanvasHost" style="background:#fff; padding:12px; border-radius:0.9rem; border:2px solid var(--border); margin-bottom:0.5rem;"></div>
                <span id="qrSingleStatus" class="text-muted-xs">${isEn ? 'Waiting for phone...' : 'Esperando conexión del celular...'}</span>
            `;
            drawQrTextToElement(boxEl.querySelector('#qrSingleCanvasHost'), p2pUrl);
        });

        qrActivePeer.on('connection', (conn) => {
            const stEl = boxEl.querySelector('#qrSingleStatus');
            if (stEl) stEl.textContent = isEn ? 'Sending only this exam...' : 'Enviando únicamente este examen...';
            const sendSingle = () => {
                conn.send({ type: 'UPAR_DATA_BUNDLE', payload: singlePayload });
                setTimeout(() => {
                    showToast(isEn ? 'Exam sent!' : '¡Examen enviado correctamente!');
                    cleanupQrSyncResources();
                    overlay.remove();
                }, 700);
            };
            conn.on('open', sendSingle);
            conn.on('data', (msg) => {
                if (msg && msg.type === 'UPAR_REQUEST_BUNDLE') sendSingle();
            });
        });
    } catch (_) {
        boxEl.innerHTML = `<p class="text-amber">${isEn ? 'Error generating QR.' : 'Error al generar el QR.'}</p>`;
    }
}

async function openQrSyncHubModal() {
    cleanupQrSyncResources();
    const isEn = appState.lang === 'en';

    const overlay = document.createElement('div');
    overlay.className = 'upar-modal-overlay no-print';
    overlay.innerHTML = `
        <div class="upar-modal-box" style="max-width: 500px; width: 95%;">
            <h3><i class="fa-solid fa-qrcode text-indigo"></i> ${isEn ? 'QR Sync (PC ↔ Phone)' : 'Sincronizar con QR (PC ↔ Celular)'}</h3>
            <p style="margin-bottom:0.8rem; font-size:0.78rem;">
                ${isEn
                    ? 'Works with your native phone camera or the in-app scanner.'
                    : 'Funciona tanto con la cámara normal de tu teléfono como con el escáner interno.'}
            </p>

            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.4rem; margin-bottom:0.9rem;">
                <button type="button" class="btn-utility" id="tabQrSendFromHere" style="justify-content:center; font-size:0.73rem; padding:0.45rem;">
                    <i class="fa-solid fa-upload text-indigo"></i> ${isEn ? '1. Send from here (QR)' : '1. Enviar de aquí (QR)'}
                </button>
                <button type="button" class="btn-utility" id="tabQrReceiveHere" style="justify-content:center; font-size:0.73rem; padding:0.45rem;">
                    <i class="fa-solid fa-download text-emerald"></i> ${isEn ? '2. Receive here (QR)' : '2. Recibir aquí (QR)'}
                </button>
                <button type="button" class="btn-utility" id="tabQrCameraScan" style="justify-content:center; font-size:0.73rem; padding:0.45rem;">
                    <i class="fa-solid fa-camera text-amber"></i> ${isEn ? '3. Scan with Camera' : '3. Escanear con Cámara'}
                </button>
            </div>

            <div id="qrHubBody" style="min-height:280px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                <span class="text-muted-xs">${isEn ? 'Preparing QR...' : 'Preparando QR...'}</span>
            </div>

            <div class="upar-modal-actions" style="margin-top:0.9rem;">
                <button type="button" class="btn-utility" id="btnCloseQrHub">
                    ${t('btnImportCancel')}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const bodyEl = overlay.querySelector('#qrHubBody');
    const btnTabSend = overlay.querySelector('#tabQrSendFromHere');
    const btnTabReceive = overlay.querySelector('#tabQrReceiveHere');
    const btnTabScan = overlay.querySelector('#tabQrCameraScan');

    function setActiveTabButton(activeBtn) {
        [btnTabSend, btnTabReceive, btnTabScan].forEach(b => {
            b.style.borderColor = b === activeBtn ? 'var(--accent-light)' : 'var(--border)';
            b.style.background = b === activeBtn ? 'var(--accent-soft)' : 'var(--card)';
        });
    }

    // MODO 1: Enviar desde aquí (Incrusta los exámenes directo en el link del QR si caben + abre canal P2P de respaldo)
    async function startSendQrMode() {
        cleanupQrSyncResources();
        setActiveTabButton(btnTabSend);
        bodyEl.innerHTML = `<span class="text-muted-xs">${isEn ? 'Generating QR...' : 'Generando QR...'}</span>`;

        try {
            await ensureQrLibs(true);
            const directDataB64 = buildDirectQrDataParam();

            // Si el paquete compacto cabe en un QR estándar (< 1800 caracteres), usamos URL directa instantánea
            if (directDataB64.length < 1800 && appState.results.length === 0) {
                const directUrl = buildSyncUrl({ qrdata: directDataB64 });
                bodyEl.innerHTML = `
                    <div id="qrBoxRender" style="background:#fff; padding:12px; border-radius:0.9rem; border:2px solid var(--border); margin-bottom:0.55rem;"></div>
                    <p style="font-size:0.76rem; font-weight:700; color:var(--accent-light); margin-bottom:0.2rem;">
                        <i class="fa-solid fa-bolt"></i>
                        ${isEn ? 'Instant QR Ready! Scan with Phone Camera or Tab 3' : '¡QR Instantáneo listo! Escanéalo con la Cámara del celular o con la Pestaña 3'}
                    </p>
                    <span class="text-muted-xs">${isEn ? 'Contains your saved exams directly inside the QR link.' : 'Incluye tus exámenes directo en el código (no requiere esperar conexión).'}</span>
                `;
                drawQrTextToElement(bodyEl.querySelector('#qrBoxRender'), directUrl);
                return;
            }

            // Si incluye planilla de calificaciones grande, abrimos canal P2P con URL real
            const roomId = 'upar_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
            qrActivePeer = new window.Peer(roomId, { config: PEER_ICE_CONFIG });

            qrActivePeer.on('open', (id) => {
                const p2pUrl = buildSyncUrl({ qrpeer: id, qrmode: 'UPAR_P2P_SEND' });
                bodyEl.innerHTML = `
                    <div id="qrBoxRender" style="background:#fff; padding:12px; border-radius:0.9rem; border:2px solid var(--border); margin-bottom:0.55rem;"></div>
                    <p style="font-size:0.76rem; font-weight:700; color:var(--accent-light); margin-bottom:0.2rem;">
                        <i class="fa-solid fa-mobile-screen-button"></i>
                        ${isEn ? 'Scan with your Phone Camera or Tab 3' : 'Escanéalo con la Cámara de tu Celular o desde la Pestaña 3'}
                    </p>
                    <span id="qrStatusText" class="text-muted-xs">${isEn ? 'Waiting for phone...' : 'Esperando conexión del celular...'}</span>
                `;
                drawQrTextToElement(bodyEl.querySelector('#qrBoxRender'), p2pUrl);
            });

            qrActivePeer.on('connection', (conn) => {
                const statusEl = bodyEl.querySelector('#qrStatusText');
                if (statusEl) statusEl.textContent = isEn ? 'Connected! Sending data...' : '¡Conectado! Enviando exámenes y calificaciones...';
                const sendBundle = () => {
                    conn.send({ type: 'UPAR_DATA_BUNDLE', payload: getCurrentBundleForSync() });
                    setTimeout(() => {
                        showToast(isEn ? 'Data sent successfully!' : '¡Datos enviados al otro dispositivo correctamente!');
                        cleanupQrSyncResources();
                        overlay.remove();
                    }, 700);
                };
                conn.on('open', sendBundle);
                conn.on('data', (msg) => {
                    if (msg && msg.type === 'UPAR_REQUEST_BUNDLE') sendBundle();
                });
            });
        } catch (err) {
            bodyEl.innerHTML = `<p class="text-amber">${isEn ? 'Connection error.' : 'Error al generar el QR.'}</p>`;
        }
    }

    // MODO 2: Mostrar QR en el PC para RECIBIR los datos que están en el celular
    async function startReceiveQrMode() {
        cleanupQrSyncResources();
        setActiveTabButton(btnTabReceive);
        bodyEl.innerHTML = `<span class="text-muted-xs">${isEn ? 'Creating receiver QR...' : 'Generando QR para recibir desde el celular...'}</span>`;

        try {
            await ensureQrLibs(true);
            const roomId = 'upar_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
            qrActivePeer = new window.Peer(roomId, { config: PEER_ICE_CONFIG });

            qrActivePeer.on('open', (id) => {
                const receiveUrl = buildSyncUrl({ qrpeer: id, qrmode: 'UPAR_P2P_RECEIVE' });
                bodyEl.innerHTML = `
                    <div id="qrBoxRender" style="background:#fff; padding:12px; border-radius:0.9rem; border:2px solid var(--border); margin-bottom:0.55rem;"></div>
                    <p style="font-size:0.76rem; font-weight:700; color:var(--emerald); margin-bottom:0.2rem;">
                        <i class="fa-solid fa-laptop"></i>
                        ${isEn ? 'Scan this QR with your Phone to receive its data here' : 'Escanea este QR con tu Celular para recibir sus datos en este PC'}
                    </p>
                    <span id="qrStatusText" class="text-muted-xs">${isEn ? 'Waiting for phone to send data...' : 'Esperando que el celular envíe los datos...'}</span>
                `;
                drawQrTextToElement(bodyEl.querySelector('#qrBoxRender'), receiveUrl);
            });

            qrActivePeer.on('connection', (conn) => {
                const statusEl = bodyEl.querySelector('#qrStatusText');
                if (statusEl) statusEl.textContent = isEn ? 'Receiving from phone...' : 'Recibiendo datos del celular...';
                conn.on('data', (msg) => {
                    if (msg && msg.type === 'UPAR_DATA_BUNDLE' && msg.payload) {
                        conn.send({ type: 'UPAR_ACK' });
                        cleanupQrSyncResources();
                        overlay.remove();
                        promptImportModeModal((chosenMode) => {
                            applyImportedData(msg.payload, chosenMode);
                        });
                    }
                });
            });
        } catch (err) {
            bodyEl.innerHTML = `<p class="text-amber">${isEn ? 'Error creating receiver.' : 'Error al crear el receptor QR.'}</p>`;
        }
    }

    // MODO 3: Escanear con la cámara dentro de la app (Mantiene el video visible y muestra estado claro)
    async function startCameraScanMode() {
        cleanupQrSyncResources();
        setActiveTabButton(btnTabScan);

        bodyEl.innerHTML = `
            <div id="qrVideoBox" style="position:relative; width:100%; max-width:250px; aspect-ratio:1/1; background:#0f172a; border-radius:0.85rem; overflow:hidden; border:2px solid var(--border); margin-bottom:0.6rem; display:flex; align-items:center; justify-content:center;">
                <video id="qrCamVideo" autoplay playsinline muted style="width:100%; height:100%; object-fit:cover;"></video>
                <canvas id="qrCamCanvas" class="hidden"></canvas>
                <div style="position:absolute; inset:22px; border:2px dashed #10b981; border-radius:0.65rem; pointer-events:none;"></div>
            </div>
            <div id="qrCamStatus" style="font-size:0.78rem; font-weight:700; color:var(--text-secondary);">
                ${isEn ? 'Point your camera at the QR code...' : 'Apunta la cámara al código QR...'}
            </div>
        `;

        const video = bodyEl.querySelector('#qrCamVideo');
        const canvas = bodyEl.querySelector('#qrCamCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const statusEl = bodyEl.querySelector('#qrCamStatus');

        try {
            await ensureQrLibs(true);
            qrActiveStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }
            });
            video.srcObject = qrActiveStream;

            const tick = () => {
                if (!qrActiveStream) return;
                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const code = window.jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: 'dontInvert' });

                    if (code && code.data) {
                        // Detener cámara y mostrar ícono de transferencia en lugar del cuadro negro vacío
                        if (qrActiveLoopId) cancelAnimationFrame(qrActiveLoopId);
                        if (qrActiveStream) {
                            qrActiveStream.getTracks().forEach(tr => tr.stop());
                            qrActiveStream = null;
                        }
                        const vBox = bodyEl.querySelector('#qrVideoBox');
                        if (vBox) {
                            vBox.innerHTML = `<div style="text-align:center; padding:1rem; color:#10b981;"><i class="fa-solid fa-circle-nodes fa-spin" style="font-size:2.5rem; margin-bottom:0.5rem;"></i><p style="font-size:0.78rem; color:#fff;">QR Detectado</p></div>`;
                        }
                        processScannedQrText(code.data, statusEl, () => overlay.remove());
                        return;
                    }
                }
                qrActiveLoopId = requestAnimationFrame(tick);
            };
            qrActiveLoopId = requestAnimationFrame(tick);
        } catch (err) {
            statusEl.textContent = isEn ? 'Could not access camera.' : 'No se pudo acceder a la cámara.';
        }
    }

    btnTabSend.onclick = startSendQrMode;
    btnTabReceive.onclick = startReceiveQrMode;
    btnTabScan.onclick = startCameraScanMode;

    overlay.querySelector('#btnCloseQrHub').onclick = () => {
        cleanupQrSyncResources();
        overlay.remove();
    };

    const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobileDevice) {
        startCameraScanMode();
    } else {
        startSendQrMode();
    }
}

/**
 * Si el usuario escaneó el QR con la cámara nativa del celular y abrió el link,
 * ejecuta automáticamente la recepción o envío sin que tenga que hacer nada más.
 */
async function checkIncomingQrUrlParam() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('qrdata') && !params.has('qrpeer')) return;

    const fullHref = window.location.href;
    params.delete('qrdata');
    params.delete('qrpeer');
    params.delete('qrmode');
    const cleanSearch = params.toString();
    window.history.replaceState({}, '', window.location.pathname + (cleanSearch ? `?${cleanSearch}` : ''));

    await ensureQrLibs(true);
    setTimeout(() => {
        processScannedQrText(fullHref, null, null);
    }, 300);
}

/* --------------------------------------------------------------------------
   6. NAVEGACIÓN SPA, TEMA CLARO/OSCURO E IDIOMA
   -------------------------------------------------------------------------- */
function switchView(viewName) {
    if (viewName !== 'scanner') {
        stopCameraStream();
    }

    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const map = {
        exams: 'viewExams',
        sheet: 'viewSheet',
        scanner: 'viewScanner',
        results: 'viewResults'
    };
    document.getElementById(map[viewName] || 'viewExams')?.classList.add('active');

    if (viewName === 'sheet') renderPrintableSheets();
    if (viewName === 'scanner') {
        if (!appState.scanner.lastImageSource) {
            drawReferenceSheetOnScannerCanvas(true);
        }
    }
    if (viewName === 'results') renderGradebookTable();
}

function showToast(msg, icon = 'fa-circle-check') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.innerHTML = `<i class="fa-solid ${icon} text-indigo"></i><span>${msg}</span>`;
    container.appendChild(item);
    setTimeout(() => item.remove(), 3200);
}

function applyTheme() {
    const html = document.documentElement;
    const icon = document.getElementById('themeIcon');
    if (appState.theme === 'dark') {
        html.classList.add('dark');
        html.classList.remove('light');
        if (icon) icon.className = 'fa-solid fa-sun text-amber';
    } else {
        html.classList.remove('dark');
        html.classList.add('light');
        if (icon) icon.className = 'fa-solid fa-moon text-indigo';
    }
}

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function applyTranslations() {
    setText('langLabel', appState.lang.toUpperCase());
    setText('uiMainSubtitle', t('mainSubtitle'));
    setText('uiNavExams', t('navExams'));
    setText('uiNavSheet', t('navSheet'));
    setText('uiNavScanner', t('navScanner'));
    setText('uiNavResults', t('navResults'));
    setText('uiBtnPrintTop', t('btnPrintTop'));
    setText('uiExamConfigTitle', t('examConfigTitle'));
    setText('uiBtnNewExam', t('btnNewExam'));
    setText('uiBtnDuplicateExam', t('btnDuplicateExam'));
    setText('uiLabelExamTitle', t('labelExamTitle'));
    setText('uiBtnSaveExam', t('btnSaveExam'));
    setText('uiLabelCourse', t('labelCourse'));
    setText('uiLabelQCount', t('labelQCount'));

    // Traducir opciones de cantidad de preguntas (10 preguntas / 10 questions...)
    const qCountSel = document.getElementById('examQuestionsCount');
    if (qCountSel) {
        Array.from(qCountSel.options).forEach(opt => {
            opt.textContent = `${opt.value} ${t('questionsUnit')}`;
        });
    }

    setText('uiLabelMaxGrade', t('labelMaxGrade'));
    setText('uiLabelMinGrade', t('labelMinGrade'));
    setText('uiLabelOptionsCount', t('labelOptionsCount'));
    setText('uiMetricValPerQ', t('metricValPerQ'));
    setText('uiMetricPassing', t('metricPassing'));
    setText('uiMetricKeyStatus', t('metricKeyStatus'));
    setText('uiSavedExamsTitle', t('savedExamsTitle'));
    setText('uiBtnExportJson', t('btnExportJson'));
    setText('uiBtnImportJson', t('btnImportJson'));
    setText('uiBtnQrSync', t('btnQrSync'));
    // setText('uiBtnQrShare', t('btnQrShare'));
    // setText('uiBtnQrScan', t('btnQrScan'));
    setText('uiAnswerKeyTitle', t('answerKeyTitle'));
    setText('uiAnswerKeySub', t('answerKeySub'));

    const quickKeyInput = document.getElementById('quickKeyStringInput');
    if (quickKeyInput) quickKeyInput.placeholder = t('placeholderQuickKey');

    setText('uiBtnRandomKey', t('btnRandomKey'));
    setText('uiBtnApplyPattern', t('btnApplyPattern'));
    setText('uiBtnBlockOptions', t('btnBlockOptions'));
    setText('uiLabelBlockFrom', t('labelBlockFrom'));
    setText('uiLabelBlockTo', t('labelBlockTo'));
    setText('uiLabelBlockOpts', t('labelBlockOpts'));
    setText('uiBtnApplyBlock', t('btnApplyBlock'));
    renderCustomBlocksSummary();
    setText('uiSheetPreviewTitle', t('sheetPreviewTitle'));
    setText('uiSheetPreviewSub', t('sheetPreviewSub'));
    setText('uiLabelShowKeySheet', t('labelShowKeySheet'));
    setText('optStyleFull', t('optStyleFull'));
    setText('optStyleMinimal', t('optStyleMinimal'));
    setText('optLayout1', t('optLayout1'));
    setText('optLayout2', t('optLayout2'));
    setText('optLayout4', t('optLayout4'));
    setText('optLayout6', t('optLayout6'));
    setText('optOrientAuto', t('optOrientAuto'));
    setText('optOrientPortrait', t('optOrientPortrait'));
    setText('optOrientLandscape', t('optOrientLandscape'));
    setText('optPaperLetter', t('optPaperLetter'));
    setText('optPaperLegal', t('optPaperLegal'));
    setText('uiBtnDownloadSheetPng', t('btnDownloadSheetPng'));
    setText('uiBtnPrintSheetNow', t('btnPrintSheetNow'));
    setText('uiScannerTitle', t('scannerTitle'));
    setText('uiScannerSub', t('scannerSub'));
    setText('uiBtnCameraToggle', appState.scanner.stream ? t('btnCameraOff') : t('btnCameraOn'));
    setText('uiBtnCapturePhoto', t('btnCapturePhoto'));
    setText('uiBtnUploadPhoto', t('btnUploadPhoto'));
    setText('uiBtnSimulateScan', t('btnSimulateScan'));
    setText('uiLabelSensitivity', t('labelSensitivity'));
    setText('uiLabelBubbleWidth', t('labelBubbleWidth'));
    setText('uiScanResultTitle', t('scanResultTitle'));
    setText('scanStatusBadge', t('scanStatusReady'));
    setText('uiStatCorrect', t('statCorrect'));
    setText('uiStatWrong', t('statWrong'));
    setText('uiStatBlank', t('statBlank'));
    setText('uiStatPct', t('statPct'));
    setText('uiLabelStudentName', t('labelStudentName'));

    const studentNameInput = document.getElementById('scannedStudentName');
    if (studentNameInput) studentNameInput.placeholder = t('placeholderStudentName');
    const studentCodeInput = document.getElementById('scannedStudentId');
    if (studentCodeInput) studentCodeInput.placeholder = t('placeholderStudentCode');

    setText('uiLabelStudentCode', t('labelStudentCode'));
    setText('uiBtnSaveGrade', t('btnSaveGrade'));
    setText('uiAuditTitle', t('auditTitle'));
    setText('uiAuditHint', t('auditHint'));
    setText('uiGradebookTitle', t('gradebookTitle'));
    setText('uiGradebookSub', t('gradebookSub'));

    const searchStudentInput = document.getElementById('resultsStudentSearch');
    if (searchStudentInput) searchStudentInput.placeholder = t('placeholderSearchStudent');

    setText('optSepSemicolon', t('optSepSemicolon'));
    setText('optSepComma', t('optSepComma'));
    setText('optSepTab', t('optSepTab'));
    setText('optSepPipe', t('optSepPipe'));
    setText('uiBtnExportCsv', t('btnExportCsv'));
    setText('uiBtnClearGrades', t('btnClearGrades'));
    setText('uiKpiTotal', t('kpiTotal'));
    setText('uiKpiAvg', t('kpiAvg'));
    setText('uiKpiPassRate', t('kpiPassRate'));
    setText('uiKpiBest', t('kpiBest'));
    setText('thResStudent', t('thResStudent'));
    setText('thResCode', t('thResCode'));
    setText('thResExam', t('thResExam'));
    setText('thResHits', t('thResHits'));
    setText('thResPct', t('thResPct'));
    setText('thResGrade', t('thResGrade'));
    setText('thResDate', t('thResDate'));

    renderSavedExamsList();
    renderPrintableSheets();
    renderScannedAuditList();
    renderGradebookTable();
    updatePassingLabelsUI(Math.round(getGlobalPassingRatio() * 100));

    setText('uiModalScannerTitle', t('modalLiveScannerTitle'));
    const modalTitleEl = document.getElementById('cameraModalTitle');
    if (modalTitleEl && !document.getElementById('uiModalScannerTitle')) {
        modalTitleEl.innerHTML = `<i class="fa-solid fa-camera text-indigo"></i> ${t('modalLiveScannerTitle')}`;
    }
    setText('uiBtnModalStopScan', t('btnModalStopScan'));
    setText('uiAutoCaptureLabel', t('autoCaptureLabel'));
    setText('uiBtnCaptureFloating', t('btnCapturePhoto'));
    const orientText = scannerViewportOrientation === 'landscape'
        ? t('scannerOrientLandscape')
        : t('scannerOrientPortrait');
    setText('uiScannerOrientLabel', orientText);
    setText('uiModalOrientLabel', orientText);
    setText('uiCornerDragHint', t('cornerDragHint'));
    setText('uiBtnApplyCorners', t('btnApplyCorners'));
    if (typeof isEditingManualCorners !== 'undefined') {
        setText('uiBtnEditCorners', isEditingManualCorners ? t('btnCancelCorners') : t('btnEditCorners'));
    }
}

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

function initGradebookDropZone() {
    const dropZone = document.querySelector('#viewExams .saved-exams-box');
    const fileInput = document.getElementById('importJsonFile');
    if (!dropZone || !fileInput) return;

    enableDropZone(dropZone, fileInput, (file) => {
        handleImportJSON({ target: { files: [file], value: '' } });
    });
}

/* Exposición global explícita */
Object.assign(window, {
    switchView,
    printAnswerSheet,
    createNewBlankExam,
    duplicateCurrentExam,
    duplicateExamById,
    syncCurrentExamMeta,
    saveCurrentExam,
    handleQuestionCountChange,
    handleOptionsCountChange,
    setQuestionAnswerKey,
    fillRandomKey,
    applyQuickKeyString,
    toggleBlockOptionsPanel,
    applyBlockOptionsRange,
    resetAllQuestionOptions,
    loadSavedExam,
    deleteSavedExam,
    exportAllDataJSON,
    handleImportJSON,
    openQrSyncHubModal,
    renderPrintableSheets,
    runHandwritingOcrOnCrop,
    downloadSheetAsPNG,
    toggleCameraStream,
    captureFromVideoAndScan,
    handleSheetImageUpload,
    generateSimulatedStudentScan,
    updateSensitivityLabel,
    rescanCurrentCanvasImage,
    overrideScannedQuestion,
    saveScannedResultToGradebook,
    renderGradebookTable,
    toggleGradebookSort,
    deleteSingleResult,
    clearGradebookForCurrentExam,
    exportGradebookCSV,
    openRosterImporterModal,
    selectStudentFromRoster,
    onSavedExamsSearch,
    goToSavedExamsPage,
    toggleManualCornerEditor,
    applyManualCornersAndRescan,
    updateBubbleWidthScale,
    openSingleExamQrModal
});

window.addEventListener('DOMContentLoaded', () => {
    loadStorageData();
    loadStudentRoster();
    loadAutoRemoveRosterPref();
    applyTheme();
    populateExamFormInputs();
    renderAnswerKeyGrid();
    renderSavedExamsList();
    applyTranslations();
    drawReferenceSheetOnScannerCanvas(true);
    checkIncomingQrUrlParam();
    initGradebookDropZone();

    document.getElementById('btnThemeToggle').addEventListener('click', () => {
        appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem(STORAGE_KEYS.THEME, appState.theme);
        applyTheme();
    });

    document.getElementById('btnLangToggle').addEventListener('click', () => {
        appState.lang = appState.lang === 'es' ? 'en' : 'es';
        localStorage.setItem(STORAGE_KEYS.LANG, appState.lang);
        applyTranslations();
    });
});

/* --- Receptor automático cuando corre dentro de UparApp Studio --- */
if (window.self !== window.top || window.location.search.includes('suite=1')) {
    const st = document.createElement('style');
    st.textContent = `.brand-group, #appMainHeader .flex.items-center.gap-3:first-child, .app-header .header-top > div:first-child, #btnLangToggle, #btnThemeToggle, #langToggleBtn, #themeToggleBtn, footer, .app-footer, #appMainFooter { display: none !important; } .app-header .header-container, #appMainHeader > div { padding-top: 0.4rem !important; padding-bottom: 0.4rem !important; justify-content: center !important; } .subnav-bar { border-top: none !important; padding-top: 0 !important; }`;
    document.head.appendChild(st);
}
window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'UPAR_SUITE_SYNC') {
        if (typeof appState === 'object') { appState.theme = e.data.theme; appState.lang = e.data.lang; }
        if (typeof currentTheme !== 'undefined') currentTheme = e.data.theme;
        if (typeof currentLang !== 'undefined') currentLang = e.data.lang;
        if (typeof applyTheme === 'function') applyTheme();
        if (typeof applyTranslations === 'function') applyTranslations();
    }
});