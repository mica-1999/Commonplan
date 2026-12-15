import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { corCamadaHex, tiposElemento } from '../../data/layoutData';
import type { Area, Elemento, Especialidade, TipoElemento } from '../../types/editor';

type Retangulo = { x: number; y: number; largura: number; comprimento: number };

type Props = {
    largura: number;
    comprimento: number;
    areas: Area[];
    elementos: Elemento[];
    camadasVisiveis: Record<Especialidade, boolean>;
    camadaEditavel: Especialidade | null;
    editaTudo?: boolean; // administrador: mexe em todas as camadas
    selecionadoId: string | null;
    setSelecionadoId: (id: string | null) => void;
    onMover: (id: string, x: number, y: number) => void;
    onSoltar: (tipo: TipoElemento, x: number, y: number) => void;
    modoArea: boolean;
    podeEditarAreas: boolean;
    onAreaDesenhada: (r: Retangulo) => void;
    onCancelarArea: () => void;
    onEditarArea: (area: Area) => void;
    idsColisao: Set<string>;
    // Só no visualizador de snapshots
    onClicarPonto?: (x: number, y: number) => void;
    marcador?: { x: number; y: number } | null;
};

type Arrasto = { id: string; inicioX: number; inicioY: number; x0: number; y0: number; x: number; y: number };
type Desenho = { x0: number; y0: number; x: number; y: number };

const MARGEM = 48; // espaço à volta da planta (px)
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 3;
const VERMELHO = '#EF4444';

// Tipos pequenos desenhados como círculo
const circulares = ['Tomada', 'Cadeira', 'Extintor'];

// Arredonda a 10 cm e mantém dentro dos limites
const ajustar = (v: number, max: number) => Math.min(Math.max(0, Math.round(v * 10) / 10), Math.max(0, max));
const limitarZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

const botaoZoom = "w-9 h-full hover:text-brand cursor-pointer";

