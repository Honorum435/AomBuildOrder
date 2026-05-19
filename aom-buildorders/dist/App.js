"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const buildorders_json_1 = __importDefault(require("./data/buildorders.json"));
const API_URL = 'http://localhost:3001';
const localGods = buildorders_json_1.default;
function App() {
    const [gods, setGods] = (0, react_1.useState)({});
    const [selectedGod, setSelectedGod] = (0, react_1.useState)('');
    const [selectedCiv, setSelectedCiv] = (0, react_1.useState)('');
    const [apiBuildOrders, setApiBuildOrders] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [apiAvailable, setApiAvailable] = (0, react_1.useState)(false);
    const [source, setSource] = (0, react_1.useState)('api');
    // Load gods list from API
    (0, react_1.useEffect)(() => {
        fetch(`${API_URL}/gods`)
            .then(r => r.json())
            .then((data) => {
            setGods(data);
            setApiAvailable(true);
        })
            .catch(() => {
            // Fallback: build gods from local data
            const fallbackGods = { Todos: Object.keys(localGods) };
            setGods(fallbackGods);
            setSource('local');
        });
    }, []);
    // Fetch build orders when god changes
    (0, react_1.useEffect)(() => {
        if (!selectedGod || source === 'local')
            return;
        setLoading(true);
        fetch(`${API_URL}/build-orders/${encodeURIComponent(selectedGod)}`)
            .then(r => r.json())
            .then(data => {
            setApiBuildOrders(data.buildOrders || []);
            setLoading(false);
        })
            .catch(() => {
            setApiBuildOrders([]);
            setLoading(false);
        });
    }, [selectedGod, source]);
    const localBuild = selectedGod ? localGods[selectedGod] : null;
    const allGodNames = Object.values(gods).flat();
    // Filter by civ
    const filteredGods = selectedCiv
        ? gods[selectedCiv] || []
        : allGodNames;
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.container, children: [(0, jsx_runtime_1.jsxs)("div", { style: styles.headerWrap, children: [(0, jsx_runtime_1.jsx)("div", { style: styles.headerOrnament, children: "\u2726 \u2500\u2500\u2500 \u2694 \u2500\u2500\u2500 \u2726" }), (0, jsx_runtime_1.jsxs)("h1", { style: styles.title, children: [(0, jsx_runtime_1.jsx)("span", { style: styles.titleIcon, children: "\uD83C\uDFDB\uFE0F" }), "Age of Mythology"] }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "\u00D3rdenes de Construcci\u00F3n" }), (0, jsx_runtime_1.jsx)("div", { style: styles.headerOrnament, children: "\u2726 \u2500\u2500\u2500 \u263D \u2500\u2500\u2500 \u2726" })] }), apiAvailable && ((0, jsx_runtime_1.jsxs)("div", { style: styles.sourceToggle, children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => setSource('api'), style: source === 'api' ? styles.activeBtn : styles.inactiveBtn, children: "\u26A1 Or\u00E1culo en l\u00EDnea" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setSource('local'), style: source === 'local' ? styles.activeBtn : styles.inactiveBtn, children: "\uD83D\uDCDC Pergaminos locales" })] })), (0, jsx_runtime_1.jsxs)("div", { style: styles.filters, children: [(0, jsx_runtime_1.jsxs)("div", { style: styles.selectWrap, children: [(0, jsx_runtime_1.jsx)("span", { style: styles.selectIcon, children: "\uD83C\uDFF0" }), (0, jsx_runtime_1.jsxs)("select", { value: selectedCiv, onChange: e => { setSelectedCiv(e.target.value); setSelectedGod(''); }, style: styles.select, children: [(0, jsx_runtime_1.jsx)("option", { value: "", children: "Todas las civilizaciones" }), Object.keys(gods).map(civ => ((0, jsx_runtime_1.jsx)("option", { value: civ, children: civ }, civ)))] })] }), (0, jsx_runtime_1.jsxs)("div", { style: styles.selectWrap, children: [(0, jsx_runtime_1.jsx)("span", { style: styles.selectIcon, children: "\u269C\uFE0F" }), (0, jsx_runtime_1.jsxs)("select", { value: selectedGod, onChange: e => setSelectedGod(e.target.value), style: styles.select, children: [(0, jsx_runtime_1.jsx)("option", { value: "", children: "Elige tu deidad" }), filteredGods.map(god => ((0, jsx_runtime_1.jsx)("option", { value: god, children: god }, god)))] })] })] }), loading && (0, jsx_runtime_1.jsx)("p", { style: styles.loading, children: "\u23F3 Consultando los antiguos pergaminos..." }), source === 'api' && !loading && apiBuildOrders.length > 0 && ((0, jsx_runtime_1.jsx)("div", { children: apiBuildOrders.map((bo, idx) => ((0, jsx_runtime_1.jsxs)("div", { style: styles.card, children: [(0, jsx_runtime_1.jsxs)("div", { style: styles.cardHeader, children: [(0, jsx_runtime_1.jsxs)("h2", { style: styles.cardTitle, children: ["\u2694 ", bo.buildName || bo.title] }), bo.author && (0, jsx_runtime_1.jsxs)("span", { style: styles.author, children: ["escrito por ", bo.author] })] }), bo.sections.map((section, si) => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsxs)("h3", { style: styles.age, children: [section.age === 'Archaic Age' ? '🏺' :
                                            section.age === 'Classical Age' ? '⚔️' :
                                                section.age === 'Heroic Age' ? '🛡️' :
                                                    section.age === 'Mythic Age' ? '👑' : '🔱', " ", section.age] }), (0, jsx_runtime_1.jsxs)("div", { style: styles.stepsGrid, children: [(0, jsx_runtime_1.jsxs)("div", { style: styles.stepHeader, children: [(0, jsx_runtime_1.jsx)("span", { children: "\uD83C\uDF56" }), (0, jsx_runtime_1.jsx)("span", { children: "\uD83E\uDEB5" }), (0, jsx_runtime_1.jsx)("span", { children: "\uD83E\uDE99" }), (0, jsx_runtime_1.jsx)("span", { children: "\u26A1" }), (0, jsx_runtime_1.jsx)("span", { style: { fontFamily: "'Cinzel', serif" }, children: "Decreto" })] }), section.steps.map((step, sti) => ((0, jsx_runtime_1.jsxs)("div", { style: styles.stepRow, children: [(0, jsx_runtime_1.jsx)("span", { style: styles.resNum, children: step.villagers.food }), (0, jsx_runtime_1.jsx)("span", { style: styles.resNum, children: step.villagers.wood }), (0, jsx_runtime_1.jsx)("span", { style: styles.resNum, children: step.villagers.gold }), (0, jsx_runtime_1.jsx)("span", { style: styles.resNum, children: step.villagers.favor }), (0, jsx_runtime_1.jsxs)("span", { style: styles.stepText, children: [step.instruction || '', step.note ? (0, jsx_runtime_1.jsxs)("em", { style: styles.note, children: [" \u2014 ", step.note] }) : ''] })] }, sti)))] })] }, si))), bo.youtubeUrl && ((0, jsx_runtime_1.jsx)("div", { style: styles.youtube, children: (0, jsx_runtime_1.jsx)("iframe", { src: bo.youtubeUrl, width: "100%", height: "300", style: { border: '2px solid #8b5a2b', borderRadius: 8 }, allowFullScreen: true }) }))] }, idx))) })), source === 'api' && !loading && selectedGod && apiBuildOrders.length === 0 && ((0, jsx_runtime_1.jsxs)("p", { style: styles.empty, children: ["\uD83D\uDD2E Los or\u00E1culos no tienen profec\u00EDas para ", selectedGod, "."] })), source === 'local' && localBuild && ((0, jsx_runtime_1.jsxs)("div", { style: styles.card, children: [(0, jsx_runtime_1.jsxs)("h2", { style: styles.cardTitle, children: ["\u2694 ", selectedGod] }), (0, jsx_runtime_1.jsxs)("p", { style: styles.strategyText, children: [(0, jsx_runtime_1.jsx)("strong", { children: "\uD83D\uDCCB Estrategia:" }), " ", localBuild.strategy] }), Object.entries(localBuild.ages).map(([age, steps]) => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsxs)("h3", { style: styles.age, children: [age === 'Archaic' ? '🏺' :
                                        age === 'Classical' ? '⚔️' :
                                            age === 'Heroic' ? '🛡️' :
                                                age === 'Mythic' ? '👑' : '🔱', " ", age] }), (0, jsx_runtime_1.jsx)("ol", { style: styles.ol, children: steps.map((step, i) => ((0, jsx_runtime_1.jsx)("li", { style: styles.li, children: step }, i))) })] }, age))), localBuild.notes.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { style: styles.notesBox, children: [(0, jsx_runtime_1.jsx)("h3", { style: styles.age, children: "\uD83D\uDCD6 Notas del Sabio" }), (0, jsx_runtime_1.jsx)("ul", { children: localBuild.notes.map((note, i) => ((0, jsx_runtime_1.jsx)("li", { style: styles.li, children: note }, i))) })] }))] })), (0, jsx_runtime_1.jsxs)("div", { style: styles.footer, children: [(0, jsx_runtime_1.jsx)("div", { style: styles.headerOrnament, children: "\u2726 \u2500\u2500\u2500 \u263D \u2500\u2500\u2500 \u2726" }), (0, jsx_runtime_1.jsx)("p", { style: styles.footerText, children: "Forjado por los dioses del Olimpo" })] })] }));
}
const styles = {
    container: {
        fontFamily: "'Crimson Text', Georgia, serif",
        padding: '24px 24px 12px',
        maxWidth: 920,
        margin: '0 auto',
        background: 'linear-gradient(180deg, #1a1207 0%, #211a0e 50%, #1a1207 100%)',
        color: '#d4c5a0',
        minHeight: '100vh',
    },
    headerWrap: {
        textAlign: 'center',
        marginBottom: 28,
        paddingBottom: 8,
    },
    headerOrnament: {
        color: '#8b6914',
        fontSize: 14,
        letterSpacing: 6,
        fontFamily: "'Cinzel', serif",
        margin: '4px 0',
        opacity: 0.7,
    },
    title: {
        fontFamily: "'Cinzel Decorative', 'Cinzel', serif",
        fontSize: 36,
        fontWeight: 900,
        color: '#f0d060',
        textShadow: '0 0 20px rgba(240, 208, 96, 0.3), 0 2px 4px rgba(0,0,0,0.5)',
        marginBottom: 2,
        letterSpacing: 2,
    },
    titleIcon: {
        fontSize: 32,
        marginRight: 10,
    },
    subtitle: {
        fontFamily: "'Cinzel', serif",
        fontSize: 16,
        color: '#b8960b',
        letterSpacing: 4,
        textTransform: 'uppercase',
        fontWeight: 600,
        margin: '4px 0 6px',
    },
    sourceToggle: {
        display: 'flex',
        gap: 12,
        marginBottom: 20,
        justifyContent: 'center',
    },
    activeBtn: {
        padding: '10px 22px',
        background: 'linear-gradient(135deg, #8b6914 0%, #b8860b 50%, #d4a017 100%)',
        color: '#1a1207',
        border: '2px solid #d4a017',
        borderRadius: 4,
        cursor: 'pointer',
        fontWeight: 700,
        fontFamily: "'Cinzel', serif",
        fontSize: 13,
        letterSpacing: 1,
        textTransform: 'uppercase',
        boxShadow: '0 0 12px rgba(184, 134, 11, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
    },
    inactiveBtn: {
        padding: '10px 22px',
        background: 'rgba(26, 18, 7, 0.8)',
        color: '#a08a5c',
        border: '2px solid #4a3a1f',
        borderRadius: 4,
        cursor: 'pointer',
        fontFamily: "'Cinzel', serif",
        fontSize: 13,
        letterSpacing: 1,
        textTransform: 'uppercase',
        transition: 'all 0.3s',
    },
    filters: {
        display: 'flex',
        gap: 16,
        marginBottom: 24,
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    selectWrap: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    selectIcon: {
        position: 'absolute',
        left: 12,
        fontSize: 16,
        pointerEvents: 'none',
        zIndex: 1,
    },
    select: {
        fontSize: 14,
        padding: '10px 16px 10px 38px',
        background: 'rgba(26, 18, 7, 0.9)',
        color: '#d4c5a0',
        border: '2px solid #4a3a1f',
        borderRadius: 4,
        outline: 'none',
        fontFamily: "'Crimson Text', Georgia, serif",
        cursor: 'pointer',
        minWidth: 220,
        appearance: 'auto',
    },
    loading: {
        color: '#b8960b',
        fontStyle: 'italic',
        textAlign: 'center',
        fontFamily: "'Crimson Text', serif",
        fontSize: 18,
        padding: 20,
    },
    card: {
        background: 'linear-gradient(135deg, rgba(30, 22, 10, 0.95) 0%, rgba(38, 28, 14, 0.95) 100%)',
        border: '2px solid #4a3a1f',
        borderRadius: 6,
        padding: 24,
        marginBottom: 24,
        boxShadow: '0 4px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(184, 134, 11, 0.1)',
        position: 'relative',
    },
    cardHeader: {
        display: 'flex',
        alignItems: 'baseline',
        gap: 14,
        marginBottom: 16,
        borderBottom: '2px solid #3a2a14',
        paddingBottom: 12,
    },
    cardTitle: {
        fontFamily: "'Cinzel', serif",
        fontSize: 22,
        fontWeight: 700,
        color: '#f0d060',
        margin: 0,
        textShadow: '0 1px 3px rgba(0,0,0,0.5)',
    },
    author: {
        color: '#8a7a54',
        fontSize: 14,
        fontStyle: 'italic',
        fontFamily: "'Crimson Text', serif",
    },
    strategyText: {
        fontSize: 16,
        color: '#d4c5a0',
        marginBottom: 12,
        fontFamily: "'Crimson Text', serif",
    },
    section: {
        marginBottom: 20,
    },
    age: {
        fontFamily: "'Cinzel', serif",
        fontSize: 15,
        fontWeight: 700,
        color: '#d4a017',
        textTransform: 'uppercase',
        letterSpacing: 3,
        margin: '16px 0 10px',
        textShadow: '0 0 8px rgba(212, 160, 23, 0.2)',
    },
    stepsGrid: {
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
    },
    stepHeader: {
        display: 'grid',
        gridTemplateColumns: '44px 44px 44px 44px 1fr',
        gap: 8,
        padding: '8px 12px',
        fontSize: 14,
        color: '#8a7a54',
        borderBottom: '1px solid #3a2a14',
        fontFamily: "'Cinzel', serif",
        fontWeight: 600,
    },
    stepRow: {
        display: 'grid',
        gridTemplateColumns: '44px 44px 44px 44px 1fr',
        gap: 8,
        padding: '9px 12px',
        background: 'rgba(26, 18, 7, 0.6)',
        borderRadius: 4,
        borderLeft: '3px solid transparent',
        transition: 'border-color 0.2s',
    },
    resNum: {
        fontWeight: 700,
        color: '#e8b830',
        textAlign: 'center',
        fontFamily: "'Cinzel', serif",
        fontSize: 14,
    },
    stepText: {
        color: '#d4c5a0',
        fontSize: 14,
        fontFamily: "'Crimson Text', serif",
        lineHeight: 1.5,
    },
    note: {
        color: '#8a7a54',
        fontSize: 13,
    },
    youtube: {
        marginTop: 18,
        borderTop: '2px solid #3a2a14',
        paddingTop: 14,
    },
    empty: {
        color: '#8a7a54',
        fontStyle: 'italic',
        textAlign: 'center',
        fontSize: 17,
        padding: 24,
        fontFamily: "'Crimson Text', serif",
    },
    ol: {
        paddingLeft: 24,
        listStyleType: 'none',
        counterReset: 'step-counter',
    },
    li: {
        marginBottom: 6,
        lineHeight: 1.6,
        fontSize: 15,
        color: '#d4c5a0',
        paddingLeft: 4,
        borderLeft: '2px solid #3a2a14',
        marginLeft: 0,
        paddingBottom: 2,
        paddingTop: 2,
        paddingRight: 0,
    },
    notesBox: {
        marginTop: 16,
        padding: 16,
        background: 'rgba(139, 90, 43, 0.08)',
        borderRadius: 6,
        border: '1px dashed #4a3a1f',
    },
    footer: {
        textAlign: 'center',
        paddingTop: 20,
        marginTop: 12,
    },
    footerText: {
        fontFamily: "'Cinzel', serif",
        fontSize: 12,
        color: '#5a4a2a',
        letterSpacing: 3,
        textTransform: 'uppercase',
    },
};
