import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../reusable/ClickOutside';
import { showToast } from '../reusable/Toasters';
import { criarNota } from '../../api/notas';
import type { Nota } from '../../types/notas';
import type { Projeto } from '../../types/projetos';

type Props = {
    aberto: boolean;
    fechar: () => void;
    projetos: Projeto[];
    projetoInicial: string | null;
    onCriar: (nota: Nota) => void;
};

const input = "w-full rounded-lg border bg-white px-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:text-white dark:focus:border-brand-dark dark:focus:ring-brand-dark/20";

export default function NovaNotaModal({ aberto, fechar, projetos, projetoInicial, onCriar }: Props) {
    const { t, theme } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);

    const [projetoId, setProjetoId] = useState(projetoInicial ?? '');
    const [titulo, setTitulo] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [local, setLocal] = useState('');
    const [erros, setErros] = useState<Record<string, string>>({});
    const [aGuardar, setAGuardar] = useState(false);

    // Ao abrir, começa no projeto que está selecionado na página
    useEffect(() => {
        if (aberto) setProjetoId(projetoInicial ?? projetos[0]?.id ?? '');
    }, [aberto, projetoInicial, projetos]);

    useClickOutside(modalRef, (open) => { if (!open && aberto) fecharELimpar(); });

    function fecharELimpar() {
        setTitulo(''); setMensagem(''); setLocal(''); setErros({});
        fechar();
    }

    async function enviar(e: React.FormEvent) {
        e.preventDefault();

        const novosErros: Record<string, string> = {};
        if (!titulo.trim()) novosErros.titulo = t('novaNota.erros.titulo');
        if (!mensagem.trim()) novosErros.mensagem = t('novaNota.erros.mensagem');
        if (!local.trim()) novosErros.local = t('novaNota.erros.local');
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) return;

        setAGuardar(true);
        try {
            const nota = await criarNota({ projetoId, titulo: titulo.trim(), mensagem: mensagem.trim(), local: local.trim() });
            onCriar(nota);
            showToast('success', t('novaNota.sucesso'), theme);
            fecharELimpar();
        } catch {
            showToast('error', t('novaNota.erro'), theme);
        } finally {
            setAGuardar(false);
        }
    }

    if (!aberto) return null;

    const borda = (campo: string) => erros[campo] ? 'border-red-400' : 'border-slate-200 dark:border-gray-700';
    const label = "block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-[520px] rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('novaNota.titulo')}</h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400">{t('novaNota.subtitulo')}</p>
                    </div>
                    <button onClick={fecharELimpar} className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer">
                        <i className="ri-close-line text-2xl"></i>
                    </button>
                </div>

                <form onSubmit={enviar} noValidate>
                    <div className="px-6 py-5 space-y-4">
                        {/* Projeto: só aparece se o cliente tiver mais do que um */}
                        {projetos.length > 1 && (
                            <div>
                                <label className={label}>{t('novaNota.projeto')}</label>
                                <div className="relative">
                                    <select value={projetoId} onChange={(e) => setProjetoId(e.target.value)} className={`${input} h-[42px] border-slate-200 dark:border-gray-700 appearance-none pr-10 cursor-pointer`}>
                                        {projetos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
                                    </select>
                                    <i className="ri-arrow-down-s-line absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className={label}>{t('novaNota.assunto')}</label>
                            <input autoFocus value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={t('novaNota.assuntoPlaceholder')} className={`${input} h-[42px] ${borda('titulo')}`} />
                            {erros.titulo && <p className="text-xs text-red-500 mt-1">{erros.titulo}</p>}
                        </div>

                        <div>
                            <label className={label}>{t('novaNota.onde')}</label>
                            <input value={local} onChange={(e) => setLocal(e.target.value)} placeholder={t('novaNota.ondePlaceholder')} className={`${input} h-[42px] ${borda('local')}`} />
                            {erros.local && <p className="text-xs text-red-500 mt-1">{erros.local}</p>}
                        </div>

                        <div>
                            <label className={label}>{t('novaNota.mensagem')}</label>
                            <textarea value={mensagem} onChange={(e) => setMensagem(e.target.value)} rows={4} placeholder={t('novaNota.mensagemPlaceholder')} className={`${input} py-2.5 resize-none ${borda('mensagem')}`} />
                            {erros.mensagem && <p className="text-xs text-red-500 mt-1">{erros.mensagem}</p>}
                        </div>

                        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400">
                            <i className="ri-information-line"></i>{t('novaNota.info')}
                        </p>
                    </div>

                    <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-gray-700">
                        <button type="button" onClick={fecharELimpar} className="h-10 px-5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer">
                            {t('novaNota.cancelar')}
                        </button>
                        <button type="submit" disabled={aGuardar} className="h-10 px-5 rounded-lg bg-gradient-to-r from-brand to-brand-light text-sm font-semibold text-white shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                            {t('novaNota.enviar')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}