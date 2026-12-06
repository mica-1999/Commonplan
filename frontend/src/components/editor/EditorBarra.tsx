import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import type { Projeto } from '../../types/projetos';
import type { Vista } from '../../types/editor';

type Props = {
    projeto: Projeto;
    vista: Vista;
    setVista: (v: Vista) => void;
    colisoes: number;
    podeGerirEquipa: boolean;
    onEquipa: () => void;
};

export default function EditorBarra({ projeto, vista, setVista, colisoes, podeGerirEquipa, onEquipa }: Props) {
    const navigate = useNavigate();
    const { t } = useTheme();
    const temColisoes = colisoes > 0;

    return (
        <div className="h-16 shrink-0 grid grid-cols-[1fr_auto_1fr] items-center px-8 bg-white border-b border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {/* Voltar + nome */}
            <div className="flex items-center gap-4 min-w-0">
                <button onClick={() => navigate('/projetos')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand dark:text-gray-400 dark:hover:text-brand-dark cursor-pointer">
                    <i className="ri-arrow-left-line"></i>{t('navbar.projetos')}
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
                {(['2D', '3D'] as Vista[]).map((v) => (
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

            {/* Colisões + snapshots */}
            <div className="flex items-center justify-end gap-3">
                <span className={`flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium ${
                    temColisoes
                        ? 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
                        : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                }`}>
                    <i className={temColisoes ? 'ri-error-warning-fill' : 'ri-checkbox-circle-fill'}></i>
                    {temColisoes
                        ? `${colisoes} ${t(colisoes === 1 ? 'editor.colisaoAtiva' : 'editor.colisoesAtivas')}`
                        : t('editor.semColisoes')}
                </span>

                {podeGerirEquipa && (
                    <button onClick={onEquipa} className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer">
                        <i className="ri-team-line"></i>{t('equipa.botao')}
                    </button>
                )}

                <button className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer">
                    <i className="ri-history-line"></i>{t('editor.snapshots')}
                </button>

                <button
                    disabled={temColisoes}
                    className="flex items-center gap-1.5 h-9 px-4 rounded-lg text-[13px] font-semibold text-white bg-gradient-to-r from-brand to-brand-light shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed dark:disabled:from-gray-700 dark:disabled:to-gray-700"
                >
                    <i className="ri-camera-line"></i>{t('editor.criarSnapshot')}
                </button>
            </div>
        </div>
    );
}