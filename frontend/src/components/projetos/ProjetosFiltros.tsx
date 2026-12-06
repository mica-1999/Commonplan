import { useTheme } from '../../context/ThemeContext';
import type { EstadoProjeto, OrdemProjetos } from '../../types/projetos';

type Props = {
    pesquisa: string;
    setPesquisa: (valor: string) => void;
    estado: EstadoProjeto | 'Todos';
    setEstado: (valor: EstadoProjeto | 'Todos') => void;
    ordem: OrdemProjetos;
    setOrdem: (valor: OrdemProjetos) => void;
};

const estados: (EstadoProjeto | 'Todos')[] = ['Todos', 'EmPlaneamento', 'EmValidacao', 'AguardaAprovacao', 'EmInstalacao', 'Entregue','Recusado'];

const caixa = "h-[42px] rounded-lg border border-slate-200 bg-white text-sm text-slate-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand dark:focus:border-brand-dark";

export default function ProjetosFiltros({ pesquisa, setPesquisa, estado, setEstado, ordem, setOrdem }: Props) {
    const { t } = useTheme();

    return (
        <div className="flex flex-wrap items-center gap-3 mb-6">
            {/* Pesquisa */}
            <div className="relative w-full sm:w-[340px]">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                    type="text"
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                    placeholder={t('projetos.pesquisar')}
                    className={`${caixa} w-full pl-11 pr-4 placeholder:text-slate-400`}
                />
            </div>

            {/* Estado */}
            <div className="relative">
                <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoProjeto | 'Todos')}
                    className={`${caixa} appearance-none pl-3 pr-9 cursor-pointer`}
                >
                    {estados.map((e) => (
                        <option key={e} value={e}>
                            {t('projetos.estado')}: {t(`projetos.estados.${e}`)}
                        </option>
                    ))}
                </select>
                <i className="ri-arrow-down-s-fill absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
            </div>

            {/* Ordenar */}
            <div className="relative">
                <select
                    value={ordem}
                    onChange={(e) => setOrdem(e.target.value as OrdemProjetos)}
                    className={`${caixa} appearance-none pl-3 pr-9 cursor-pointer`}
                >
                    <option value="recentes">{t('projetos.ordenar')}: {t('projetos.ordens.recentes')}</option>
                    <option value="nome">{t('projetos.ordenar')}: {t('projetos.ordens.nome')}</option>
                </select>
                <i className="ri-arrow-down-s-fill absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
            </div>
        </div>
    );
}