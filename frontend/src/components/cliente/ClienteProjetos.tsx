import { useTheme } from '../../context/ThemeContext';
import { estadoStyles } from '../../data/layoutData';
import type { Projeto } from '../../types/projetos';

type Props = {
    projetos: Projeto[];
    projetoId: string | null;
    setProjetoId: (id: string) => void;
};

export default function ClienteProjetos({ projetos, projetoId, setProjetoId }: Props) {
    const { t } = useTheme();

    return (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            {/* Cabeçalho */}
            <div className="flex items-center justify-between h-12 px-4 border-b border-slate-200 dark:border-gray-700">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                    {t('cliente.projetos')}
                    <span className="px-1.5 rounded bg-blue-50 text-[11px] text-brand dark:bg-brand-dark/15 dark:text-brand-dark">
                        {projetos.length}
                    </span>
                </h2>
                <span className="text-xs text-slate-500 dark:text-gray-400">{t('cliente.cliqueProjeto')}</span>
            </div>

            {/* Lista de projetos */}
            {projetos.map((p) => {
                const ativo = p.id === projetoId;
                const estilo = estadoStyles[p.estado];

                return (
                    <button
                        key={p.id}
                        onClick={() => setProjetoId(p.id)}
                        className={`w-full flex items-center gap-4 px-4 py-3 text-left border-b border-l-[3px] border-b-slate-100 transition-colors cursor-pointer dark:border-b-gray-700 ${
                            ativo
                                ? 'bg-blue-50 border-l-brand dark:bg-brand-dark/10 dark:border-l-brand-dark'
                                : 'border-l-transparent hover:bg-slate-50 dark:hover:bg-gray-700/50'
                        }`}
                    >
                        <span className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-blue-50 text-brand dark:bg-brand-dark/15 dark:text-brand-dark">
                            <i className="ri-building-line"></i>
                        </span>

                        <span className="flex-1 min-w-0 text-sm font-semibold text-slate-800 truncate dark:text-white">{p.nome}</span>

                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estilo.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`}></span>
                            {t(`projetos.estados.${p.estado}`)}
                        </span>

                        <span className="w-28 flex items-center gap-1.5 text-[13px] text-slate-600 dark:text-gray-300">
                            <i className="ri-camera-line text-slate-400"></i>
                            {p.snapshots ?? 0} {t('cliente.snapshots')}
                        </span>

                        <i className="ri-arrow-right-s-line text-slate-400"></i>
                    </button>
                );
            })}
        </div>
    );
}