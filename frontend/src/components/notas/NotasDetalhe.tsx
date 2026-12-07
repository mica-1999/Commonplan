import { useEffect, useState } from 'react';
import { atribuirNota, recusarNota, tratarNota } from '../../api/notas';
import { getMembros } from '../../api/projetos';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { estadoNotaStyles } from '../../data/layoutData';
import type { Especialidade } from '../../types/editor';
import type { Nota } from '../../types/notas';
import type { Membro } from '../../types/projetos';
import { tempoRelativo } from '../../utils/tempo';
import { showToast } from '../reusable/Toasters';

type Props = {
    nota: Nota | null;
    onAtualizada: (nota: Nota) => void;
};

// "Ana Sousa" -> "AS"
const iniciais = (nome: string) => nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const secao = "text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-2";
const caixaAcao = "p-3 rounded-lg border border-blue-200 bg-blue-50 dark:bg-brand-dark/10 dark:border-brand-dark/40";
const tituloAcao = "text-[11px] font-semibold tracking-wider uppercase text-brand mb-2 dark:text-brand-dark";

export default function NotaDetalhe({ nota, onAtualizada }: Props) {
    const { t, theme, language } = useTheme();
    const { utilizador } = useAuth();

    const [tecnicos, setTecnicos] = useState<Membro[]>([]);
    const [tecnicoId, setTecnicoId] = useState('');
    const [aGuardar, setAGuardar] = useState(false);
    const [aRecusar, setARecusar] = useState(false);
    const [motivo, setMotivo] = useState('');

    // Gestor/admin atribui notas por atribuir ou recusadas pelo técnico
    const podeAtribuir =
        !!nota &&
        (nota.estado === 'PorAtribuir' || nota.estado === 'Recusada') &&
        (utilizador?.papel === 'GestorDeProjeto' || utilizador?.papel === 'Administrador');

    // O técnico a quem a nota foi atribuída pode tratar ou recusar
    const eMeuTrabalho =
        !!nota &&
        nota.estado === 'Atribuida' &&
        utilizador?.papel === 'TecnicoDeEspecialidade' &&
        nota.tecnicoId === utilizador.id;

    // Ao mudar de nota: limpa o formulário e carrega os técnicos da equipa do projeto
    useEffect(() => {
        setARecusar(false);
        setMotivo('');
        setTecnicoId('');
        if (!nota || !podeAtribuir) return;
        getMembros(nota.projetoId)
            .then((membros) => setTecnicos(membros.filter((m) => m.papel === 'TecnicoDeEspecialidade')))
            .catch(() => setTecnicos([]));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nota?.id, podeAtribuir]);

    const comEspecialidade = (nome: string, esp?: Especialidade | null) =>
        esp ? `${nome} · ${t(`editor.camadas.${esp}`)}` : nome;

    // Corre uma ação no servidor e atualiza a nota na lista
    async function executar(acao: () => Promise<Nota>, sucesso: string, erro: string) {
        setAGuardar(true);
        try {
            onAtualizada(await acao());
            showToast('success', t(sucesso), theme);
            return true;
        } catch {
            showToast('error', t(erro), theme);
            return false;
        } finally {
            setAGuardar(false);
        }
    }

    function atribuir() {
        if (!nota || !tecnicoId) return;
        executar(() => atribuirNota(nota.id, tecnicoId), 'notaDetalhe.atribuida', 'notaDetalhe.erroAtribuir');
    }

    function tratar() {
        if (!nota) return;
        executar(() => tratarNota(nota.id), 'notaDetalhe.tratadaOk', 'notaDetalhe.erroAcao');
    }

    async function recusar() {
        if (!nota || !motivo.trim()) return;
        const ok = await executar(() => recusarNota(nota.id, motivo.trim()), 'notaDetalhe.recusadaOk', 'notaDetalhe.erroAcao');
        if (ok) cancelarRecusa();
    }

    function cancelarRecusa() {
        setARecusar(false);
        setMotivo('');
    }

    if (!nota) {
        return (
            <aside className="flex items-center justify-center min-h-117.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-400 dark:bg-gray-800 dark:border-gray-700">
                {t('notaDetalhe.nenhuma')}
            </aside>
        );
    }

    const estilo = estadoNotaStyles[nota.estado];

    return (
        <aside className="rounded-lg border border-slate-200 bg-white dark:bg-gray-800 dark:border-gray-700">
            {/* Cabeçalho */}
            <div className="px-4 py-4 border-b border-slate-200 dark:border-gray-700">
                <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 truncate">
                        {t('notaDetalhe.nota')} #{nota.id} · {nota.projeto}
                    </span>
                    <span className={`shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${estilo.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`}></span>
                        {t(`notas.estados.${nota.estado}`)}
                    </span>
                </div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-white">{nota.titulo}</h3>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                        <i className="ri-map-pin-line"></i>
                        {nota.local}
                    </span>
                    <span className="flex items-center gap-1">
                        <i className="ri-time-line"></i>
                        {tempoRelativo(nota.recebidaEm, language)}
                    </span>
                </p>
            </div>

            <div className="px-4 py-4 space-y-5">
                {/* Mensagem do cliente */}
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 dark:bg-gray-900 dark:border-gray-700">
                    <p className="text-sm text-slate-700 dark:text-gray-200">«{nota.mensagem}»</p>
                    <p className="flex items-center gap-2 mt-2 text-xs text-slate-500 dark:text-gray-400">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center bg-orange-50 text-[10px] font-semibold text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
                            {iniciais(nota.autor)}
                        </span>
                        {nota.autor} · {t('papeis.ResponsavelPeloEspaco')}
                        {nota.empresa ? ` (${nota.empresa})` : ''}
                    </p>
                </div>

                {/* Gestor: atribuir a um técnico da equipa */}
                {podeAtribuir && (
                    <div className={caixaAcao}>
                        <p className={tituloAcao}>
                            {t(nota.estado === 'Recusada' ? 'notaDetalhe.reatribuir' : 'notaDetalhe.atribuir')}
                        </p>
                        <div className="flex gap-2">
                            <div className="relative flex-1 min-w-0">
                                <select
                                    value={tecnicoId}
                                    onChange={(e) => setTecnicoId(e.target.value)}
                                    className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 appearance-none cursor-pointer focus:outline-none focus:border-brand dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
                                >
                                    <option value="">{t('notaDetalhe.escolherTecnico')}</option>
                                    {tecnicos.map((tc) => (
                                        <option key={tc.id} value={tc.id}>
                                            {comEspecialidade(tc.nome, tc.especialidade)}
                                        </option>
                                    ))}
                                </select>
                                <i className="ri-arrow-down-s-line absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                            </div>
                            <button
                                onClick={atribuir}
                                disabled={!tecnicoId || aGuardar}
                                className="h-10 px-4 rounded-lg bg-brand text-[13px] font-semibold text-white hover:bg-brand-hover cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                            >
                                {t('notaDetalhe.botaoAtribuir')}
                            </button>
                        </div>
                        <p className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500 dark:text-gray-400">
                            <i className="ri-information-line"></i>
                            {t(tecnicos.length === 0 ? 'notaDetalhe.semTecnicos' : 'notaDetalhe.soEquipa')}
                        </p>
                    </div>
                )}

                {/* Técnico responsável (quando já não há nada a atribuir) */}
                {!podeAtribuir && nota.tecnico && (
                    <div>
                        <p className={secao}>{t('notaDetalhe.tecnico')}</p>
                        <p className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-200">
                            <i className="ri-user-settings-line text-slate-400"></i>
                            {comEspecialidade(nota.tecnico, nota.especialidade)}
                        </p>
                    </div>
                )}

                {/* Técnico: tratar ou recusar a nota que lhe foi atribuída */}
                {eMeuTrabalho && (
                    <div className={caixaAcao}>
                        <p className={tituloAcao}>{t('notaDetalhe.atribuidaATi')}</p>

                        {!aRecusar ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setARecusar(true)}
                                    disabled={aGuardar}
                                    className="flex-1 h-10 rounded-lg border border-red-200 bg-white text-[13px] font-medium text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-60 dark:bg-gray-900 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
                                >
                                    <i className="ri-close-circle-line mr-1"></i>
                                    {t('notaDetalhe.recusar')}
                                </button>
                                <button
                                    onClick={tratar}
                                    disabled={aGuardar}
                                    className="flex-1 h-10 rounded-lg bg-emerald-600 text-[13px] font-semibold text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-60"
                                >
                                    <i className="ri-check-line mr-1"></i>
                                    {t('notaDetalhe.tratada')}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <textarea
                                    autoFocus
                                    rows={3}
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                    placeholder={t('notaDetalhe.motivoPlaceholder')}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 resize-none focus:outline-none focus:border-red-400 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={cancelarRecusa}
                                        className="flex-1 h-9 rounded-lg border border-slate-200 bg-white text-[13px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300"
                                    >
                                        {t('notaDetalhe.cancelar')}
                                    </button>
                                    <button
                                        onClick={recusar}
                                        disabled={aGuardar || !motivo.trim()}
                                        className="flex-1 h-9 rounded-lg bg-red-600 text-[13px] font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-50"
                                    >
                                        {t('notaDetalhe.confirmarRecusa')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Histórico (o mais recente primeiro) */}
                <div>
                    <p className={secao}>{t('notaDetalhe.historico')}</p>
                    <ul className="space-y-3">
                        {nota.historico.map((h, i) => (
                            <li key={i} className="flex gap-2.5">
                                <span className={`mt-1.5 w-2 h-2 shrink-0 rounded-full ${i === 0 ? 'bg-brand dark:bg-brand-dark' : 'bg-slate-300 dark:bg-gray-600'}`}></span>
                                <div>
                                    <p className="text-[13px] text-slate-700 dark:text-gray-200">{h.texto}</p>
                                    <p className="text-[11px] text-slate-400">
                                        {tempoRelativo(h.quando, language)} · {h.por ?? t('notaDetalhe.sistema')}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </aside>
    );
}