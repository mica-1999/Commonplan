import { createContext, useContext, useState, useEffect } from 'react';
import { getTranslations } from '../translations/translationUtils';
import type { ThemeContextType, ThemeMode, Language, NestedTranslations } from '../types/theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Lê do localStorage com segurança (pode falhar em modo privado)
function readStorage<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
    try {
        const value = localStorage.getItem(key) as T | null;
        return value && allowed.includes(value) ? value : fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // ignora: as preferências ficam só nesta sessão
    }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    // Valor atual (pré-visualização) e valor guardado (para o "cancelar" e o "repor")
    const [theme, setTheme] = useState<ThemeMode>(() =>
        readStorage<ThemeMode>('theme', 'Light', ['Light', 'Dark', 'Auto']));
    const [language, setLanguage] = useState<Language>(() =>
        readStorage<Language>('language', 'Portuguese', ['Portuguese', 'English']));

    const [savedTheme, setSavedTheme] = useState<ThemeMode>(theme);
    const [savedLanguage, setSavedLanguage] = useState<Language>(language);

    // Aplica o tema ao documento (classe "dark" no <html>)
    useEffect(() => {
        const root = document.documentElement;

        if (theme !== 'Auto') {
            root.classList.toggle('dark', theme === 'Dark');
            return;
        }

        // Automático: segue o sistema operativo e reage quando ele muda
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        root.classList.toggle('dark', mediaQuery.matches);
        const handleChange = (e: MediaQueryListEvent) => root.classList.toggle('dark', e.matches);
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [theme]);

    // Só grava no localStorage quando o utilizador aplica as alterações
    useEffect(() => { writeStorage('theme', savedTheme); }, [savedTheme]);
    useEffect(() => {
        writeStorage('language', savedLanguage);
    }, [savedLanguage]);

    // Atualiza o atributo lang do <html> (acessibilidade)
    useEffect(() => {
        document.documentElement.lang = language === 'English' ? 'en' : 'pt';
    }, [language]);

    // Função de tradução: t('themeSettings.title')
    const t = (key: string): string => {
        let result: string | NestedTranslations = getTranslations(language);
        for (const k of key.split('.')) {
            if (typeof result === 'object' && k in result) {
                result = result[k];
            } else {
                return key; // tradução em falta: mostra a chave
            }
        }
        return typeof result === 'string' ? result : key;
    };

    return (
        <ThemeContext.Provider value={{
            theme, setTheme,
            language, setLanguage,
            savedTheme, setSavedTheme,
            savedLanguage, setSavedLanguage,
            t
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

// Hook para usar o tema e as traduções em qualquer componente
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme tem de ser usado dentro de um ThemeProvider');
    }
    return context;
}
