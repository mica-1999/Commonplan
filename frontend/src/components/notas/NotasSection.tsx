import { useEffect, useMemo, useState } from 'react';
import { getNotas } from '../../api/notas';
import { useTheme } from '../../context/ThemeContext';
import type { Especialidade } from '../../types/editor';
import type { Nota, TabNotas } from '../../types/notas';
import { showToast } from '../reusable/Toasters';
import NotaDetalhe from './NotasDetalhe';
import NotasFiltros from './NotasFiltros';
import NotasLista from './NotasLista';

const tabs: TabNotas[] = ['PorAtribuir', 'Atribuida', 'Recusada', 'Tratada', 'Todas'];

export default function NotasSection() {
    const { t, theme } = useTheme();

    // Dados
    const [notas, setNotas] = useState<Nota[]>([]);
    const [aCarregar, setACarregar] = useState(true);
    const [selecionadaId, setSelecionadaId] = useState<number | null>(null);

    // Tab + filtros
    const [tab, setTab] = useState<TabNotas>('Todas');
    const [pesquisa, setPesquisa] = useState('');
    const [projeto, setProjeto] = useState('Todos');
    const [especialidade, setEspecialidade] = useState<Especialidade | 'Todas'>('Todas');

    // Vai buscar as notas ao backend quando a página abre
    useEffect(() => {
        getNotas()
            .then((lista) => {
                setNotas(lista);
                setSelecionadaId(lista[0]?.id ?? null);
            })
            .catch(() => showToast('error', t('notas.erroCarregar'), theme))
            .finally(() => setACarregar(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Nº de notas em cada tab
    const contagens = useMemo(() => {
        const c = { PorAtribuir: 0, Atribuida: 0, Recusada: 0, Tratada: 0, Todas: notas.length } as Record<TabNotas, number>;
        for (const n of notas) c[n.estado]++;
        return c;
    }, [notas]);

    const selecionada = notas.find((n) => n.id === selecionadaId) ?? null;

    // Substitui a nota alterada (atribuída, tratada, recusada) na lista
    const atualizarNota = (alterada: Nota) =>
        setNotas((anteriores) => anteriores.map((n) => (n.id === alterada.id ? alterada : n)));

    return (
        <section className="px-8 py-10">
            {/* Cabeçalho + separadores */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t('notas.title')}</h1>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
                        {t('notas.subtitle')
                            .replace('{total}', String(notas.length))
                            .replace('{porAtribuir}', String(contagens.PorAtribuir))
                            .replace('{recusadas}', String(contagens.Recusada))}
                    </p>
                </div>

                <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-gray-800">
                    {tabs.map((tb) => {
                        const ativa = tab === tb;

                        return (
                            <button
                                key={tb}
                                onClick={() => setTab(tb)}
                                className={`flex items-center gap-2 h-8 px-3 rounded-md text-[13px] cursor-pointer transition-colors ${
                                    ativa
                                        ? 'bg-white font-medium text-slate-800 shadow-sm dark:bg-gray-900 dark:text-white'
                                        : 'text-slate-600 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white'
                                }`}
                            >
                                {t(`notas.tabs.${tb}`)}
                                <span
                                    className={`px-1.5 rounded text-[11px] ${
                                        ativa
                                            ? 'bg-blue-50 text-brand dark:bg-brand-dark/15 dark:text-brand-dark'
                                            : 'bg-slate-200 text-slate-500 dark:bg-gray-700 dark:text-gray-400'
                                    }`}
                                >
                                    {contagens[tb]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Filtros */}
            <NotasFiltros
                notas={notas}
                pesquisa={pesquisa} setPesquisa={setPesquisa}
                projeto={projeto} setProjeto={setProjeto}
                especialidade={especialidade} setEspecialidade={setEspecialidade}
            />

            {/* Lista + detalhe */}
            {aCarregar ? (
                <div className="flex justify-center py-20">
                    <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_390px] gap-6 items-start">
                    <NotasLista
                        notas={notas}
                        tab={tab}
                        pesquisa={pesquisa}
                        projeto={projeto}
                        especialidade={especialidade}
                        selecionadaId={selecionadaId}
                        setSelecionadaId={setSelecionadaId}
                    />
                    <NotaDetalhe nota={selecionada} onAtualizada={atualizarNota} />
                </div>
            )}
        </section>
    );
}