import pt from './pt';
import en from './en';
import type { Language } from '../types/theme';

const translations: Record<Language, typeof pt> = {
    Portuguese: pt,
    English: en,
};

// Devolve as traduções do idioma pedido (por omissão, português)
export function getTranslations(language: Language) {
    return translations[language] ?? translations.Portuguese;
}
