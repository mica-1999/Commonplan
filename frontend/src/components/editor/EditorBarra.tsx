import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import type { Vista } from '../../types/editor';
import type { Projeto } from '../../types/projetos';
import { useClickOutside } from '../reusable/ClickOutside';

type Props = {
    projeto: Projeto;
    vista: Vista;
    setVista: (v: Vista) => void;
    colisoes: number;
    podeGerirEquipa: boolean;
    onEquipa: () => void;
    onVerColisoes: () => void;
    podeCriarSnapshot: boolean;
    onCriarSnapshot: () => void;
    onSnapshots: () => void;
};

const vistas: Vista[] = ['2D', '3D'];

const botaoSecundario = "flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer";

export default function EditorBarra({
    projeto,
    vista,
    setVista,
    colisoes,
    podeGerirEquipa,
    onEquipa,
    onVerColisoes,
    podeCriarSnapshot,
    onCriarSnapshot,
    onSnapshots,
}: Props) {
    const navigate = useNavigate();
    const { t } = useTheme();
    const temColisoes = colisoes > 0;

    // Cartão "Não é possível criar o snapshot" (com colisões ativas)
    const [bloqueado, setBloqueado] = useState(false);
    const cartaoRef = useRef<HTMLDivElement>(null);
    useClickOutside(cartaoRef, setBloqueado);

    // Com colisões nem chega a pedir ao servidor
    const aoCriarSnapshot = () => {
        if (temColisoes) setBloqueado(true);
        else onCriarSnapshot();
    };

    const verColisoesDoCartao = () => {
        setBloqueado(false);
        onVerColisoes();
    };

    return (
        <div className="h-16 shrink-0 grid grid-cols-[1fr_auto_1fr] items-center px-8 bg-white border-b border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {/* Voltar + nome */}
            <div className="flex items-center gap-4 min-w-0">
                <button
                    onClick={() => navigate('/projetos')}
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand dark:text-gray-400 dark:hover:text-brand-dark cursor-pointer"
                >
                    <i className="ri-arrow-left-line"></i>
                    {t('navbar.projetos')}
                </button>
                <span className="w-px h-7 bg-slate-200 dark:bg-gray-700"></span>
                <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-800 truncate dark:text-white">{projeto.nome}</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                        {t(`projetos.estados.${projeto.estado}`)} · {t('editor.guardado')}
                    </p>
                </div>
            </div>

            {/* 2D / 3D */}
            <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-gray-700">
                {vistas.map((v) => (
                    <button
                        key={v}
                        onClick={() => setVista(v)}
                        className={`w-14 h-7 rounded-md text-[13px] cursor-pointer transition-colors ${
                            vista === v
                                ? 'bg-white font-semibold text-slate-800 shadow-sm dark:bg-gray-900 dark:text-white'
                                : 'font-medium text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white'
                        }`}
                    >
                        {v}
                    </button>
                ))}
            </div>

            {/* Colisões + equipa + snapshots */}
            <div className="flex items-center justify-end gap-3">
                <button
                    onClick={onVerColisoes}
                    disabled={!temColisoes}
                    className={`flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium ${
                        temColisoes
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer dark:bg-red-500/15 dark:text-red-400 dark:hover:bg-red-500/25'
                            : 'bg-emerald-50 text-emerald-600 cursor-default dark:bg-emerald-500/15 dark:text-emerald-400'
                    }`}
                >
                    <i className={temColisoes ? 'ri-error-warning-fill' : 'ri-checkbox-circle-fill'}></i>
                    {temColisoes
                        ? `${colisoes} ${t(colisoes === 1 ? 'editor.colisaoAtiva' : 'editor.colisoesAtivas')}`
                        : t('editor.semColisoes')}
                </button>

                {podeGerirEquipa && (
                    <button onClick={onEquipa} className={botaoSecundario}>
                        <i className="ri-team-line"></i>
                        {t('equipa.botao')}
                    </button>
                )}

                <button onClick={onSnapshots} className={botaoSecundario}>
                    <i className="ri-history-line"></i>
                    {t('editor.snapshots')}
                </button>

                {podeCriarSnapshot && (
                    <div ref={cartaoRef} className="relative">
                        <button
                            onClick={aoCriarSnapshot}
                            className={`flex items-center gap-1.5 h-9 px-4 rounded-lg text-[13px] font-semibold cursor-pointer ${
                                temColisoes
                                    ? 'bg-slate-200 text-slate-400 dark:bg-gray-700 dark:text-gray-500'
                                    : 'text-white bg-linear-to-r from-brand to-brand-light shadow-md shadow-brand/20 hover:opacity-90'
                            }`}
                        >
                            <i className="ri-camera-line"></i>
                            {t('editor.criarSnapshot')}
                        </button>

                        {/* Cartão de bloqueio */}
                        {bloqueado && (
                            <div className="absolute right-0 top-11 z-30 w-85 p-4 rounded-xl border border-red-200 bg-white shadow-xl dark:bg-gray-800 dark:border-red-500/40">
                                <div className="flex gap-3">
                                    <i className="ri-error-warning-fill text-xl text-red-500"></i>
                                    <div>
                                        <p className="text-[15px] font-semibold text-slate-800 dark:text-white">{t('snapshots.bloqueadoTitulo')}</p>
                                        <p className="mt-1 text-[13px] text-slate-500 dark:text-gray-400">{t('snapshots.bloqueadoTexto')}</p>
                                        <button
                                            onClick={verColisoesDoCartao}
                                            className="mt-3 flex items-center gap-1 text-[13px] font-medium text-brand hover:underline cursor-pointer dark:text-brand-dark"
                                        >
                                            {t('snapshots.verColisoes')} <i className="ri-arrow-right-line"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}