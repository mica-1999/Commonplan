import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../reusable/ClickOutside';
import { getSnapshots } from '../../api/snapshots';
import { tempoRelativo } from '../../utils/tempo';
import type { SnapshotResumo } from '../../types/editor';

type Props = {
    aberto: boolean;
    fechar: () => void;
    projetoId: string;
};

export default function SnapshotsModal({ aberto, fechar, projetoId }: Props) {
    const { t, language } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);
    const [snapshots, setSnapshots] = useState<SnapshotResumo[]>([]);
    const [aCarregar, setACarregar] = useState(true);

    useEffect(() => {
        if (!aberto) return;
        setACarregar(true);
        getSnapshots(projetoId)
            .then(setSnapshots)
            .catch(() => setSnapshots([]))
            .finally(() => setACarregar(false));
    }, [aberto, projetoId]);

    useClickOutside(modalRef, (open) => { if (!open && aberto) fechar(); });

    if (!aberto) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-[460px] rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('snapshots.titulo')}</h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400">{t('snapshots.subtitulo')}</p>
                    </div>
                    <button onClick={fechar} className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer">
                        <i className="ri-close-line text-2xl"></i>
                    </button>
                </div>

                <div className="px-6 py-5 max-h-[420px] overflow-y-auto">
                    {aCarregar ? (
                        <div className="flex justify-center py-10">
                            <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
                        </div>
                    ) : snapshots.length === 0 ? (
                        <p className="py-10 text-center text-sm text-slate-400">{t('snapshots.vazio')}</p>
                    ) : (
                        <ul className="space-y-2">
                            {snapshots.map((s, i) => (
                                <li key={s.id} className={`flex items-center gap-3 p-3 rounded-lg border ${
                                    i === 0 ? 'bg-blue-50 border-blue-200 dark:bg-brand-dark/10 dark:border-brand-dark/40' : 'border-slate-200 dark:border-gray-700'
                                }`}>
                                    <span className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-brand dark:bg-gray-900 dark:border-gray-700 dark:text-brand-dark">
                                        <i className="ri-camera-line text-lg"></i>
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                                            Snapshot v{s.versao}
                                            {i === 0 && <span className="px-1.5 rounded bg-brand text-[10px] font-medium text-white dark:bg-brand-dark">{t('snapshots.atual')}</span>}
                                        </p>
                                        <p className="text-xs text-slate-500 truncate dark:text-gray-400">
                                            {tempoRelativo(s.criadoEm, language)} · {s.criadoPor} · {s.elementos} {t('canvas.elementos')}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}