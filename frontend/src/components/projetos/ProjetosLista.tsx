import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { estadoStyles } from '../../data/layoutData';
import type { EstadoProjeto, OrdemProjetos, Projeto } from '../../types/projetos';
import { tempoRelativo } from '../../utils/tempo';
import { showToast } from '../reusable/Toasters';

type Props = {
    projetos: Projeto[];
    pesquisa: string;
    estado: EstadoProjeto | 'Todos';
    ordem: OrdemProjetos;
};

export default function ProjetosLista({ projetos, pesquisa, estado, ordem }: Props) {
    const { t, language, theme } = useTheme();
    const navigate = useNavigate();

    // Aplica os filtros recebidos da secção
    const termo = pesquisa.trim().toLowerCase();
    const visiveis = projetos
        .filter((p) => estado === 'Todos' || p.estado === estado)
        .filter((p) => !termo || p.nome.toLowerCase().includes(termo) || p.cliente.toLowerCase().includes(termo))
        .sort((a, b) =>
            ordem === 'nome'
                ? a.nome.localeCompare(b.nome)
                : new Date(b.atualizadoEm).getTime() - new Date(a.atualizadoEm).getTime()
        );

    if (visiveis.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 rounded-xl border-2 border-dashed border-slate-300 dark:border-gray-700 text-slate-500 dark:text-gray-400">
                <i className="ri-folder-open-line text-5xl mb-3"></i>
                <p>{t(projetos.length === 0 ? 'projetos.empty' : 'projetos.semResultados')}</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {visiveis.map((p) => (
                <article
                    onClick={() => {
                        if (p.estado === 'AguardaAprovacao') return showToast('info', t('projetos.aguardaAprovacao'), theme);
                        if (p.estado === 'Recusado') return showToast('error', `${t('projetos.foiRecusado')}${p.motivoRecusa ? `: ${p.motivoRecusa}` : ''}`, theme);
                        navigate(`/projetos/${p.id}`);
                    }}
                    key={p.id}
                    className="rounded-lg border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden dark:bg-gray-800 dark:border-gray-700"
                >
                    {/* Pré-visualização da planta */}
                    <div className="h-[145px] flex items-center justify-center bg-slate-50 border-b border-slate-200 dark:bg-gray-900 dark:border-gray-700">
                        <div className="relative w-[171px] h-[106px]">
                            <div className="absolute left-0 top-0 w-[109px] h-[63px] rounded-sm border border-brand bg-blue-50 dark:bg-brand-dark/10">
                                <span className="absolute left-[15px] top-2 w-4 h-[9px] bg-slate-500"></span>
                                <span className="absolute left-[38px] top-2 w-4 h-[9px] bg-slate-500"></span>
                            </div>
                            <div className="absolute right-0 top-0 w-[59px] h-[63px] rounded-sm border border-dashed border-brand bg-blue-50 dark:bg-brand-dark/10">
                                <span className="absolute left-[10px] top-2 w-[5px] h-[5px] rounded-full bg-amber-500"></span>
                                <span className="absolute right-[6px] top-[29px] w-[5px] h-[5px] rounded-full bg-sky-500"></span>
                                <span className="absolute left-[10px] bottom-2 w-[5px] h-[5px] rounded-full bg-red-500"></span>
                            </div>
                            <div className="absolute left-0 bottom-0 w-full h-[39px] border border-dashed border-brand bg-blue-50 dark:bg-brand-dark/10"></div>
                        </div>
                    </div>

                    {/* Informação */}
                    <div className="px-6 pt-5 pb-4">
                        <h3 className="text-[17px] font-bold text-slate-900 dark:text-white">{p.nome}</h3>
                        <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">{p.cliente}</p>

                        <div className="flex items-center gap-2 mt-2">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs ${estadoStyles[p.estado].badge}`}>
                                <span className={`w-2 h-2 rounded-full ${estadoStyles[p.estado].dot}`}></span>
                                {t(`projetos.estados.${p.estado}`)}
                            </span>
                            {p.colisoes > 0 && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                                    <i className="ri-error-warning-line"></i>
                                    {p.colisoes} {t(p.colisoes === 1 ? 'projetos.colisao' : 'projetos.colisoes')}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 text-xs text-slate-500 dark:border-gray-700 dark:text-gray-400">
                            <span className="flex items-center gap-1.5">
                                <i className="ri-stack-line text-base"></i>
                                {p.camadas} {t('projetos.camadas')}
                            </span>
                            <span>{t('projetos.atualizado')} {tempoRelativo(p.atualizadoEm, language)}</span>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}