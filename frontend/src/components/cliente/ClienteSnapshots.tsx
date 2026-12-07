import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSnapshots } from '../../api/snapshots';
import { useTheme } from '../../context/ThemeContext';
import { estadoStyles } from '../../data/layoutData';
import type { SnapshotResumo } from '../../types/editor';
import type { Projeto } from '../../types/projetos';
import { tempoRelativo } from '../../utils/tempo';

type Props = {
    projeto: Projeto;
};

const subtitulo = "text-[11px] font-semibold tracking-wider uppercase";

// Miniatura da planta (ícone)
function Miniatura() {
    return (
        <div className="relative w-12 h-9 shrink-0 rounded border border-slate-300 bg-white dark:bg-gray-900 dark:border-gray-600">
            <span className="absolute left-1 top-1 w-6 h-4 border border-slate-400"></span>
            <span className="absolute right-1 top-1 w-3 h-4 border border-slate-400"></span>
            <span className="absolute left-1 bottom-1 right-1 h-2 border border-slate-400"></span>
        </div>
    );
}

export default function ClienteSnapshots({ projeto }: Props) {
    const { t, language } = useTheme();
    const navigate = useNavigate();

    const [snapshots, setSnapshots] = useState<SnapshotResumo[]>([]);
    const [aCarregar, setACarregar] = useState(true);
    const [selecionadaId, setSelecionadaId] = useState<string | null>(null);

    // Snapshots deste projeto (o mais recente primeiro)
    useEffect(() => {
        setACarregar(true);
        getSnapshots(projeto.id)
            .then((lista) => {
                setSnapshots(lista);
                setSelecionadaId(lista[0]?.id ?? null);
            })
            .catch(() => setSnapshots([]))
            .finally(() => setACarregar(false));
    }, [projeto.id]);

    const selecionada = snapshots.find((s) => s.id === selecionadaId);
    const estilo = estadoStyles[projeto.estado];
    const data = (iso: string) => new Date(iso).toLocaleDateString(language === 'English' ? 'en-GB' : 'pt-PT');

    function lista() {
        if (aCarregar) {
            return (
                <div className="flex justify-center py-6">
                    <i className="ri-loader-4-line text-2xl text-brand animate-spin dark:text-brand-dark"></i>
                </div>
            );
        }

        if (snapshots.length === 0) {
            return <p className="py-6 text-center text-sm text-slate-400">{t('cliente.semSnapshots')}</p>;
        }

        return snapshots.map((s, i) => {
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
                            {i === 0 && (
                                <span className="px-1.5 rounded bg-brand text-[10px] font-medium text-white dark:bg-brand-dark">
                                    {t('cliente.atual')}
                                </span>
                            )}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate dark:text-gray-400">
                            {tempoRelativo(s.criadoEm, language)} · {t('cliente.partilhadaPor')} {s.criadoPor}
                        </p>
                        <p className="text-[11px] text-slate-400">{s.elementos} {t('canvas.elementos')}</p>
                    </div>
                    <i className="ri-arrow-right-s-line text-slate-400"></i>
                </button>
            );
        });
    }

    return (
        <aside className="rounded-lg border border-slate-200 bg-white dark:bg-gray-800 dark:border-gray-700">
            {/* Projeto selecionado */}
            <div className="px-4 py-4 border-b border-slate-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-1">
                    <span className={`${subtitulo} text-slate-400`}>{t('cliente.projetoSelecionado')}</span>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estilo.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`}></span>
                        {t(`projetos.estados.${projeto.estado}`)}
                    </span>
                </div>
                <p className="text-base font-semibold text-slate-800 dark:text-white">{projeto.nome}</p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 dark:text-gray-400">
                    <i className="ri-camera-line"></i>
                    {snapshots.length} {t('cliente.snapshotsDisponiveis')}
                </p>
            </div>

            {/* Lista de snapshots */}
            <div className="px-4 py-4 space-y-2">
                <h3 className={`${subtitulo} text-slate-400 mb-2`}>{t('cliente.snapshotsTitulo')}</h3>
                {lista()}
            </div>

            {/* Abrir o snapshot selecionado no visualizador */}
            {selecionada && (
                <div className="mx-4 mb-4 p-3 rounded-lg border border-blue-200 bg-blue-50 dark:bg-brand-dark/10 dark:border-brand-dark/40">
                    <p className={`${subtitulo} text-brand mb-2 dark:text-brand-dark`}>
                        {t('cliente.snapshotSelecionada')} · v{selecionada.versao}
                    </p>
                    <div className="flex gap-2">
                        <div className="flex-1 min-w-0 flex items-center gap-2 h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300">
                            <i className="ri-camera-line text-slate-400"></i>
                            <span className="truncate">Snapshot v{selecionada.versao} · {data(selecionada.criadoEm)}</span>
                        </div>
                        <button
                            onClick={() => navigate(`/snapshots/${selecionada.id}`)}
                            className="h-10 px-4 rounded-lg bg-brand text-[13px] font-semibold text-white hover:bg-brand-hover cursor-pointer dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                        >
                            {t('cliente.abrir')}
                        </button>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 dark:text-gray-400">
                        <i className="ri-information-line"></i>
                        {t('cliente.abrirDesc')}
                    </p>
                </div>
            )}
        </aside>
    );
}