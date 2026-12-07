import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { camadasEditor, iconeTipo } from '../../data/layoutData';
import type { Area, Elemento } from '../../types/editor';

type Props = {
    elemento: Elemento | null;
    areas: Area[];
    podeEditar: boolean;
    onGuardar: (dados: Partial<Elemento>) => void;
    onDuplicar: () => void;
    onEliminar: () => void;
    colisoes: Elemento[];
};

// Campos numéricos (metros e graus)
const camposNumericos = [
    { id: 'largura', unidade: 'm' },
    { id: 'profundidade', unidade: 'm' },
    { id: 'altura', unidade: 'm' },
    { id: 'rotacao', unidade: '°' },
] as const;

const input = "w-full h-[38px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:disabled:bg-gray-800 dark:disabled:text-gray-400";
const soLeitura = `${input} flex items-center bg-slate-50 text-slate-600 dark:bg-gray-800 dark:text-gray-300`;
const label = "block text-[13px] font-medium text-slate-600 dark:text-gray-300 mb-1.5";
const tituloClasse = "text-xs font-semibold tracking-wider uppercase text-slate-400 mb-4";

export default function PropriedadesPainel({ elemento, areas, podeEditar, onGuardar, onDuplicar, onEliminar, colisoes }: Props) {
    const { t } = useTheme();

    // Rascunho dos campos: só é guardado ao sair do campo (blur) ou com Enter
    const [rascunho, setRascunho] = useState<Record<string, string>>({});

    // Sempre que muda o elemento (ou volta do servidor), repõe o rascunho
    useEffect(() => {
        if (!elemento) return;
        setRascunho({
            nome: elemento.nome,
            largura: String(elemento.largura),
            profundidade: String(elemento.profundidade),
            altura: String(elemento.altura),
            rotacao: String(elemento.rotacao),
        });
    }, [elemento]);

    const mudar = (campo: string, valor: string) => setRascunho((r) => ({ ...r, [campo]: valor }));
    const valorAtual = (campo: string) => String(elemento?.[campo as keyof Elemento] ?? '');

    function guardar(campo: string) {
        if (!elemento) return;
        const valor = rascunho[campo]?.trim();

        if (campo === 'nome') {
            if (valor && valor !== elemento.nome) onGuardar({ nome: valor });
            return;
        }

        const n = Number(valor?.replace(',', '.'));
        if (Number.isFinite(n) && n !== elemento[campo as keyof Elemento]) onGuardar({ [campo]: n });
        else mudar(campo, valorAtual(campo)); // valor inválido: volta ao anterior
    }

    // Enter guarda, Esc desfaz
    const aoTeclar = (campo: string) => (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') mudar(campo, valorAtual(campo));
    };

    const titulo = <h2 className={tituloClasse}>{t('propriedades.titulo')}</h2>;

    if (!elemento) {
        return (
            <aside className="px-5 pt-5 bg-white border-l border-slate-200 dark:bg-gray-800 dark:border-gray-700">
                {titulo}
                <p className="text-sm text-slate-400">{t('propriedades.nenhum')}</p>
            </aside>
        );
    }

    const corCamada = camadasEditor.find((c) => c.id === elemento.camada)?.cor ?? 'bg-slate-500';
    const nomeCamada = t(`editor.camadas.${elemento.camada}`);
    const area = areas.find((a) => a.id === elemento.areaId);

    return (
        <aside className="px-5 pt-5 pb-6 overflow-y-auto bg-white border-l border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {titulo}

            {/* Elemento selecionado */}
            <div className="flex items-center gap-3 mb-4">
                <span className={`w-11 h-11 shrink-0 rounded-lg flex items-center justify-center text-white text-xl ${corCamada}`}>
                    <i className={iconeTipo[elemento.tipo]}></i>
                </span>
                <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-800 truncate dark:text-white">{elemento.nome}</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">{t('propriedades.camada')} {nomeCamada}</p>
                </div>
            </div>

            {/* Camada de outra especialidade: só consulta */}
            {!podeEditar && (
                <div className="flex gap-2 p-3 mb-4 rounded-lg bg-slate-50 text-xs text-slate-500 dark:bg-gray-900 dark:text-gray-400">
                    <i className="ri-lock-line text-sm"></i>
                    <span>{t('propriedades.bloqueado').replace('{camada}', nomeCamada)}</span>
                </div>
            )}

            {/* Colisão detetada */}
            {colisoes.length > 0 && (
                <div className="p-3 mb-4 rounded-lg border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/30">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400">
                        <i className="ri-error-warning-fill"></i>
                        {t('colisoes.titulo')}
                    </p>
                    <ul className="mt-1.5 space-y-0.5">
                        {colisoes.map((c) => (
                            <li key={c.id} className="text-xs text-slate-600 dark:text-gray-300">
                                {t('colisoes.sobreposto')} <span className="font-medium">{c.nome}</span> ({t(`editor.camadas.${c.camada}`)})
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Campos */}
            <div className="space-y-4">
                <div>
                    <label className={label}>{t('propriedades.nome')}</label>
                    <input
                        value={rascunho.nome ?? ''}
                        disabled={!podeEditar}
                        onChange={(e) => mudar('nome', e.target.value)}
                        onBlur={() => guardar('nome')}
                        onKeyDown={aoTeclar('nome')}
                        className={input}
                    />
                </div>

                <div>
                    <label className={label}>{t('propriedades.tipo')}</label>
                    <div className={soLeitura}>{t(`editor.tipos.${elemento.tipo}`)}</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {camposNumericos.map((c) => (
                        <div key={c.id}>
                            <label className={label}>{t(`propriedades.${c.id}`)}</label>
                            <div className="relative">
                                <input
                                    inputMode="decimal"
                                    value={rascunho[c.id] ?? ''}
                                    disabled={!podeEditar}
                                    onChange={(e) => mudar(c.id, e.target.value)}
                                    onBlur={() => guardar(c.id)}
                                    onKeyDown={aoTeclar(c.id)}
                                    className={`${input} pr-8`}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">{c.unidade}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    <label className={label}>{t('propriedades.area')}</label>
                    <div className={soLeitura}>{area?.nome ?? t('propriedades.semArea')}</div>
                </div>
            </div>

            {/* Ações */}
            {podeEditar && (
                <div className="grid grid-cols-2 gap-3 mt-6">
                    <button
                        onClick={onDuplicar}
                        className="flex items-center justify-center gap-1.5 h-10 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        <i className="ri-file-copy-line"></i>
                        {t('propriedades.duplicar')}
                    </button>
                    <button
                        onClick={onEliminar}
                        className="flex items-center justify-center gap-1.5 h-10 rounded-lg border border-red-200 text-[13px] font-medium text-red-600 hover:bg-red-50 cursor-pointer dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                        <i className="ri-delete-bin-line"></i>
                        {t('propriedades.eliminar')}
                    </button>
                </div>
            )}
        </aside>
    );
}