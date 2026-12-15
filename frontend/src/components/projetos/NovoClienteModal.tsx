import { useEffect, useRef, useState } from 'react';
import { criarCliente } from '../../api/utilizadores';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../reusable/ClickOutside';
import { showToast } from '../reusable/Toasters';

type Props = {
    aberto: boolean;
    fechar: () => void;
};

const input = "w-full h-10.5 rounded-lg border bg-white px-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:text-white dark:focus:border-brand-dark dark:focus:ring-brand-dark/20";
const label = "block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1.5";

function Erro({ texto }: { texto?: string }) {
    return texto ? <p className="text-xs text-red-500 mt-1">{texto}</p> : null;
}

// O administrador cria a conta de um cliente (responsável pelo espaço) novo
export default function NovoClienteModal({ aberto, fechar }: Props) {
    const { t, theme } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [empresa, setEmpresa] = useState('');
    const [password, setPassword] = useState('');
    const [erros, setErros] = useState<Record<string, string>>({});
    const [aGuardar, setAGuardar] = useState(false);

    // Fecha ao clicar fora e com a tecla Esc
    useClickOutside(modalRef, (open) => { if (!open && aberto) fecharELimpar(); });
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && aberto) fecharELimpar(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    function fecharELimpar() {
        setNome('');
        setEmail('');
        setEmpresa('');
        setPassword('');
        setErros({});
        fechar();
    }

    async function criar(e: React.FormEvent) {
        e.preventDefault();

        // Validação
        const novosErros: Record<string, string> = {};
        if (!nome.trim()) novosErros.nome = t('novoCliente.erros.nome');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) novosErros.email = t('novoCliente.erros.email');
        if (password.length < 6) novosErros.password = t('novoCliente.erros.password');
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) return;

        setAGuardar(true);
        try {
            await criarCliente({ nome: nome.trim(), email: email.trim(), empresa: empresa.trim(), password });
            showToast('success', t('novoCliente.sucesso'), theme);
            fecharELimpar();
        } catch (erro) {
            const jaExiste = erro instanceof Error && erro.message === 'existe';
            showToast('error', t(jaExiste ? 'novoCliente.erroExiste' : 'novoCliente.erro'), theme);
        } finally {
            setAGuardar(false);
        }
    }

    if (!aberto) return null;

    const borda = (campo: string) => (erros[campo] ? 'border-red-400' : 'border-slate-200 dark:border-gray-700');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-115 rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                {/* Cabeçalho */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t('novoCliente.titulo')}</h2>
                        <p className="text-xs text-slate-500 dark:text-gray-400">{t('novoCliente.subtitulo')}</p>
                    </div>
                    <button
                        onClick={fecharELimpar}
                        aria-label={t('novoCliente.cancelar')}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 cursor-pointer"
                    >
                        <i className="ri-close-line text-2xl"></i>
                    </button>
                </div>

                <form onSubmit={criar} noValidate>
                    <div className="px-6 py-5 space-y-4">
                        <div>
                            <label className={label}>{t('novoCliente.nome')}</label>
                            <input
                                autoFocus
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder={t('novoCliente.nomePlaceholder')}
                                className={`${input} ${borda('nome')}`}
                            />
                            <Erro texto={erros.nome} />
                        </div>

                        <div>
                            <label className={label}>{t('novoCliente.email')}</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t('novoCliente.emailPlaceholder')}
                                className={`${input} ${borda('email')}`}
                            />
                            <Erro texto={erros.email} />
                        </div>

                        <div>
                            <label className={label}>{t('novoCliente.empresa')}</label>
                            <input
                                value={empresa}
                                onChange={(e) => setEmpresa(e.target.value)}
                                placeholder={t('novoCliente.empresaPlaceholder')}
                                className={`${input} border-slate-200 dark:border-gray-700`}
                            />
                        </div>

                        <div>
                            <label className={label}>{t('novoCliente.password')}</label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`${input} ${borda('password')}`}
                            />
                            {erros.password ? (
                                <Erro texto={erros.password} />
                            ) : (
                                <p className="text-xs text-slate-500 mt-1 dark:text-gray-400">{t('novoCliente.passwordAjuda')}</p>
                            )}
                        </div>
                    </div>

                    {/* Rodapé */}
                    <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={fecharELimpar}
                            className="h-10 px-5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 cursor-pointer"
                        >
                            {t('novoCliente.cancelar')}
                        </button>
                        <button
                            type="submit"
                            disabled={aGuardar}
                            className="h-10 px-5 rounded-lg bg-linear-to-r from-brand to-brand-light text-sm font-semibold text-white shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {t('novoCliente.criar')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}