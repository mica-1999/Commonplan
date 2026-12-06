import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { estadoStyles } from '../../data/layoutData';
import type { Projeto } from '../../types/projetos';
import type { Snapshot } from '../../types/cliente';

type Props = {
    projeto: Projeto;
    snapshots: Snapshot[];
};

// Miniatura da planta (igual em todas, como no Figma)
function Miniatura() {
    return (
        <div className="relative w-12 h-9 shrink-0 rounded border border-slate-300 bg-white dark:bg-gray-900 dark:border-gray-600">
            <span className="absolute left-1 top-1 w-6 h-4 border border-slate-400"></span>
            <span className="absolute right-1 top-1 w-3 h-4 border border-slate-400"></span>
            <span className="absolute left-1 bottom-1 right-1 h-2 border border-slate-400"></span>
            <span className="absolute left-3 top-2.5 w-1 h-1 rounded-full bg-red-500"></span>
        </div>
    );
}

export default function ClienteSnapshots({ projeto, snapshots }: Props) {
    const { t } = useTheme();
    const ordenadas = [...snapshots].sort((a, b) => b.versao - a.versao);
    const [selecionadaId, setSelecionadaId] = useState<string | null>(ordenadas[0]?.id ?? null);
    const selecionada = ordenadas.find((s) => s.id === selecionadaId);

    return (
        <aside className="rounded-lg border border-slate-200 bg-white dark:bg-gray-800 dark:border-gray-700">
            {/* Projeto */}
            <div className="px-4 py-4 border-b border-slate-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">{t('cliente.projetoSelecionado')}</span>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estadoStyles[projeto.estado].badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${estadoStyles[projeto.estado].dot}`}></span>
                        {t(`projetos.estados.${projeto.estado}`)}
                    </span>
                </div>
                <p className="text-base font-semibold text-slate-800 dark:text-white">{projeto.nome}</p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 dark:text-gray-400">
                    <i className="ri-camera-line"></i>{snapshots.length} {t('cliente.snapshotsDisponiveis')}
                </p>
            </div>

            {/* Lista de snapshots */}
            <div className="px-4 py-4 space-y-2">
                <h3 className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-2">{t('cliente.snapshotsTitulo')}</h3>

                {ordenadas.length === 0 && <p className="py-6 text-center text-sm text-slate-400">{t('cliente.semSnapshots')}</p>}

                {ordenadas.map((s, i) => {
                    const ativa = s.id === selecionadaId;
                    return (
                        <button
                            key={s.id}
                            onClick={() => setSelecionadaId(s.id)}
                            className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                                ativa
                                    ? 'bg-blue-50 border-blue-200 dark:bg-brand-dark/10 dark:border-brand-dark/50'
                                    : 'border-slate-200 hover:bg-blue-50 hover:border-blue-100 dark:border-gray-700 dark:hover:bg-gray-700/50'
                            }`}
                        >
                            <Miniatura />
                            <div className="flex-1 min-w-0">
                                <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                                    Snapshot v{s.versao}
                                    {i === 0 && <span className="px-1.5 rounded bg-brand text-[10px] font-medium text-white dark:bg-brand-dark">{t('cliente.atual')}</span>}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate dark:text-gray-400">{s.data} · {t('cliente.partilhadaPor')} {s.partilhadaPor}</p>
                                <p className={`text-[11px] ${s.notas ? 'text-brand dark:text-brand-dark' : 'text-slate-400'}`}>
                                    {s.notas === 0 ? t('cliente.semNotasAssoc') : `${s.notas} ${t(s.notas === 1 ? 'cliente.notaAssoc' : 'cliente.notasAssoc')}`}
                                </p>
                            </div>
                            <i className="ri-arrow-right-s-line text-slate-400"></i>
                        </button>
                    );
                })}
            </div>

            {/* Abrir snapshot */}
            {selecionada && (
                <div className="mx-4 mb-4 p-3 rounded-lg border border-blue-200 bg-blue-50 dark:bg-brand-dark/10 dark:border-brand-dark/40">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-brand mb-2 dark:text-brand-dark">
                        {t('cliente.snapshotSelecionada')} · v{selecionada.versao}
                    </p>
                    <div className="flex gap-2">
                        <div className="flex-1 min-w-0 flex items-center gap-2 h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300">
                            <i className="ri-camera-line text-slate-400"></i>
                            <span className="truncate">Snapshot v{selecionada.versao} · {selecionada.data}</span>
                        </div>
                        <button disabled className="h-10 px-4 rounded-lg bg-brand text-[13px] font-semibold text-white hover:bg-brand-hover cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed dark:bg-brand-dark">
                            {t('cliente.abrir')}
                        </button>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 dark:text-gray-400">
                        <i className="ri-information-line"></i>{t('cliente.abrirDesc')}
                    </p>
                </div>
            )}
        </aside>
    );
}