import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getNotas } from '../../api/notas';
import { showToast } from '../reusable/Toasters';
import type { Nota, TabNotas } from '../../types/notas';
import type { Especialidade } from '../../types/editor';
import NotasFiltros from './NotasFiltros';
import NotasLista from './NotasLista';
import NotaDetalhe from './NotasDetalhe';

const tabs: TabNotas[] = ['PorAtribuir', 'Atribuida', 'Recusada', 'Tratada', 'Todas'];

export default function NotasSection() {
    const { t, theme } = useTheme();

    const [notas, setNotas] = useState<Nota[]>([]);
    const [aCarregar, setACarregar] = useState(true);
    const [tab, setTab] = useState<TabNotas>('Todas');
    const [pesquisa, setPesquisa] = useState('');
    const [projeto, setProjeto] = useState('Todos');
    const [especialidade, setEspecialidade] = useState<Especialidade | 'Todas'>('Todas');
    const [selecionadaId, setSelecionadaId] = useState<number | null>(null);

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

    const contar = (tb: TabNotas) => (tb === 'Todas' ? notas.length : notas.filter((n) => n.estado === tb).length);

    const selecionada = notas.find((n) => n.id === selecionadaId) ?? null;

    // Substitui a nota alterada (ex.: atribuída) na lista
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
                            .replace('{porAtribuir}', String(contar('PorAtribuir')))
                            .replace('{recusadas}', String(contar('Recusada')))}
                    </p>
                </div>

                <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-gray-800">
                    {tabs.map((tb) => (
                        <button
                            key={tb}
                            onClick={() => setTab(tb)}
                            className={`flex items-center gap-2 h-8 px-3 rounded-md text-[13px] cursor-pointer transition-colors ${
                                tab === tb
                                    ? 'bg-white font-medium text-slate-800 shadow-sm dark:bg-gray-900 dark:text-white'
                                    : 'text-slate-600 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white'
                            }`}
                        >
                            {t(`notas.tabs.${tb}`)}
                            <span className={`px-1.5 rounded text-[11px] ${tab === tb ? 'bg-blue-50 text-brand dark:bg-brand-dark/15 dark:text-brand-dark' : 'bg-slate-200 text-slate-500 dark:bg-gray-700 dark:text-gray-400'}`}>
                                {contar(tb)}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <NotasFiltros
                notas={notas}
                pesquisa={pesquisa} setPesquisa={setPesquisa}
                projeto={projeto} setProjeto={setProjeto}
                especialidade={especialidade} setEspecialidade={setEspecialidade}
            />

            {aCarregar ? (
                <div className="flex justify-center py-20">
                    <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_390px] gap-6 items-start">
                    <NotasLista
                        notas={notas}
                        tab={tab} pesquisa={pesquisa} projeto={projeto} especialidade={especialidade}
                        selecionadaId={selecionadaId} setSelecionadaId={setSelecionadaId}
                    />

                    {/* Passo 2: NotaDetalhe */}
                    <NotaDetalhe nota={selecionada} onAtualizada={atualizarNota} />
                </div>
            )}
        </section>
    );
}