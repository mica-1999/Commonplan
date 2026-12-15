import { useEffect, useState } from 'react';
import { getProjetos } from '../../api/projetos';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { EstadoProjeto, OrdemProjetos, Projeto } from '../../types/projetos';
import { showToast } from '../reusable/Toasters';
import AprovacoesPainel from './AprovacoesPainel';
import NovoProjetoModal from './NovoProjetoModal';
import ProjetosFiltros from './ProjetosFiltros';
import ProjetosLista from './ProjetosLista';
import NovoClienteModal from './NovoClienteModal';

// Avisa a navbar (sino) de que o nº de pendentes mudou
const avisarPendentes = () => window.dispatchEvent(new Event('pendentes-atualizados'));

export default function ProjetosSection() {
    const { t, theme } = useTheme();
    const { utilizador } = useAuth();

    // Todos exceto o projetista (o cliente tem outra página)
    const podeCriar = utilizador?.papel !== 'Projetista';
    const eAdmin = utilizador?.papel === 'Administrador';

    // Filtros
    const [pesquisa, setPesquisa] = useState('');
    const [estado, setEstado] = useState<EstadoProjeto | 'Todos'>('Todos');
    const [ordem, setOrdem] = useState<OrdemProjetos>('recentes');

    // Dados
    const [projetos, setProjetos] = useState<Projeto[]>([]);
    const [aCarregar, setACarregar] = useState(true);
    const [modalAberto, setModalAberto] = useState(false);
    const [clienteAberto, setClienteAberto] = useState(false);

    const comColisoes = projetos.filter((p) => p.colisoes > 0).length;
    const pendentes = projetos.filter((p) => p.estado === 'AguardaAprovacao');

    // Vai buscar os projetos ao backend quando a página abre
    useEffect(() => {
        getProjetos()
            .then(setProjetos)
            .catch(() => showToast('error', t('projetos.erroCarregar'), theme))
            .finally(() => setACarregar(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Novo projeto vai para o topo da lista
    const adicionarProjeto = (novo: Projeto) => {
        setProjetos((anteriores) => [novo, ...anteriores]);
        avisarPendentes();
    };

    // Substitui o projeto alterado (aprovado/recusado) na lista
    const atualizarProjeto = (alterado: Projeto) => {
        setProjetos((anteriores) => anteriores.map((p) => (p.id === alterado.id ? alterado : p)));
        avisarPendentes();
    };

    return (
        <section className="px-8 py-10">
            {/* Cabeçalho */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t('projetos.title')}</h1>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
                        {t('projetos.subtitle')
                            .replace('{total}', String(projetos.length))
                            .replace('{colisoes}', String(comColisoes))}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                  {eAdmin && (
                      <button
                          onClick={() => setClienteAberto(true)}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-50 transition-colors cursor-pointer dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                      >
                          <i className="ri-user-add-line"></i>
                          {t('projetos.novoCliente')}
                      </button>
                  )}
                    {podeCriar && (
                      <button
                          onClick={() => setModalAberto(true)}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white font-medium transition-colors cursor-pointer dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                      >
                          <i className="ri-add-line"></i>
                          {t('projetos.novo')}
                      </button>
                    )}
              </div>
            </div>

            {/* Pedidos de aprovação: só o administrador */}
            {eAdmin && pendentes.length > 0 && (
                <AprovacoesPainel projetos={pendentes} onAtualizado={atualizarProjeto} />
            )}

            {/* Filtros + lista */}
            <ProjetosFiltros
                pesquisa={pesquisa} setPesquisa={setPesquisa}
                estado={estado} setEstado={setEstado}
                ordem={ordem} setOrdem={setOrdem}
            />

            {aCarregar ? (
                <div className="flex justify-center py-20">
                    <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
                </div>
            ) : (
                <ProjetosLista projetos={projetos} pesquisa={pesquisa} estado={estado} ordem={ordem} />
            )}

            {/* Modal */}
            <NovoProjetoModal aberto={modalAberto} fechar={() => setModalAberto(false)} onCriar={adicionarProjeto} />
            <NovoClienteModal aberto={clienteAberto} fechar={() => setClienteAberto(false)} />
        </section>
    );
}