import { useTheme } from '../../context/ThemeContext';
import { estadoClienteStyles, estadoParaCliente } from '../../data/layoutData';
import type { Nota } from '../../types/notas';
import { tempoRelativo } from '../../utils/tempo';

type Props = {
    notas: Nota[];
    mostrarProjeto: boolean;
    onNovaNota: () => void;
};

export default function ClienteNotas({ notas, mostrarProjeto, onNovaNota }: Props) {
    const { t, language } = useTheme();

    const correntes = notas
        .filter((n) => n.estado !== 'Tratada')
        .sort((a, b) => new Date(b.recebidaEm).getTime() - new Date(a.recebidaEm).getTime());

    const colunas = mostrarProjeto
        ? "grid grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_120px_90px] items-center gap-3"
        : "grid grid-cols-[minmax(0,1fr)_120px_90px] items-center gap-3";

    return (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="flex items-center justify-between h-12 px-4 border-b border-slate-200 dark:border-gray-700">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                    {t('cliente.notasCorrentes')}
                    <span className="px-1.5 rounded bg-blue-50 text-[11px] text-brand dark:bg-brand-dark/15 dark:text-brand-dark">{correntes.length}</span>
                </h2>
                <button onClick={onNovaNota} className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-brand text-[13px] font-medium text-white hover:bg-brand-hover cursor-pointer dark:bg-brand-dark dark:hover:bg-brand-dark-hover">
                    <i className="ri-add-line"></i>{t('cliente.novaNota')}
                </button>
            </div>

            <div className={`${colunas} h-10 pl-12 pr-4 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:bg-gray-900 dark:border-gray-700`}>
                <span>{t('notas.colunas.nota')}</span>
                {mostrarProjeto && <span>{t('notas.colunas.projeto')}</span>}
                <span>{t('notas.colunas.estado')}</span>
                <span>{t('cliente.enviada')}</span>
            </div>

            {correntes.length === 0 && <p className="py-12 text-center text-sm text-slate-400">{t('cliente.semNotas')}</p>}

            {correntes.map((n) => {
                const estado = estadoParaCliente[n.estado];
                return (
                    <div key={n.id} className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-gray-700">
                        <span className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold text-white ${estadoClienteStyles[estado].numero}`}>
                            {n.id}
                        </span>
                        <div className={`${colunas} flex-1 min-w-0`}>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate dark:text-white">{n.titulo}</p>
                                <p className="text-xs text-slate-500 truncate dark:text-gray-400">{n.local}</p>
                            </div>
                            {mostrarProjeto && <span className="text-[13px] text-slate-700 truncate dark:text-gray-300">{n.projeto}</span>}
                            <span className={`justify-self-start inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estadoClienteStyles[estado].badge}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${estadoClienteStyles[estado].dot}`}></span>
                                {t(`cliente.estados.${estado}`)}
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-gray-400">{tempoRelativo(n.recebidaEm, language)}</span>
                        </div>
                    </div>
                );
            })}

            <div className="flex items-center h-11 px-4 text-xs text-slate-500 dark:text-gray-400">
                <i className="ri-information-line mr-1.5"></i>{t('cliente.comoCriar')}
            </div>
        </div>
    );
}