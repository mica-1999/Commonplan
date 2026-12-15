import { useMemo, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { camadasEditor, tiposElemento } from '../../data/layoutData';
import type { Elemento, Especialidade } from '../../types/editor';

type Props = {
    elementos: Elemento[];
    camadasVisiveis: Record<Especialidade, boolean>;
    toggleCamada: (camada: Especialidade) => void;
    camadaEditavel: Especialidade | null;
    editaTudo: boolean; // administrador: todas as camadas
    onNovaArea: () => void;
};

const titulo = "text-xs font-semibold tracking-wider uppercase text-slate-400";

const camadaEstilo = {
    editavel: 'bg-blue-50 border-blue-200 hover:bg-blue-100/60 hover:border-blue-300 dark:bg-brand-dark/10 dark:border-brand-dark/40 dark:hover:bg-brand-dark/20 dark:hover:border-brand-dark/70 dark:hover:shadow-[0_0_12px_rgba(91,141,239,0.25)]',
    normal: 'border-transparent hover:bg-blue-50 hover:border-blue-100 dark:hover:bg-gray-700/60 dark:hover:border-gray-600',
};

const tileEstilo = {
    permitido: 'cursor-pointer transition-all duration-150 hover:bg-blue-50 hover:border-blue-200 hover:text-brand dark:hover:bg-brand-dark/10 dark:hover:border-brand-dark/50 dark:hover:text-brand-dark dark:hover:shadow-[0_0_12px_rgba(91,141,239,0.2)]',
    bloqueado: 'opacity-50 cursor-not-allowed',
};

export default function CamadasPainel({ elementos, camadasVisiveis, toggleCamada, camadaEditavel, editaTudo, onNovaArea }: Props) {
    const { t } = useTheme();
    const [pesquisa, setPesquisa] = useState('');

    // Nº de elementos por camada
    const totais = useMemo(() => {
        const contagem: Partial<Record<Especialidade, number>> = {};
        for (const e of elementos) contagem[e.camada] = (contagem[e.camada] ?? 0) + 1;
        return contagem;
    }, [elementos]);

    // Biblioteca filtrada pela pesquisa
    const termo = pesquisa.trim().toLowerCase();
    const tiposVisiveis = tiposElemento.filter((tp) => t(`editor.tipos.${tp.tipo}`).toLowerCase().includes(termo));

    return (
        <aside className="flex flex-col overflow-y-auto bg-white border-r border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {/* ---------- Camadas ---------- */}
            <section className="px-3 pt-5 pb-4 border-b border-slate-200 dark:border-gray-700">
                <h2 className={`${titulo} px-2 mb-2`}>{t('editor.camadasTitulo')}</h2>

                <ul className="space-y-1">
                    {camadasEditor.map((c) => {
                        const visivel = camadasVisiveis[c.id];
                        const editavel = editaTudo || c.id === camadaEditavel;

                        return (
                            <li
                                key={c.id}
                                className={`group flex items-center gap-3 h-10 px-3 rounded-lg border transition-all duration-150 ${editavel ? camadaEstilo.editavel : camadaEstilo.normal}`}
                            >
                                <button
                                    onClick={() => toggleCamada(c.id)}
                                    aria-label={t(visivel ? 'editor.ocultar' : 'editor.mostrar')}
                                    className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-gray-200 cursor-pointer"
                                >
                                    <i className={visivel ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                                </button>

                                <span className={`w-2.5 h-2.5 rounded-full ${c.cor} ${visivel ? '' : 'opacity-40'}`}></span>

                                <span
                                    className={`flex-1 text-sm truncate ${editavel ? 'font-semibold' : ''} ${
                                        visivel ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-gray-500'
                                    }`}
                                >
                                    {t(`editor.camadas.${c.id}`)}
                                </span>

                                <span className="text-xs font-medium text-slate-400">{totais[c.id] ?? 0}</span>

                                {editavel ? (
                                    <i className="ri-pencil-line text-brand dark:text-brand-dark" title={t('editor.podeEditar')}></i>
                                ) : (
                                    <i className="ri-lock-line text-slate-300 dark:text-gray-600" title={t('editor.soConsulta')}></i>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>

            {/* ---------- Elementos ---------- */}
            <section className="px-5 pt-5 pb-6">
                <div className="flex items-center justify-between mb-3">
                    <h2 className={titulo}>{t('editor.elementosTitulo')}</h2>

                    {/* Só quem edita a Arquitetura (ou o administrador) desenha áreas */}
                    {(editaTudo || camadaEditavel === 'Arquitetura') && (
                        <button
                            onClick={onNovaArea}
                            className="flex items-center gap-1 text-[13px] font-medium text-brand hover:text-brand-hover dark:text-brand-dark cursor-pointer"
                        >
                            <i className="ri-add-line"></i>
                            {t('editor.area')}
                        </button>
                    )}
                </div>

                {/* Pesquisa */}
                <div className="relative mb-3">
                    <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400"></i>
                    <input
                        value={pesquisa}
                        onChange={(e) => setPesquisa(e.target.value)}
                        placeholder={t('editor.procurarElemento')}
                        className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-brand dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200 dark:focus:border-brand-dark"
                    />
                </div>

                {/* Biblioteca: só se arrastam os da própria camada */}
                <div className="grid grid-cols-2 gap-2">
                    {tiposVisiveis.map((tp) => {
                        const permitido = editaTudo || tp.camada === camadaEditavel;

                        return (
                            <div
                                key={tp.tipo}
                                draggable={permitido}
                                onDragStart={(e) => e.dataTransfer.setData('tipo', tp.tipo)}
                                title={permitido ? '' : `${t('editor.soCamada')} ${t(`editor.camadas.${tp.camada}`)}`}
                                className={`relative flex flex-col items-center justify-center gap-1.5 h-19 rounded-lg border border-slate-200 bg-white text-slate-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 ${
                                    permitido ? tileEstilo.permitido : tileEstilo.bloqueado
                                }`}
                            >
                                {!permitido && <i className="ri-lock-line absolute top-1.5 right-2 text-xs text-slate-400"></i>}
                                <i className={`${tp.icon} text-xl`}></i>
                                <span className="text-[13px]">{t(`editor.tipos.${tp.tipo}`)}</span>
                            </div>
                        );
                    })}
                </div>

                <p className="mt-3 text-xs text-slate-400">
                    {t(camadaEditavel || editaTudo ? 'editor.arraste' : 'editor.soVisualizar')}
                </p>
            </section>
        </aside>
    );
}