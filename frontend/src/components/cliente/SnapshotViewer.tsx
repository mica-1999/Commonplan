import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { showToast } from '../reusable/Toasters';
import { getSnapshot } from '../../api/snapshots';
import { criarNota } from '../../api/notas';
import { camadasEditor } from '../../data/layoutData';
import type { Especialidade, SnapshotCompleto } from '../../types/editor';
import EditorCanvas from '../editor/EditorCanvas';

const nada = () => {};

export default function SnapshotViewer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { utilizador } = useAuth();
    const { t, theme } = useTheme();

    const [snapshot, setSnapshot] = useState<SnapshotCompleto | null>(null);
    const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
    const [ponto, setPonto] = useState<{ x: number; y: number } | null>(null);
    const [camadasVisiveis, setCamadasVisiveis] = useState<Record<Especialidade, boolean>>(
        Object.fromEntries(camadasEditor.map((c) => [c.id, true])) as Record<Especialidade, boolean>
    );
    const [titulo, setTitulo] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [aEnviar, setAEnviar] = useState(false);

    useEffect(() => {
        if (!id) return;
        getSnapshot(id).then(setSnapshot).catch(() => navigate('/projetos'));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const eCliente = utilizador?.papel === 'ResponsavelPeloEspaco';

    if (!snapshot) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-88px)]">
                <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
            </div>
        );
    }

    const { areas, elementos, largura, comprimento } = snapshot.dados;
    const elemento = elementos.find((e) => e.id === selecionadoId);

    // Área onde fica um ponto (a mais pequena, como no servidor)
    const areaDe = (x: number, y: number) =>
        areas.filter((a) => x >= a.x && x <= a.x + a.largura && y >= a.y && y <= a.y + a.comprimento)
            .sort((a, b) => a.largura * a.comprimento - b.largura * b.comprimento)[0];

    // Texto do local da nota: elemento (RF-NT-28.2) ou ponto (RF-NT-28.1)
    const local = elemento
        ? `${t('notas.local.Elemento')}: ${elemento.nome}${areas.find((a) => a.id === elemento.areaId) ? ` · ${areas.find((a) => a.id === elemento.areaId)!.nome}` : ''}`
        : ponto
            ? `${t('notas.local.Ponto')}: ${areaDe(ponto.x, ponto.y)?.nome ?? t('viewer.foraAreas')} (x ${ponto.x.toFixed(1)} m · y ${ponto.y.toFixed(1)} m)`
            : null;

    async function enviar() {
        if (!snapshot || !local || !titulo.trim() || !mensagem.trim()) return;
        setAEnviar(true);
        try {
            await criarNota({ projetoId: snapshot.projetoId, titulo: titulo.trim(), mensagem: mensagem.trim(), local: `${local} · v${snapshot.versao}` });
            showToast('success', t('novaNota.sucesso'), theme);
            setTitulo(''); setMensagem(''); setPonto(null); setSelecionadoId(null);
        } catch {
            showToast('error', t('novaNota.erro'), theme);
        } finally {
            setAEnviar(false);
        }
    }

    const input = "w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white";

    return (
        <div className="flex flex-col h-[calc(100vh-88px)]">
            {/* Barra */}
            <div className="h-16 shrink-0 flex items-center gap-4 px-8 bg-white border-b border-slate-200 dark:bg-gray-800 dark:border-gray-700">
                <button onClick={() => navigate('/projetos')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand dark:text-gray-400 dark:hover:text-brand-dark cursor-pointer">
                    <i className="ri-arrow-left-line"></i>{t('navbar.projetos')}
                </button>
                <span className="w-px h-7 bg-slate-200 dark:bg-gray-700"></span>
                <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-800 truncate dark:text-white">{snapshot.projeto} · Snapshot v{snapshot.versao}</p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">{t('cliente.partilhadaPor')} {snapshot.criadoPor}</p>
                </div>
                <span className="ml-auto flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-100 text-[13px] font-medium text-slate-600 dark:bg-gray-700 dark:text-gray-300">
                    <i className="ri-eye-line"></i>{t('viewer.soLeitura')}
                </span>
            </div>

            <div className="flex-1 grid grid-cols-[220px_1fr_320px] min-h-0">
                {/* Camadas */}
                <aside className="px-3 pt-5 bg-white border-r border-slate-200 dark:bg-gray-800 dark:border-gray-700">
                    <h2 className="px-2 mb-2 text-xs font-semibold tracking-wider uppercase text-slate-400">{t('editor.camadasTitulo')}</h2>
                    {camadasEditor.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => setCamadasVisiveis((v) => ({ ...v, [c.id]: !v[c.id] }))}
                            className="w-full flex items-center gap-3 h-10 px-3 rounded-lg text-left hover:bg-blue-50 cursor-pointer dark:hover:bg-gray-700/60"
                        >
                            <i className={`${camadasVisiveis[c.id] ? 'ri-eye-line' : 'ri-eye-off-line'} text-slate-400`}></i>
                            <span className={`w-2.5 h-2.5 rounded-full ${c.cor} ${camadasVisiveis[c.id] ? '' : 'opacity-40'}`}></span>
                            <span className={`text-sm ${camadasVisiveis[c.id] ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>{t(`editor.camadas.${c.id}`)}</span>
                        </button>
                    ))}
                </aside>

                {/* Planta só de leitura */}
                <EditorCanvas
                    largura={largura} comprimento={comprimento}
                    areas={areas} elementos={elementos}
                    camadasVisiveis={camadasVisiveis}
                    camadaEditavel={null}
                    selecionadoId={selecionadoId}
                    setSelecionadoId={(sid) => { setSelecionadoId(sid); if (sid) setPonto(null); }}
                    onMover={nada} onSoltar={nada}
                    modoArea={false} podeEditarAreas={false}
                    onAreaDesenhada={nada} onCancelarArea={nada} onEditarArea={nada}
                    idsColisao={new Set()}
                    onClicarPonto={eCliente ? (x, y) => setPonto({ x, y }) : undefined}
                    marcador={ponto}
                />

                {/* Nova nota (só o cliente) */}
                <aside className="px-5 pt-5 pb-6 overflow-y-auto bg-white border-l border-slate-200 dark:bg-gray-800 dark:border-gray-700">
                    <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-4">{t('novaNota.titulo')}</h2>

                    {!eCliente ? (
                        <p className="text-sm text-slate-400">{t('viewer.soCliente')}</p>
                    ) : !local ? (
                        <div className="p-4 rounded-lg border border-dashed border-slate-300 text-center text-sm text-slate-500 dark:border-gray-600 dark:text-gray-400">
                            <i className="ri-cursor-line text-2xl block mb-1 text-slate-400"></i>
                            {t('viewer.escolher')}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex gap-2 p-3 rounded-lg bg-red-50 text-[13px] text-red-700 dark:bg-red-500/10 dark:text-red-300">
                                <i className="ri-map-pin-2-fill"></i>
                                <span className="flex-1">{local}</span>
                                <button onClick={() => { setPonto(null); setSelecionadoId(null); }} className="text-red-400 hover:text-red-600 cursor-pointer" aria-label={t('area.cancelar')}>
                                    <i className="ri-close-line"></i>
                                </button>
                            </div>

                            <div>
                                <label className="block text-[13px] font-medium text-slate-600 mb-1.5 dark:text-gray-300">{t('novaNota.assunto')}</label>
                                <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={t('novaNota.assuntoPlaceholder')} className={`${input} h-[40px]`} />
                            </div>

                            <div>
                                <label className="block text-[13px] font-medium text-slate-600 mb-1.5 dark:text-gray-300">{t('novaNota.mensagem')}</label>
                                <textarea value={mensagem} onChange={(e) => setMensagem(e.target.value)} rows={5} placeholder={t('novaNota.mensagemPlaceholder')} className={`${input} py-2.5 resize-none`} />
                            </div>

                            <button
                                onClick={enviar}
                                disabled={aEnviar || !titulo.trim() || !mensagem.trim()}
                                className="w-full h-10 rounded-lg bg-gradient-to-r from-brand to-brand-light text-sm font-semibold text-white shadow-md shadow-brand/20 hover:opacity-90 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <i className="ri-send-plane-line mr-1.5"></i>{t('novaNota.enviar')}
                            </button>
                            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400">
                                <i className="ri-information-line"></i>{t('novaNota.info')}
                            </p>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}