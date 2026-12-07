import { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { camadasEditor, estadoNotaStyles } from '../../data/layoutData';
import type { Especialidade } from '../../types/editor';
import type { Nota, TabNotas } from '../../types/notas';
import { tempoRelativo } from '../../utils/tempo';

type Props = {
    notas: Nota[];
    tab: TabNotas;
    pesquisa: string;
    projeto: string;
    especialidade: Especialidade | 'Todas';
    selecionadaId: number | null;
    setSelecionadaId: (id: number) => void;
};

const colunas = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_minmax(0,1.3fr)_110px_90px] items-center gap-3";
const titulosColunas = ['nota', 'projeto', 'especialidade', 'estado', 'recebida'];

const corCamada = (esp: Especialidade | null) =>
    esp ? camadasEditor.find((c) => c.id === esp)?.cor ?? 'bg-slate-400' : 'bg-slate-300 dark:bg-gray-600';

export default function NotasLista({ notas, tab, pesquisa, projeto, especialidade, selecionadaId, setSelecionadaId }: Props) {
    const { t, language } = useTheme();

    // Aplica a tab e os filtros; mais recentes primeiro
    const visiveis = useMemo(() => {
        const termo = pesquisa.trim().toLowerCase();
        return notas
            .filter((n) => tab === 'Todas' || n.estado === tab)
            .filter((n) => projeto === 'Todos' || n.projeto === projeto)
            .filter((n) => especialidade === 'Todas' || n.especialidade === especialidade)
            .filter((n) => !termo || n.titulo.toLowerCase().includes(termo) || n.local.toLowerCase().includes(termo))
            .sort((a, b) => new Date(b.recebidaEm).getTime() - new Date(a.recebidaEm).getTime());
    }, [notas, tab, pesquisa, projeto, especialidade]);

    return (
        <div className="flex flex-col min-h-117.5 rounded-lg border border-slate-200 bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            {/* Cabeçalho da tabela */}
            <div className={`${colunas} h-11 pl-12 pr-4 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:bg-gray-900 dark:border-gray-700`}>
                {titulosColunas.map((c) => (
                    <span key={c}>{t(`notas.colunas.${c}`)}</span>
                ))}
            </div>

            {/* Linhas */}
            <div className="flex-1">
                {visiveis.length === 0 && (
                    <p className="py-16 text-center text-sm text-slate-400">{t('notas.semResultados')}</p>
                )}

                {visiveis.map((n) => {
                    const ativa = n.id === selecionadaId;
                    const estilo = estadoNotaStyles[n.estado];

                    return (
                        <button
                            key={n.id}
                            onClick={() => setSelecionadaId(n.id)}
                            className={`relative w-full text-left pl-4 pr-4 py-3 border-b border-l-[3px] border-b-slate-100 transition-colors cursor-pointer dark:border-b-gray-700 ${
                                ativa
                                    ? 'bg-blue-50 border-l-brand dark:bg-brand-dark/10 dark:border-l-brand-dark'
                                    : 'border-l-transparent hover:bg-slate-50 dark:hover:bg-gray-700/50'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                {/* Nº da nota (vermelho = por atribuir) */}
                                <span
                                    className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold text-white ${
                                        n.estado === 'PorAtribuir' ? 'bg-red-500' : 'bg-slate-400'
                                    }`}
                                >
                                    {n.id}
                                </span>

                                <div className={`${colunas} flex-1 min-w-0`}>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800 truncate dark:text-white">{n.titulo}</p>
                                        <p className="text-xs text-slate-500 truncate dark:text-gray-400">{n.local}</p>
                                    </div>

                                    <span className="text-[13px] text-slate-700 truncate dark:text-gray-300">{n.projeto}</span>

                                    <span className="flex items-center gap-2 text-[13px] text-slate-700 dark:text-gray-300">
                                        <span className={`w-2 h-2 rounded-full ${corCamada(n.especialidade)}`}></span>
                                        {n.especialidade ? t(`editor.camadas.${n.especialidade}`) : '—'}
                                    </span>

                                    <span className={`justify-self-start inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estilo.badge}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`}></span>
                                        {t(`notas.estados.${n.estado}`)}
                                    </span>

                                    <span className="text-[13px] text-slate-500 dark:text-gray-400">{tempoRelativo(n.recebidaEm, language)}</span>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Rodapé */}
            <div className="flex items-center justify-between h-12 px-4 border-t border-slate-200 text-xs text-slate-500 dark:border-gray-700 dark:text-gray-400">
                <span>
                    {t('notas.aMostrar')
                        .replace('{n}', String(visiveis.length))
                        .replace('{total}', String(notas.length))}
                </span>
                <span>{t('notas.origem')}</span>
            </div>
        </div>
    );
}