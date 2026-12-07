import { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { camadasEditor } from '../../data/layoutData';
import type { Especialidade } from '../../types/editor';
import type { Nota } from '../../types/notas';

type FiltroEspecialidade = Especialidade | 'Todas';

type Props = {
    notas: Nota[];
    pesquisa: string;
    setPesquisa: (v: string) => void;
    projeto: string;
    setProjeto: (v: string) => void;
    especialidade: FiltroEspecialidade;
    setEspecialidade: (v: FiltroEspecialidade) => void;
};

const caixa = "h-[42px] rounded-lg border border-slate-200 bg-white text-sm text-slate-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand dark:focus:border-brand-dark";
const seletor = `${caixa} appearance-none pl-3 pr-9 cursor-pointer`;
const seta = "ri-arrow-down-s-fill absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none";

export default function NotasFiltros({ notas, pesquisa, setPesquisa, projeto, setProjeto, especialidade, setEspecialidade }: Props) {
    const { t } = useTheme();

    // Projetos que aparecem nas notas, sem repetidos
    const projetos = useMemo(() => [...new Set(notas.map((n) => n.projeto))].sort((a, b) => a.localeCompare(b)), [notas]);

    return (
        <div className="flex flex-wrap items-center gap-3 mb-6">
            {/* Pesquisa */}
            <div className="relative w-full sm:w-60">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                    placeholder={t('notas.pesquisar')}
                    className={`${caixa} w-full pl-11 pr-4 placeholder:text-slate-400`}
                />
            </div>

            {/* Projeto */}
            <div className="relative">
                <select value={projeto} onChange={(e) => setProjeto(e.target.value)} className={seletor}>
                    <option value="Todos">{t('notas.projeto')}: {t('notas.todos')}</option>
                    {projetos.map((p) => (
                        <option key={p} value={p}>
                            {t('notas.projeto')}: {p}
                        </option>
                    ))}
                </select>
                <i className={seta}></i>
            </div>

            {/* Especialidade */}
            <div className="relative">
                <select value={especialidade} onChange={(e) => setEspecialidade(e.target.value as FiltroEspecialidade)} className={seletor}>
                    <option value="Todas">{t('notas.especialidade')}: {t('notas.todas')}</option>
                    {camadasEditor.map((c) => (
                        <option key={c.id} value={c.id}>
                            {t('notas.especialidade')}: {t(`editor.camadas.${c.id}`)}
                        </option>
                    ))}
                </select>
                <i className={seta}></i>
            </div>
        </div>
    );
}