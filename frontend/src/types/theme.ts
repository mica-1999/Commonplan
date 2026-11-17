export type ThemeMode = "Light" | "Dark" | "Auto";
export type Language = "Portuguese" | "English";

// Forma do contexto de tema e idioma
export type ThemeContextType = {
    theme: ThemeMode;
    setTheme: (theme: ThemeMode) => void;
    language: Language;
    setLanguage: (language: Language) => void;
    savedTheme: ThemeMode;
    setSavedTheme: (theme: ThemeMode) => void;
    savedLanguage: Language;
    setSavedLanguage: (language: Language) => void;
    t: (key: string) => string;
};

export interface HandleResetProps {
    method: "reset" | "cancel";
}

// Estrutura das traduções (objetos aninhados)
export interface NestedTranslations {
    [key: string]: string | NestedTranslations;
}