export default function EditorCanvas({
    largura,
    comprimento,
    areas,
    elementos,
    camadasVisiveis,
    camadaEditavel,
    editaTudo = false,
    selecionadoId,
    setSelecionadoId,
    onMover,
    onSoltar,
    modoArea,
    podeEditarAreas,
    onAreaDesenhada,
    onCancelarArea,
    onEditarArea,
    idsColisao,
    onClicarPonto,
    marcador,
}: Props) {
    const { t } = useTheme();
    const caixaRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const [caixa, setCaixa] = useState({ w: 800, h: 600 }); // espaço disponível, para a planta caber (zoom 100%)
    const [zoom, setZoom] = useState(1);
    const [textoZoom, setTextoZoom] = useState('100');
    const [ecraInteiro, setEcraInteiro] = useState(false);
    const [arrasto, setArrasto] = useState<Arrasto | null>(null);
    const [aReceber, setAReceber] = useState(false); // elemento do painel a passar por cima da planta
    const [desenho, setDesenho] = useState<Desenho | null>(null);

    // ---------- Efeitos ----------

    // Esc cancela o modo de desenhar área
    useEffect(() => {
        if (!modoArea) return;
        const aoTeclar = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setDesenho(null);
            onCancelarArea();
        };
        document.addEventListener('keydown', aoTeclar);
        return () => document.removeEventListener('keydown', aoTeclar);
    }, [modoArea, onCancelarArea]);

    // O campo do zoom acompanha o zoom (botões + / −)
    useEffect(() => {
        setTextoZoom(String(Math.round(zoom * 100)));
    }, [zoom]);

    // Sabe quando entra/sai do ecrã inteiro (inclui sair com Esc)
    useEffect(() => {
        const aoMudar = () => setEcraInteiro(document.fullscreenElement === caixaRef.current);
        document.addEventListener('fullscreenchange', aoMudar);
        return () => document.removeEventListener('fullscreenchange', aoMudar);
    }, []);

    // Acompanha o tamanho da caixa
    useEffect(() => {
        const el = caixaRef.current;
        if (!el) return;
        const obs = new ResizeObserver(([e]) => setCaixa({ w: e.contentRect.width, h: e.contentRect.height }));
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    // ---------- Escala ----------

    // Píxeis por metro
    const escalaBase = Math.max(5, Math.min((caixa.w - MARGEM * 2) / largura, (caixa.h - MARGEM * 2 - 60) / comprimento));
    const escala = escalaBase * zoom;
    const px = (n: number) => n / escala; // píxeis -> metros (traços e textos com tamanho fixo no ecrã)

    // Durante o arrasto usa a posição provisória
    const posicao = (e: Elemento) => (arrasto?.id === e.id ? { ...e, x: arrasto.x, y: arrasto.y } : e);

    const visiveis = elementos.filter((e) => camadasVisiveis[e.camada]).map(posicao);
    const selecionado = visiveis.find((e) => e.id === selecionadoId);

    // ---------- Zoom e ecrã inteiro ----------

    const mudarZoom = (fator: number) => setZoom((z) => limitarZoom(+(z * fator).toFixed(2)));

    // Zoom escrito à mão (em %)
    function aplicarZoom() {
        const n = Number(textoZoom.replace('%', '').replace(',', '.'));
        if (Number.isFinite(n) && n > 0) setZoom(limitarZoom(n / 100));
        else setTextoZoom(String(Math.round(zoom * 100)));
    }

    // Ecrã inteiro só do canvas
    function alternarEcraInteiro() {
        if (document.fullscreenElement) document.exitFullscreen();
        else caixaRef.current?.requestFullscreen();
    }

    // ---------- Mover elementos já na planta ----------

    function comecarArrasto(ev: React.PointerEvent, e: Elemento) {
        if (modoArea) return;
        ev.stopPropagation();
        setSelecionadoId(e.id);
        if (!editaTudo && e.camada !== camadaEditavel) return; // só a própria camada se move
        svgRef.current?.setPointerCapture(ev.pointerId);
        setArrasto({ id: e.id, inicioX: ev.clientX, inicioY: ev.clientY, x0: e.x, y0: e.y, x: e.x, y: e.y });
    }

    function moverArrasto(ev: React.PointerEvent) {
        if (!arrasto) return;
        const el = elementos.find((e) => e.id === arrasto.id);
        if (!el) return;
        setArrasto({
            ...arrasto,
            x: ajustar(arrasto.x0 + (ev.clientX - arrasto.inicioX) / escala, largura - el.largura),
            y: ajustar(arrasto.y0 + (ev.clientY - arrasto.inicioY) / escala, comprimento - el.profundidade),
        });
    }

    function terminarArrasto() {
        if (!arrasto) return;
        if (arrasto.x !== arrasto.x0 || arrasto.y !== arrasto.y0) onMover(arrasto.id, arrasto.x, arrasto.y);
        setArrasto(null);
    }

    // ---------- Largar elementos novos vindos do painel ----------

    function largar(ev: React.DragEvent) {
        ev.preventDefault();
        setAReceber(false);
        const tipo = ev.dataTransfer.getData('tipo') as TipoElemento;
        const def = tiposElemento.find((d) => d.tipo === tipo);
        const r = svgRef.current?.getBoundingClientRect();
        if (!def || !r) return;

        // Só conta se for largado em cima da planta
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;

        // O elemento fica centrado no rato
        const x = ajustar((ev.clientX - r.left) / escala - def.largura / 2, largura - def.largura);
        const y = ajustar((ev.clientY - r.top) / escala - def.profundidade / 2, comprimento - def.profundidade);
        onSoltar(tipo, x, y);
    }

    // ---------- Desenhar uma área nova ----------

    // Posição do rato em metros, dentro da planta
    function pontoEmMetros(ev: React.PointerEvent) {
        const r = svgRef.current!.getBoundingClientRect();
        return {
            x: ajustar((ev.clientX - r.left) / escala, largura),
            y: ajustar((ev.clientY - r.top) / escala, comprimento),
        };
    }

    // Retângulo do desenho, sempre com largura/comprimento positivos
    const retangulo: Retangulo | null = desenho && {
        x: Math.min(desenho.x0, desenho.x),
        y: Math.min(desenho.y0, desenho.y),
        largura: +Math.abs(desenho.x - desenho.x0).toFixed(1),
        comprimento: +Math.abs(desenho.y - desenho.y0).toFixed(1),
    };

    // ---------- Eventos do SVG ----------

    function aoPremir(ev: React.PointerEvent) {
        const p = pontoEmMetros(ev);

        if (!modoArea) {
            setSelecionadoId(null);
            onClicarPonto?.(p.x, p.y); // visualizador: clicar num ponto
            return;
        }

        svgRef.current?.setPointerCapture(ev.pointerId);
        setDesenho({ x0: p.x, y0: p.y, x: p.x, y: p.y });
    }

    function aoMover(ev: React.PointerEvent) {
        if (desenho) {
            const p = pontoEmMetros(ev);
            setDesenho({ ...desenho, x: p.x, y: p.y });
            return;
        }
        moverArrasto(ev);
    }

    function aoLargar() {
        if (retangulo) {
            // Ignora cliques e áreas minúsculas
            if (retangulo.largura >= 0.5 && retangulo.comprimento >= 0.5) onAreaDesenhada(retangulo);
            setDesenho(null);
            return;
        }
        terminarArrasto();
    }

    function aoCancelar() {
        setArrasto(null);
        setDesenho(null);
    }

    // ---------- Seleção: contorno + pegas ----------

    function renderSelecao(e: Elemento) {
        const m = px(3);
        const { x, y, largura: l, profundidade: p, rotacao } = e;
        const cx = x + l / 2;
        const cy = y + p / 2;
        const pegas = [[x - m, y - m], [x + l + m, y - m], [x - m, y + p + m], [x + l + m, y + p + m]];

        return (
            <g transform={`rotate(${rotacao} ${cx} ${cy})`} className="pointer-events-none">
                <rect x={x - m} y={y - m} width={l + m * 2} height={p + m * 2} fill="none" strokeWidth={px(2)} className="stroke-brand dark:stroke-brand-dark" />
                {pegas.map(([hx, hy], i) => (
                    <rect
                        key={i}
                        x={hx - px(4)}
                        y={hy - px(4)}
                        width={px(8)}
                        height={px(8)}
                        rx={px(2)}
                        strokeWidth={px(1.5)}
                        className="fill-white stroke-brand dark:fill-gray-900 dark:stroke-brand-dark"
                    />
                ))}
            </g>
        );
    }

    const textoEcraInteiro = t(ecraInteiro ? 'canvas.sairEcraInteiro' : 'canvas.ecraInteiro');

    return (
        <main
            ref={caixaRef}
            onDragOver={(ev) => { ev.preventDefault(); setAReceber(true); }}
            onDragLeave={() => setAReceber(false)}
            onDrop={largar}
            className="relative min-w-0 overflow-hidden bg-slate-50 dark:bg-gray-900 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-size-[24px_24px]"
        >
            {/* Aviso do modo de desenhar área */}
            {modoArea && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 h-9 px-4 rounded-lg bg-slate-800 text-[13px] text-white shadow-lg dark:bg-gray-700">
                    <i className="ri-shape-line"></i>
                    {t('area.instrucao')}
                    <button onClick={onCancelarArea} className="ml-1 text-slate-300 hover:text-white cursor-pointer">
                        <i className="ri-close-line"></i>
                    </button>
                </div>
            )}

            {/* Área com scroll quando o zoom é grande */}
            <div
                className="absolute inset-0 overflow-auto"
                onPointerDown={(ev) => {
                    // Clicar na grelha (fora da planta) também tira a seleção
                    if (!modoArea && !svgRef.current?.contains(ev.target as Node)) setSelecionadoId(null);
                }}
            >
                <div className="min-w-full min-h-full flex items-center justify-center" style={{ padding: MARGEM, paddingBottom: MARGEM + 60 }}>
                    <svg
                        ref={svgRef}
                        width={largura * escala}
                        height={comprimento * escala}
                        viewBox={`0 0 ${largura} ${comprimento}`}
                        onPointerDown={aoPremir}
                        onPointerMove={aoMover}
                        onPointerUp={aoLargar}
                        onPointerCancel={aoCancelar}
                        className={`shrink-0 overflow-visible select-none touch-none ${modoArea ? 'cursor-crosshair' : ''} ${
                            aReceber ? 'outline-2 outline-dashed outline-offset-8 outline-brand' : ''
                        }`}
                    >
                        {/* Chão + paredes exteriores */}
                        <rect x={0} y={0} width={largura} height={comprimento} strokeWidth={0.15} className="fill-white stroke-brand dark:fill-gray-800" />

                        {/* Áreas: clicar no nome para renomear/eliminar */}
                        {areas.map((a) => {
                            const clicavel = podeEditarAreas && !modoArea;

                            return (
                                <g key={a.id}>
                                    <rect
                                        x={a.x}
                                        y={a.y}
                                        width={a.largura}
                                        height={a.comprimento}
                                        fill="none"
                                        strokeWidth={px(1.5)}
                                        strokeDasharray={`${px(5)} ${px(4)}`}
                                        className="stroke-brand pointer-events-none"
                                    />
                                    <text
                                        x={a.x + px(10)}
                                        y={a.y + px(20)}
                                        fontSize={px(11)}
                                        fontWeight={500}
                                        onPointerDown={clicavel ? (ev) => ev.stopPropagation() : undefined}
                                        onClick={clicavel ? () => onEditarArea(a) : undefined}
                                        className={`fill-brand dark:fill-brand-dark ${clicavel ? 'cursor-pointer hover:underline' : 'pointer-events-none'}`}
                                    >
                                        {a.nome} · {Math.round(a.largura * a.comprimento)} m²
                                    </text>
                                </g>
                            );
                        })}

                        {/* Elementos */}
                        {visiveis.map((e) => {
                            const cor = corCamadaHex[e.camada];
                            const daMinhaCamada = editaTudo || e.camada === camadaEditavel;
                            const cx = e.x + e.largura / 2;
                            const cy = e.y + e.profundidade / 2;
                            const mostrarTexto = e.largura * escala > 50 && e.profundidade * escala > 18;
                            const contorno = idsColisao.has(e.id) ? { stroke: VERMELHO, strokeWidth: px(2.5) } : {};
                            const cursor = daMinhaCamada ? (arrasto?.id === e.id ? 'cursor-grabbing' : 'cursor-move') : 'cursor-pointer';

                            return (
                                <g
                                    key={e.id}
                                    transform={`rotate(${e.rotacao} ${cx} ${cy})`}
                                    opacity={camadaEditavel && !daMinhaCamada ? 0.7 : 1}
                                    onPointerDown={(ev) => comecarArrasto(ev, e)}
                                    className={cursor}
                                >
                                    {circulares.includes(e.tipo) ? (
                                        <circle cx={cx} cy={cy} r={Math.min(e.largura, e.profundidade) / 2} fill={cor} {...contorno} />
                                    ) : (
                                        <rect x={e.x} y={e.y} width={e.largura} height={e.profundidade} rx={px(2)} fill={cor} {...contorno} />
                                    )}
                                    {mostrarTexto && (
                                        <text x={cx} y={cy} fontSize={px(10)} fill="white" textAnchor="middle" dominantBaseline="central" className="pointer-events-none">
                                            {e.nome}
                                        </text>
                                    )}
                                    <title>{e.nome} · {t(`editor.camadas.${e.camada}`)}</title>
                                </g>
                            );
                        })}

                        {/* Seleção */}
                        {selecionado && renderSelecao(selecionado)}

                        {/* Coordenadas enquanto arrasta */}
                        {arrasto && selecionado && (
                            <text x={selecionado.x} y={selecionado.y - px(10)} fontSize={px(11)} className="fill-brand dark:fill-brand-dark pointer-events-none">
                                x {arrasto.x.toFixed(1)} m · y {arrasto.y.toFixed(1)} m
                            </text>
                        )}

                        {/* Área a ser desenhada */}
                        {retangulo && (
                            <g className="pointer-events-none">
                                <rect
                                    x={retangulo.x}
                                    y={retangulo.y}
                                    width={retangulo.largura}
                                    height={retangulo.comprimento}
                                    strokeWidth={px(2)}
                                    strokeDasharray={`${px(6)} ${px(4)}`}
                                    className="fill-brand/10 stroke-brand dark:stroke-brand-dark"
                                />
                                <text
                                    x={retangulo.x + retangulo.largura / 2}
                                    y={retangulo.y + retangulo.comprimento / 2}
                                    fontSize={px(12)}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    className="fill-brand dark:fill-brand-dark"
                                >
                                    {retangulo.largura} × {retangulo.comprimento} m
                                </text>
                            </g>
                        )}

                        {/* Ponto escolhido para uma nota (visualizador) */}
                        {marcador && (
                            <g className="pointer-events-none">
                                <circle cx={marcador.x} cy={marcador.y} r={px(14)} fill={VERMELHO} opacity={0.2} className="animate-pulse" />
                                <circle cx={marcador.x} cy={marcador.y} r={px(7)} fill={VERMELHO} stroke="white" strokeWidth={px(2)} />
                            </g>
                        )}
                    </svg>
                </div>
            </div>

            {/* Barra de baixo: dimensões */}
            <div className="absolute left-4 bottom-4 flex items-center gap-3 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-500 shadow-sm dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                <span>{largura} × {comprimento} m</span>
                <span className="w-px h-4 bg-slate-200 dark:bg-gray-700"></span>
                <span>{visiveis.length} {t('canvas.elementos')}</span>
            </div>

            {/* Barra de baixo: zoom + ecrã inteiro */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-4 flex items-center h-9 rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300">
                <button onClick={() => mudarZoom(1 / 1.25)} aria-label={t('canvas.diminuir')} className={botaoZoom}>
                    <i className="ri-subtract-line"></i>
                </button>

                <div className="flex items-center">
                    <input
                        value={textoZoom}
                        onChange={(e) => setTextoZoom(e.target.value)}
                        onBlur={aplicarZoom}
                        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                        onFocus={(e) => e.target.select()}
                        inputMode="numeric"
                        aria-label="Zoom"
                        className="w-10 text-right text-[13px] font-medium bg-transparent rounded focus:outline-none focus:bg-slate-100 dark:focus:bg-gray-700"
                    />
                    <span className="text-[13px] font-medium pr-1">%</span>
                </div>

                <button onClick={() => mudarZoom(1.25)} aria-label={t('canvas.aumentar')} className={botaoZoom}>
                    <i className="ri-add-line"></i>
                </button>

                <span className="w-px h-4 bg-slate-200 dark:bg-gray-700"></span>

                <button onClick={() => setZoom(1)} title={t('canvas.ajustar')} aria-label={t('canvas.ajustar')} className={botaoZoom}>
                    <i className="ri-aspect-ratio-line"></i>
                </button>
                <button onClick={alternarEcraInteiro} title={textoEcraInteiro} aria-label={textoEcraInteiro} className={botaoZoom}>
                    <i className={ecraInteiro ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'}></i>
                </button>
            </div>
        </main>
    );
}