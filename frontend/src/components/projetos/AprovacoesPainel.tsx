import { useEffect, useState } from 'react';
import { aprovarProjeto, recusarProjeto } from '../../api/projetos';
import { getGestores, type Gestor } from '../../api/utilizadores';
import { useTheme } from '../../context/ThemeContext';
import type { Projeto } from '../../types/projetos';
import { tempoRelativo } from '../../utils/tempo';
import { showToast } from '../reusable/Toasters';

type Props = {
    projetos: Projeto[];
    onAtualizado: (projeto: Projeto) => void;
};

const campo = "h-9 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 focus:outline-none dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300";

// Projetos a aguardar aprovação (só o administrador vê)
export default function AprovacoesPainel({ projetos, onAtualizado }: Props) {
    const { t, theme, language } = useTheme();

    const [gestores, setGestores] = useState<Gestor[]>([]);
    const [gestorEscolhido, setGestorEscolhido] = useState<Record<string, string>>({});
    const [aRecusar, setARecusar] = useState<string | null>(null);
    const [motivo, setMotivo] = useState('');
    const [aGuardar, setAGuardar] = useState<string | null>(null);

    useEffect(() => {
        getGestores().then(setGestores).catch(() => setGestores([]));
    }, []);

    // Abre/fecha a caixa do motivo
    function alternarRecusa(id: string) {
        setARecusar(aRecusar === id ? null : id);
        setMotivo('');
    }

    async function aprovar(p: Projeto) {
        // Sem gestor definido, o admin tem de escolher um
        if (!p.gestor && !gestorEscolhido[p.id]) {
            showToast('error', t('aprovacoes.escolhaGestor'), theme);
            return;
        }

        setAGuardar(p.id);
        try {
            onAtualizado(await aprovarProjeto(p.id, gestorEscolhido[p.id]));
            showToast('success', t('aprovacoes.aprovado'), theme);
        } catch {
            showToast('error', t('aprovacoes.erro'), theme);
        } finally {
            setAGuardar(null);
        }
    }

    async function recusar(p: Projeto) {
        if (!motivo.trim()) {
            showToast('error', t('aprovacoes.indiqueMotivo'), theme);
            return;
        }

        setAGuardar(p.id);
        try {
            onAtualizado(await recusarProjeto(p.id, motivo.trim()));
            showToast('success', t('aprovacoes.recusado'), theme);
            setARecusar(null);
            setMotivo('');
        } catch {
            showToast('error', t('aprovacoes.erro'), theme);
        } finally {
            setAGuardar(null);
        }
    }

    return (
        <div id="aprovacoes" className="mb-8 rounded-lg border border-amber-200 bg-white overflow-hidden dark:bg-gray-800 dark:border-amber-500/30">
            {/* Cabeçalho */}
            <div className="flex items-center gap-2 h-12 px-4 border-b border-amber-100 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/20">
                <i className="ri-time-line text-amber-600 dark:text-amber-400"></i>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-white">{t('aprovacoes.titulo')}</h2>
                <span className="px-1.5 rounded bg-amber-100 text-[11px] font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    {projetos.length}
                </span>
            </div>

            {projetos.map((p) => {
                const ocupado = aGuardar === p.id;

                return (
                    <div key={p.id} className="px-4 py-3 border-b last:border-b-0 border-slate-100 dark:border-gray-700">
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Informação */}
                            <div className="flex-1 min-w-50">
                                <p className="text-sm font-semibold text-slate-800 dark:text-white">{p.nome}</p>
                                <p className="text-xs text-slate-500 dark:text-gray-400">
                                    {p.cliente} · {p.largura} × {p.comprimento} m · {t('aprovacoes.criado')} {tempoRelativo(p.criadoEm ?? p.atualizadoEm, language)}
                                </p>
                            </div>

                            {/* Gestor: já definido ou a escolher */}
                            {p.gestor ? (
                                <span className="flex items-center gap-1.5 text-[13px] text-slate-600 dark:text-gray-300">
                                    <i className="ri-user-star-line text-slate-400"></i>
                                    {p.gestor}
                                </span>
                            ) : (
                                <div className="relative">
                                    <select
                                        value={gestorEscolhido[p.id] ?? ''}
                                        onChange={(e) => setGestorEscolhido((ant) => ({ ...ant, [p.id]: e.target.value }))}
                                        className={`${campo} pl-3 pr-8 appearance-none cursor-pointer focus:border-brand`}
                                    >
                                        <option value="">{t('aprovacoes.escolherGestor')}</option>
                                        {gestores.map((g) => (
                                            <option key={g.id} value={g.id}>{g.nome}</option>
                                        ))}
                                    </select>
                                    <i className="ri-arrow-down-s-line absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                                </div>
                            )}

                            {/* Ações */}
                            <button
                                onClick={() => alternarRecusa(p.id)}
                                disabled={ocupado}
                                className="h-9 px-3 rounded-lg border border-red-200 text-[13px] font-medium text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-60 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                                {t('aprovacoes.recusar')}
                            </button>
                            <button
                                onClick={() => aprovar(p)}
                                disabled={ocupado}
                                className="h-9 px-4 rounded-lg bg-brand text-[13px] font-semibold text-white hover:bg-brand-hover cursor-pointer disabled:opacity-60 dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                            >
                                {t('aprovacoes.aprovar')}
                            </button>
                        </div>

                        {/* Motivo da recusa */}
                        {aRecusar === p.id && (
                            <div className="flex flex-wrap gap-2 mt-3">
                                <input
                                    autoFocus
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && recusar(p)}
                                    placeholder={t('aprovacoes.motivoPlaceholder')}
                                    className={`${campo} flex-1 min-w-50 px-3 focus:border-red-400 dark:text-gray-200`}
                                />
                                <button
                                    onClick={() => recusar(p)}
                                    disabled={ocupado}
                                    className="h-9 px-4 rounded-lg bg-red-600 text-[13px] font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
                                >
                                    {t('aprovacoes.confirmarRecusa')}
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}