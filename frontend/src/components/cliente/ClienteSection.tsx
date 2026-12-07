import { useEffect, useState } from 'react';
import { getNotas } from '../../api/notas';
import { getProjetos } from '../../api/projetos';
import { useTheme } from '../../context/ThemeContext';
import type { Nota } from '../../types/notas';
import type { Projeto } from '../../types/projetos';
import { showToast } from '../reusable/Toasters';
import ClienteNotas from './ClienteNotas';
import ClienteProjetos from './ClienteProjetos';
import ClienteSnapshots from './ClienteSnapshots';
import NovaNotaModal from './NovaNotaModal';

// "Atlântico Seguros" -> "AS"
const iniciais = (nome: string) => nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

export default function ClienteSection() {
    const { t, theme } = useTheme();

    // O backend já só devolve os projetos e as notas deste cliente
    const [projetos, setProjetos] = useState<Projeto[]>([]);
    const [notas, setNotas] = useState<Nota[]>([]);
    const [projetoId, setProjetoId] = useState<string | null>(null);
    const [aCarregar, setACarregar] = useState(true);
    const [modalAberto, setModalAberto] = useState(false);

    useEffect(() => {
        Promise.all([getProjetos(), getNotas()])
            .then(([listaProjetos, listaNotas]) => {
                setProjetos(listaProjetos);
                setNotas(listaNotas);
                setProjetoId(listaProjetos[0]?.id ?? null);
            })
            .catch(() => showToast('error', t('projetos.erroCarregar'), theme))
            .finally(() => setACarregar(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const projeto = projetos.find((p) => p.id === projetoId) ?? null;
    const empresa = projetos[0]?.cliente ?? '';

    // Com vários projetos mostra a lista e o total; com um só, mostra esse projeto
    const varios = projetos.length > 1;
    const totalSnapshots = varios
        ? projetos.reduce((soma, p) => soma + (p.snapshots ?? 0), 0)
        : projeto?.snapshots ?? 0;
    const notasCorrentes = notas.filter((n) => n.estado !== 'Tratada').length;

    const adicionarNota = (nova: Nota) => setNotas((anteriores) => [nova, ...anteriores]);

    if (aCarregar) {
        return (
            <div className="flex justify-center py-20">
                <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
            </div>
        );
    }

    return (
        <section className="px-8 py-10">
            {/* Cabeçalho */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                        {varios ? t('cliente.title') : projeto?.nome}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
                        {t('cliente.subtitle')
                            .replace('{snapshots}', String(totalSnapshots))
                            .replace('{notas}', String(notasCorrentes))}
                    </p>
                </div>

                {/* Empresa do cliente */}
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white dark:bg-gray-800 dark:border-gray-700">
                    <span className="w-8 h-8 rounded-full flex items-center justify-center bg-orange-50 text-xs font-semibold text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
                        {iniciais(empresa)}
                    </span>
                    <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-white">{empresa}</p>
                        <p className="text-xs text-slate-400">{t('papeis.ResponsavelPeloEspaco')}</p>
                    </div>
                </div>
            </div>

            {/* Conteúdo */}
            {projetos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 rounded-xl border-2 border-dashed border-slate-300 dark:border-gray-700 text-slate-500 dark:text-gray-400">
                    <i className="ri-folder-open-line text-5xl mb-3"></i>
                    <p>{t('cliente.semProjetos')}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_370px] gap-6 items-start">
                    <div className="space-y-6 min-w-0">
                        {varios && <ClienteProjetos projetos={projetos} projetoId={projetoId} setProjetoId={setProjetoId} />}
                        <ClienteNotas notas={notas} mostrarProjeto={varios} onNovaNota={() => setModalAberto(true)} />
                    </div>
                    {projeto && <ClienteSnapshots key={projeto.id} projeto={projeto} />}
                </div>
            )}

            {/* Modal */}
            <NovaNotaModal
                aberto={modalAberto}
                fechar={() => setModalAberto(false)}
                projetos={projetos}
                projetoInicial={projetoId}
                onCriar={adicionarNota}
            />
        </section>
    );
}