import { useTheme } from '../../context/ThemeContext';
import { camadasEditor } from '../../data/layoutData';
import type { Nota } from '../../types/notas';
import type { Especialidade } from '../../types/editor';

type Props = {
    notas: Nota[];
    pesquisa: string;
    setPesquisa: (v: string) => void;
    projeto: string;
    setProjeto: (v: string) => void;
    especialidade: Especialidade | 'Todas';
    setEspecialidade: (v: Especialidade | 'Todas') => void;
};

const caixa = "h-[42px] rounded-lg border border-slate-200 bg-white text-sm text-slate-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand dark:focus:border-brand-dark";

export default function NotasFiltros({ notas, pesquisa, setPesquisa, projeto, setProjeto, especialidade, setEspecialidade }: Props) {
    const { t } = useTheme();
    const projetos = [...new Set(notas.map((n) => n.projeto))];

    return (
        <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="relative w-full sm:w-[240px]">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                    placeholder={t('notas.pesquisar')}
                    className={`${caixa} w-full pl-11 pr-4 placeholder:text-slate-400`}
                />
            </div>

            <div className="relative">
                <select value={projeto} onChange={(e) => setProjeto(e.target.value)} className={`${caixa} appearance-none pl-3 pr-9 cursor-pointer`}>
                    <option value="Todos">{t('notas.projeto')}: {t('notas.todos')}</option>
                    {projetos.map((p) => <option key={p} value={p}>{t('notas.projeto')}: {p}</option>)}
                </select>
                <i className="ri-arrow-down-s-fill absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
            </div>

            <div className="relative">
                <select value={especialidade} onChange={(e) => setEspecialidade(e.target.value as Especialidade | 'Todas')} className={`${caixa} appearance-none pl-3 pr-9 cursor-pointer`}>
                    <option value="Todas">{t('notas.especialidade')}: {t('notas.todas')}</option>
                    {camadasEditor.map((c) => <option key={c.id} value={c.id}>{t('notas.especialidade')}: {t(`editor.camadas.${c.id}`)}</option>)}
                </select>
                <i className="ri-arrow-down-s-fill absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
            </div>
        </div>
    );
}