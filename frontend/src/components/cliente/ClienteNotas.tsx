import { useMemo, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { estadoClienteStyles, estadoParaCliente } from '../../data/layoutData';
import type { Nota } from '../../types/notas';
import { tempoRelativo } from '../../utils/tempo';

type Props = {
    notas: Nota[];
    mostrarProjeto: boolean;
    onNovaNota: () => void;
};

type Ver = 'correntes' | 'tratadas';

const maisRecentes = (a: Nota, b: Nota) => new Date(b.recebidaEm).getTime() - new Date(a.recebidaEm).getTime();

export default function ClienteNotas({ notas, mostrarProjeto, onNovaNota }: Props) {
    const { t, language } = useTheme();
    const [ver, setVer] = useState<Ver>('correntes');

    // Separa as notas em curso das já tratadas
    const { correntes, tratadas } = useMemo(() => ({
        correntes: notas.filter((n) => n.estado !== 'Tratada').sort(maisRecentes),
        tratadas: notas.filter((n) => n.estado === 'Tratada').sort(maisRecentes),
    }), [notas]);

    const separadores = [
        { id: 'correntes' as Ver, label: 'cliente.notasCorrentes', lista: correntes, vazio: 'cliente.semNotas' },
        { id: 'tratadas' as Ver, label: 'cliente.notasTratadas', lista: tratadas, vazio: 'cliente.semTratadas' },
    ];
    const atual = separadores.find((s) => s.id === ver)!;

    // Sem coluna "Projeto" quando o cliente só tem um projeto
    const colunas = mostrarProjeto
        ? "grid grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_120px_90px] items-center gap-3"
        : "grid grid-cols-[minmax(0,1fr)_120px_90px] items-center gap-3";

    return (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            {/* Separadores + nova nota */}
            <div className="flex items-center justify-between h-12 px-4 border-b border-slate-200 dark:border-gray-700">
                <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-gray-900">
                    {separadores.map((s) => (
                        <button
                            key={s.id}
                            onClick={() => setVer(s.id)}
                            className={`flex items-center gap-2 h-8 px-3 rounded-md text-[13px] cursor-pointer transition-colors ${
                                ver === s.id
                                    ? 'bg-white font-semibold text-slate-800 shadow-sm dark:bg-gray-800 dark:text-white'
                                    : 'text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white'
                            }`}
                        >
                            {t(s.label)}
                            <span className="px-1.5 rounded bg-blue-50 text-[11px] text-brand dark:bg-brand-dark/15 dark:text-brand-dark">
                                {s.lista.length}
                            </span>
                        </button>
                    ))}
                </div>

                <button
                    onClick={onNovaNota}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-brand text-[13px] font-medium text-white hover:bg-brand-hover cursor-pointer dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                >
                    <i className="ri-add-line"></i>
                    {t('cliente.novaNota')}
                </button>
            </div>

            {/* Cabeçalho da tabela */}
            <div className={`${colunas} h-10 pl-12 pr-4 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:bg-gray-900 dark:border-gray-700`}>
                <span>{t('notas.colunas.nota')}</span>
                {mostrarProjeto && <span>{t('notas.colunas.projeto')}</span>}
                <span>{t('notas.colunas.estado')}</span>
                <span>{t('cliente.enviada')}</span>
            </div>

            {/* Linhas */}
            {atual.lista.length === 0 && (
                <p className="py-12 text-center text-sm text-slate-400">{t(atual.vazio)}</p>
            )}

            {atual.lista.map((n) => {
                // O cliente vê os estados simplificados
                const estado = estadoParaCliente[n.estado];
                const estilo = estadoClienteStyles[estado];

                return (
                    <div key={n.id} className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-gray-700">
                        <span className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold text-white ${estilo.numero}`}>
                            {n.id}
                        </span>

                        <div className={`${colunas} flex-1 min-w-0`}>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate dark:text-white">{n.titulo}</p>
                                <p className="text-xs text-slate-500 truncate dark:text-gray-400">{n.local}</p>
                            </div>

                            {mostrarProjeto && (
                                <span className="text-[13px] text-slate-700 truncate dark:text-gray-300">{n.projeto}</span>
                            )}

                            <span className={`justify-self-start inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estilo.badge}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`}></span>
                                {t(`cliente.estados.${estado}`)}
                            </span>

                            <span className="text-[13px] text-slate-500 dark:text-gray-400">{tempoRelativo(n.recebidaEm, language)}</span>
                        </div>
                    </div>
                );
            })}

            {/* Rodapé */}
            <div className="flex items-center h-11 px-4 text-xs text-slate-500 dark:text-gray-400">
                <i className="ri-information-line mr-1.5"></i>
                {t('cliente.comoCriar')}
            </div>
        </div>
    );
}