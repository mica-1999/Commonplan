import type { Language } from "../types/theme";

// "há 2 horas", "ontem", "2 hours ago"... a partir de uma data ISO
export function tempoRelativo(iso: string, language: Language) {
    const rtf = new Intl.RelativeTimeFormat(language === "English" ? "en" : "pt", { numeric: "auto" });
    const segundos = Math.round((new Date(iso).getTime() - Date.now()) / 1000);

    const unidades: [Intl.RelativeTimeFormatUnit, number][] = [
        ["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60],
    ];
    for (const [unidade, s] of unidades) {
        if (Math.abs(segundos) >= s) return rtf.format(Math.round(segundos / s), unidade);
    }
    return rtf.format(0, "minute"); // "agora"
}