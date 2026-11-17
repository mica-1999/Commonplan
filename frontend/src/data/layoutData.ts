import type { Language, ThemeMode } from "../types/theme";

export const modeStyles: { id: string; type: ThemeMode; icon: string; activeGradient: string }[] = [
    { id: "light", type: "Light", icon: "ri-sun-line", activeGradient: "from-[#FFB938] to-[#FFA238]" },
    { id: "dark", type: "Dark", icon: "ri-moon-line", activeGradient: "from-[#6C72CB] to-[#5A60B6]" },
    { id: "auto", type: "Auto", icon: "ri-computer-line", activeGradient: "from-[#4A90E2] to-[#357ABD]" }
]

export const languageOptions: { id: string; type: Language; code: string; icon: string; activeGradient: string }[] = [
    { id: "portuguese", type: "Portuguese", code: "pt", icon: "ri-translate-2", activeGradient: "from-[#006600] to-[#FF0000]" },
    { id: "english", type: "English", code: "en", icon: "ri-flag-line", activeGradient: "from-[#DC1C2C] to-[#00247D]" }
]
