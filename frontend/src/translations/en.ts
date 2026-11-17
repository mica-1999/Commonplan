import type pt from './pt';

// Tipada a partir do pt.ts: se faltar uma chave aqui, o TypeScript dá erro
const translations: typeof pt = {
    app: {
        subtitle: "Collaborative space planning and validation system",
    },
    themeSettings: {
        title: "Settings",
        subtitle: "Customize your experience",
        theming: "Theme",
        language: "Language",
        styleMode: "Style Mode",
        chooseLanguage: "Choose Language",
        changesSaved: "Settings saved successfully!",
        settingsReset: "Settings reset",
        cancel: "Cancel",
        applyChanges: "Apply Changes",
        sessionNote: "Settings are saved in this browser",
        modes: {
            light: "Light",
            dark: "Dark",
            auto: "Auto",
        },
        languages: {
            portuguese: "Portuguese",
            english: "English",
        },
    },
};

export default translations;
