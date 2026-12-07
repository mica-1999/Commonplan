import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useClickOutside } from '../reusable/ClickOutside';

type Props = {
    aberto: boolean;
    nomeInicial: string;
    dimensoes: { largura: number; comprimento: number } | null;
    editar: boolean; // false = nova área, true = renomear/eliminar
    fechar: () => void;
    onConfirmar: (nome: string) => void;
    onEliminar: () => void;
};

export default function AreaModal({ aberto, nomeInicial, dimensoes, editar, fechar, onConfirmar, onEliminar }: Props) {
    const { t } = useTheme();
    const modalRef = useRef<HTMLDivElement>(null);
    const [nome, setNome] = useState('');

    // Preenche o nome sempre que abre
    useEffect(() => {
        if (aberto) setNome(nomeInicial);
    }, [aberto, nomeInicial]);

    // Fecha ao clicar fora e com a tecla Esc
    useClickOutside(modalRef, (open) => { if (!open && aberto) fechar(); });
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && aberto) fechar(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    if (!aberto) return null;

    const confirmar = (e: React.FormEvent) => {
        e.preventDefault();
        if (nome.trim()) onConfirmar(nome.trim());
    };

    const area = dimensoes ? Math.round(dimensoes.largura * dimensoes.comprimento) : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div ref={modalRef} className="w-full max-w-95 rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
                <form onSubmit={confirmar}>
                    {/* Título + nome */}
                    <div className="px-6 pt-5 pb-4">
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                            {t(editar ? 'area.editarTitulo' : 'area.novaTitulo')}
                        </h2>
                        {dimensoes && (
                            <p className="text-xs text-slate-500 mt-0.5 dark:text-gray-400">
                                {dimensoes.largura} × {dimensoes.comprimento} m · {area} m²
                            </p>
                        )}

                        <label className="block text-sm font-medium text-slate-600 mt-4 mb-1.5 dark:text-gray-300">{t('area.nome')}</label>
                        <input
                            autoFocus
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            placeholder={t('area.nomePlaceholder')}
                            className="w-full h-10.5 rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                        />
                    </div>

                    {/* Rodapé */}
                    <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-100 dark:border-gray-700">
                        {editar && (
                            <button
                                type="button"
                                onClick={onEliminar}
                                className="h-10 px-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                                <i className="ri-delete-bin-line mr-1"></i>
                                {t('area.eliminar')}
                            </button>
                        )}
                        <span className="flex-1"></span>
                        <button
                            type="button"
                            onClick={fechar}
                            className="h-10 px-4 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            {t('area.cancelar')}
                        </button>
                        <button
                            type="submit"
                            disabled={!nome.trim()}
                            className="h-10 px-4 rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover cursor-pointer disabled:opacity-50 dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                        >
                            {t(editar ? 'area.guardar' : 'area.criar')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}