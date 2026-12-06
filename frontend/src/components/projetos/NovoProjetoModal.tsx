import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../reusable/ClickOutside';
import { showToast } from '../reusable/Toasters';
import type { Projeto } from '../../types/projetos';
import { criarProjeto } from '../../api/projetos';
import { getClientes, type Cliente } from '../../api/utilizadores';

type Props = {
    aberto: boolean;
    fechar: () => void;
    onCriar: (projeto: Projeto) => void;
};

const input = "w-full h-[42px] rounded-lg border bg-white px-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:text-white dark:focus:border-brand-dark dark:focus:ring-brand-dark/20";

export default function NovoProjetoModal({ aberto, fechar, onCriar }: Props) {
    const { t, theme } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);

    const [nome, setNome] = useState('');
    const [clienteId, setClienteId] = useState('');
    const [largura, setLargura] = useState('');
    const [comprimento, setComprimento] = useState('');
    const [erros, setErros] = useState<Record<string, string>>({});

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [aGuardar, setAGuardar] = useState(false);

    // Carrega os clientes quando o modal abre
    useEffect(() => {
        if (aberto) getClientes().then(setClientes).catch(() => setClientes([]));
    }, [aberto]);

    // Fecha ao clicar fora e com a tecla Esc
    useClickOutside(modalRef, (open) => { if (!open && aberto) fecharELimpar(); });
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && aberto) fecharELimpar(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    function fecharELimpar() {
        setNome(''); setClienteId(''); setLargura(''); setComprimento(''); setErros({});
        fechar();
    }

    async function criar(e: React.FormEvent) {
        e.preventDefault();

        // Validação
        const novosErros: Record<string, string> = {};
        if (!nome.trim()) novosErros.nome = t('novoProjeto.erros.nome');
        if (!clienteId) novosErros.cliente = t('novoProjeto.erros.cliente');
        if (!(Number(largura) > 0)) novosErros.largura = t('novoProjeto.erros.dimensao');
        if (!(Number(comprimento) > 0)) novosErros.comprimento = t('novoProjeto.erros.dimensao');
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) return;

        // Guarda no backend
        setAGuardar(true);
        try {
            const novo = await criarProjeto({
                nome: nome.trim(),
                clienteId,
                largura: Number(largura),
                comprimento: Number(comprimento),
            });
            onCriar(novo);
            showToast('success', t('novoProjeto.sucesso'), theme);
            fecharELimpar();
        } catch {
            showToast('error', t('novoProjeto.erroCriar'), theme);
        } finally {
            setAGuardar(false);
        }
    }

    if (!aberto) return null;

    const borda = (campo: string) => erros[campo] ? 'border-red-400' : 'border-slate-200 dark:border-gray-700';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-[520px] rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('novoProjeto.titulo')}</h2>
                    <button onClick={fecharELimpar} className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer" aria-label={t('novoProjeto.cancelar')}>
                        <i className="ri-close-line text-2xl"></i>
                    </button>
                </div>

                <form onSubmit={criar} noValidate>
                    <div className="px-6 py-5 space-y-4">
                        {/* Nome */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5">{t('novoProjeto.nome')}</label>
                            <input autoFocus value={nome} onChange={(e) => setNome(e.target.value)} placeholder={t('novoProjeto.nomePlaceholder')} className={`${input} ${borda('nome')}`} />
                            {erros.nome && <p className="text-xs text-red-500 mt-1">{erros.nome}</p>}
                        </div>

                        {/* Cliente */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5">{t('novoProjeto.cliente')}</label>
                            <div className="relative">
                                <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className={`${input} ${borda('cliente')} appearance-none pr-10 cursor-pointer ${clienteId ? '' : 'text-slate-400'}`}>
                                    <option value="">{t('novoProjeto.clientePlaceholder')}</option>
                                    {clientes.map((c) => (
                                        <option key={c.id} value={c.id}>{c.nome}{c.empresa ? ` · ${c.empresa}` : ''}</option>
                                    ))}
                                </select>
                                <i className="ri-arrow-down-s-line absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                            </div>
                            {erros.cliente && <p className="text-xs text-red-500 mt-1">{erros.cliente}</p>}
                        </div>

                        {/* Planta */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5">{t('novoProjeto.planta')}</label>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-lg border-2 border-brand bg-blue-50 p-3 dark:border-brand-dark dark:bg-brand-dark/10">
                                    <p className="flex items-center gap-1.5 text-sm font-semibold text-brand dark:text-brand-dark">
                                        <i className="ri-check-line"></i>{t('novoProjeto.emBranco')}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">{t('novoProjeto.emBrancoDesc')}</p>
                                </div>
                                <div className="rounded-lg border border-slate-200 p-3 opacity-60 cursor-not-allowed dark:border-gray-700" title={t('novoProjeto.brevemente')}>
                                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-gray-300">
                                        <i className="ri-upload-cloud-2-fill"></i>{t('novoProjeto.importar')}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">{t('novoProjeto.brevemente')}</p>
                                </div>
                            </div>
                        </div>

                        {/* Dimensões */}
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { id: 'largura', valor: largura, set: setLargura },
                                { id: 'comprimento', valor: comprimento, set: setComprimento },
                            ].map((campo) => (
                                <div key={campo.id}>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5">{t(`novoProjeto.${campo.id}`)}</label>
                                    <div className="relative">
                                        <input type="number" min="0" step="0.1" value={campo.valor} onChange={(e) => campo.set(e.target.value)} placeholder="0" className={`${input} ${borda(campo.id)} pr-10`} />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400 pointer-events-none">m</span>
                                    </div>
                                    {erros[campo.id] && <p className="text-xs text-red-500 mt-1">{erros[campo.id]}</p>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Rodapé */}
                    <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-gray-700">
                        <button type="button" onClick={fecharELimpar} className="h-10 px-5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer">
                            {t('novoProjeto.cancelar')}
                        </button>
                        <button type="submit" disabled={aGuardar} className="h-10 px-5 rounded-lg bg-gradient-to-r from-brand to-brand-light text-sm font-semibold text-white shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                            {t('novoProjeto.criar')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}