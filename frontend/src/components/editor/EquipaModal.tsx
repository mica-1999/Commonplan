import { useEffect, useRef, useState } from 'react';
import { getMembros, guardarMembros } from '../../api/projetos';
import { getPessoasEquipa } from '../../api/utilizadores';
import { useTheme } from '../../context/ThemeContext';
import { camadasEditor } from '../../data/layoutData';
import type { Membro } from '../../types/projetos';
import { useClickOutside } from '../reusable/ClickOutside';
import { showToast } from '../reusable/Toasters';

type Props = {
    aberto: boolean;
    fechar: () => void;
    projetoId: string;
};

export default function EquipaModal({ aberto, fechar, projetoId }: Props) {
    const { t, theme } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);
    const pesquisaRef = useRef<HTMLDivElement>(null);

    const [pessoas, setPessoas] = useState<Membro[]>([]);
    const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
    const [pesquisa, setPesquisa] = useState('');
    const [dropdownAberto, setDropdownAberto] = useState(false);
    const [aCarregar, setACarregar] = useState(true);
    const [aGuardar, setAGuardar] = useState(false);

    // Carrega as pessoas disponíveis e a equipa atual quando o modal abre
    useEffect(() => {
        if (!aberto) return;
        setACarregar(true);
        Promise.all([getPessoasEquipa(), getMembros(projetoId)])
            .then(([todas, membros]) => {
                setPessoas(todas);
                setSelecionados(new Set(membros.map((m) => m.id)));
            })
            .catch(() => showToast('error', t('equipa.erroCarregar'), theme))
            .finally(() => setACarregar(false));
    }, [aberto, projetoId]);

    // Fecha o dropdown / o modal ao clicar fora
    useClickOutside(pesquisaRef, setDropdownAberto);
    useClickOutside(modalRef, (open) => { if (!open && aberto) fecharELimpar(); });

    // Esc fecha primeiro o dropdown, depois o modal
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape' || !aberto) return;
            if (dropdownAberto) setDropdownAberto(false);
            else fecharELimpar();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    function fecharELimpar() {
        setPesquisa('');
        setDropdownAberto(false);
        fechar();
    }

    // Adiciona ou remove uma pessoa da equipa
    function alternar(id: string) {
        setSelecionados((anterior) => {
            const novo = new Set(anterior);
            if (novo.has(id)) novo.delete(id);
            else novo.add(id);
            return novo;
        });
    }

    async function guardar() {
        setAGuardar(true);
        try {
            await guardarMembros(projetoId, [...selecionados]);
            showToast('success', t('equipa.guardada'), theme);
            fecharELimpar();
        } catch {
            showToast('error', t('equipa.erroGuardar'), theme);
        } finally {
            setAGuardar(false);
        }
    }

    // Texto e cor de cada pessoa: especialidade (técnico) ou Arquitetura (projetista)
    const funcao = (p: Membro) => (p.especialidade ? t(`editor.camadas.${p.especialidade}`) : t('papeis.Projetista'));
    const cor = (p: Membro) => camadasEditor.find((c) => c.id === (p.especialidade ?? 'Arquitetura'))?.cor ?? 'bg-slate-400';

    const termo = pesquisa.trim().toLowerCase();
    const filtradas = pessoas.filter((p) => !termo || p.nome.toLowerCase().includes(termo) || funcao(p).toLowerCase().includes(termo));
    const equipa = pessoas.filter((p) => selecionados.has(p.id));

    if (!aberto) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-130 rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('equipa.titulo')}</h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400">{t('equipa.subtitulo')}</p>
                    </div>
                    <button
                        onClick={fecharELimpar}
                        aria-label={t('equipa.cancelar')}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer"
                    >
                        <i className="ri-close-line text-2xl"></i>
                    </button>
                </div>

                <div className="px-6 py-5 min-h-65">
                    {aCarregar ? (
                        <div className="flex justify-center py-16">
                            <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
                        </div>
                    ) : (
                        <>
                            {/* Pesquisa com dropdown de checkboxes */}
                            <div ref={pesquisaRef} className="relative">
                                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                                <input
                                    value={pesquisa}
                                    onChange={(e) => {
                                        setPesquisa(e.target.value);
                                        setDropdownAberto(true);
                                    }}
                                    onFocus={() => setDropdownAberto(true)}
                                    placeholder={t('equipa.pesquisar')}
                                    className="w-full h-10.5 pl-11 pr-4 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:focus:border-brand-dark"
                                />

                                {dropdownAberto && (
                                    <ul className="absolute z-10 left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:bg-gray-800 dark:border-gray-700">
                                        {filtradas.length === 0 && (
                                            <li className="px-4 py-3 text-sm text-slate-400">{t('equipa.semResultados')}</li>
                                        )}
                                        {filtradas.map((p) => (
                                            <li key={p.id}>
                                                <label className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700/60">
                                                    <input
                                                        type="checkbox"
                                                        checked={selecionados.has(p.id)}
                                                        onChange={() => alternar(p.id)}
                                                        className="w-4 h-4 accent-brand cursor-pointer"
                                                    />
                                                    <span className="flex-1 text-sm text-slate-800 dark:text-white">{p.nome}</span>
                                                    <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400">
                                                        <span className={`w-2 h-2 rounded-full ${cor(p)}`}></span>
                                                        {funcao(p)}
                                                    </span>
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {/* Equipa atual (chips) */}
                            <p className="mt-5 mb-2 text-xs font-semibold tracking-wider uppercase text-slate-400">
                                {t('equipa.membros')} ({equipa.length})
                            </p>

                            {equipa.length === 0 ? (
                                <p className="text-sm text-slate-400">{t('equipa.vazia')}</p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {equipa.map((p) => (
                                        <span
                                            key={p.id}
                                            className="flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full border border-slate-200 bg-slate-50 text-[13px] text-slate-700 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
                                        >
                                            <span className={`w-2 h-2 rounded-full ${cor(p)}`}></span>
                                            {p.nome}
                                            <span className="text-xs text-slate-400">· {funcao(p)}</span>
                                            <button
                                                onClick={() => alternar(p.id)}
                                                aria-label={t('equipa.remover')}
                                                className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-gray-700 cursor-pointer"
                                            >
                                                <i className="ri-close-line"></i>
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Rodapé */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-gray-700">
                    <button
                        onClick={fecharELimpar}
                        className="h-10 px-5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer"
                    >
                        {t('equipa.cancelar')}
                    </button>
                    <button
                        onClick={guardar}
                        disabled={aGuardar || aCarregar}
                        className="h-10 px-5 rounded-lg bg-linear-to-r from-brand to-brand-light text-sm font-semibold text-white shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {t('equipa.guardar')}
                    </button>
                </div>
            </div>
        </div>
    );
}