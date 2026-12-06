import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { projetosMock } from '../../data/layoutData';
import type { EstadoProjeto, OrdemProjetos, Projeto } from '../../types/projetos';
import NovoProjetoModal from './NovoProjetoModal';
import ProjetosFiltros from './ProjetosFiltros';
import ProjetosLista from './ProjetosLista';

export default function ProjetosSection() {
    const { t } = useTheme();

    // Estado dos filtros: vive aqui e é partilhado pelos dois filhos
    const [pesquisa, setPesquisa] = useState('');
    const [estado, setEstado] = useState<EstadoProjeto | 'Todos'>('Todos');
    const [ordem, setOrdem] = useState<OrdemProjetos>('recentes');

    const [projetos, setProjetos] = useState<Projeto[]>(projetosMock);
    const [modalAberto, setModalAberto] = useState(false);
    const comColisoes = projetos.filter((p) => p.colisoes > 0).length;

    return (
        <section className="px-8 py-10">
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t('projetos.title')}</h1>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
                        {t('projetos.subtitle')
                            .replace('{total}', String(projetos.length))
                            .replace('{colisoes}', String(comColisoes))}
                    </p>
                </div>
                <button onClick={() => setModalAberto(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white font-medium transition-colors cursor-pointer dark:bg-brand-dark dark:hover:bg-brand-dark-hover">
                    <i className="ri-add-line"></i>
                    {t('projetos.novo')}
                </button>
            </div>

            <ProjetosFiltros
                pesquisa={pesquisa} setPesquisa={setPesquisa}
                estado={estado} setEstado={setEstado}
                ordem={ordem} setOrdem={setOrdem}
            />

            <ProjetosLista projetos={projetos} pesquisa={pesquisa} estado={estado} ordem={ordem} />

            <NovoProjetoModal
                aberto={modalAberto}
                fechar={() => setModalAberto(false)}
                onCriar={(novo) => setProjetos((anteriores) => [novo, ...anteriores])}
            />
        </section>
    );
}