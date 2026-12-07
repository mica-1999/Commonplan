import { useEffect, useMemo, useState } from 'react';
import { detetarColisoes } from '../../utils/colisoes';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { showToast } from '../reusable/Toasters';
import { getProjeto } from '../../api/projetos';
import { getPlanta, atualizarElemento, criarElemento, eliminarElemento, criarArea, atualizarArea, eliminarArea } from '../../api/planta';
import { camadasEditor } from '../../data/layoutData';
import type { Projeto } from '../../types/projetos';
import type { Area, Elemento, Especialidade, TipoElemento, Vista } from '../../types/editor';
import EditorBarra from './EditorBarra';
import CamadasPainel from './CamadasPainel';
import PropriedadesPainel from './PropriedadesPainel';
import EquipaModal from './EquipaModal';
import EditorCanvas from './EditorCanvas';
import AreaModal from './AreaModal';
import { criarSnapshot } from '../../api/snapshots';
import SnapshotsModal from './SnapshotsModal';

export default function EditorSection() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { utilizador } = useAuth();
    const { t, theme } = useTheme();

    // Dados do projeto e da planta (vêm do servidor)
    const [projeto, setProjeto] = useState<Projeto | null>(null);
    const [areas, setAreas] = useState<Area[]>([]);
    const [elementos, setElementos] = useState<Elemento[]>([]);
    const [camadaEditavel, setCamadaEditavel] = useState<Especialidade | null>(null);
    const [dimensoes, setDimensoes] = useState({ largura: 20, comprimento: 15 });
    const [modoArea, setModoArea] = useState(false);
    const [areaModal, setAreaModal] = useState<{ area?: Area; retangulo?: { x: number; y: number; largura: number; comprimento: number } } | null>(null);
    const [snapshotsAberto, setSnapshotsAberto] = useState(false);

    // Estado do editor
    const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
    const [vista, setVista] = useState<Vista>('2D');
    const [camadasVisiveis, setCamadasVisiveis] = useState<Record<Especialidade, boolean>>(
        Object.fromEntries(camadasEditor.map((c) => [c.id, true])) as Record<Especialidade, boolean>
    );
    const [equipaAberta, setEquipaAberta] = useState(false);

    useEffect(() => {
        if (!id) return;
        Promise.all([getProjeto(id), getPlanta(id)])
            .then(([p, planta]) => {
                setProjeto(p);
                setAreas(planta.areas);
                setElementos(planta.elementos);
                setCamadaEditavel(planta.camadaEditavel);
                setDimensoes({ largura: planta.largura, comprimento: planta.comprimento });
            })
            .catch(() => navigate('/projetos'));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const toggleCamada = (camada: Especialidade) =>
        setCamadasVisiveis((anterior) => ({ ...anterior, [camada]: !anterior[camada] }));

    const selecionado = elementos.find((e) => e.id === selecionadoId) ?? null;
    const podeGerirEquipa = utilizador?.papel === 'GestorDeProjeto' || utilizador?.papel === 'Administrador';
    const podeCriarSnapshot = utilizador?.papel === 'GestorDeProjeto'; 
    const podeEditarAreas = camadaEditavel === 'Arquitetura';

    // Colisões calculadas em tempo real
    const paresColisao = useMemo(() => detetarColisoes(elementos), [elementos]);
    const colisoes = paresColisao.length;
    const idsColisao = useMemo(() => new Set(paresColisao.flat().map((e) => e.id)), [paresColisao]);

    // Com quem é que o elemento selecionado colide
    const colisoesSelecionado = selecionado
        ? paresColisao.filter(([a, b]) => a.id === selecionado.id || b.id === selecionado.id)
            .map(([a, b]) => (a.id === selecionado.id ? b : a))
        : [];

    // Substitui um elemento alterado na lista
    const substituir = (alterado: Elemento) =>
        setElementos((anteriores) => anteriores.map((e) => (e.id === alterado.id ? alterado : e)));

    async function guardarElemento(dados: Partial<Elemento>) {
        if (!selecionado) return;
        try {
            substituir(await atualizarElemento(selecionado.id, dados));
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
            substituir({ ...selecionado }); // repõe os valores no painel
        }
    }

    async function duplicarElemento() {
        if (!selecionado || !projeto) return;
        try {
            // Cria um igual, ligeiramente desviado, com as mesmas medidas
            const novo = await criarElemento(projeto.id, selecionado.tipo, selecionado.x + 0.5, selecionado.y + 0.5);
            const copia = await atualizarElemento(novo.id, {
                largura: selecionado.largura, profundidade: selecionado.profundidade,
                altura: selecionado.altura, rotacao: selecionado.rotacao,
            });
            setElementos((anteriores) => [...anteriores, copia]);
            setSelecionadoId(copia.id);
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
        }
    }

    async function eliminarSelecionado() {
        if (!selecionado) return;
        try {
            await eliminarElemento(selecionado.id);
            setElementos((anteriores) => anteriores.filter((e) => e.id !== selecionado.id));
            setSelecionadoId(null);
            showToast('success', t('propriedades.eliminado'), theme);
        } catch {
            showToast('error', t('propriedades.erro'), theme);
        }
    }

    // Mover: atualiza logo no ecrã e depois guarda; se o servidor recusar, volta atrás
    async function moverElemento(id: string, x: number, y: number) {
        const antes = elementos.find((e) => e.id === id);
        setElementos((anteriores) => anteriores.map((e) => (e.id === id ? { ...e, x, y } : e)));
        try {
            substituir(await atualizarElemento(id, { x, y }));
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
            if (antes) substituir(antes);
        }
    }

    // Largar um elemento novo vindo do painel (RF-CE-10.1)
    async function soltarElemento(tipo: TipoElemento, x: number, y: number) {
        if (!projeto) return;
        try {
            const novo = await criarElemento(projeto.id, tipo, x, y);
            setElementos((anteriores) => [...anteriores, novo]);
            setSelecionadoId(novo.id);
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
        }
    }

    // Recarrega áreas e elementos (a área dos elementos pode ter mudado)
    async function recarregarPlanta() {
        if (!projeto) return;
        const planta = await getPlanta(projeto.id);
        setAreas(planta.areas);
        setElementos(planta.elementos);
    }

    async function confirmarArea(nome: string) {
        if (!projeto || !areaModal) return;
        try {
            if (areaModal.retangulo) await criarArea(projeto.id, { nome, ...areaModal.retangulo });
            else if (areaModal.area) await atualizarArea(areaModal.area.id, { nome });
            await recarregarPlanta();
            showToast('success', t(areaModal.retangulo ? 'area.criada' : 'area.guardada'), theme);
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
        }
        setAreaModal(null);
    }

    async function eliminarAreaAtual() {
        if (!areaModal?.area) return;
        try {
            await eliminarArea(areaModal.area.id);
            await recarregarPlanta();
            showToast('success', t('area.eliminada'), theme);
        } catch {
            showToast('error', t('propriedades.erro'), theme);
        }
        setAreaModal(null);
    }

    // Criar snapshot (UC-24): o servidor recusa se houver colisões (RF-SV-26)
    async function novoSnapshot() {
        if (!projeto) return;
        try {
            const s = await criarSnapshot(projeto.id);
            showToast('success', t('snapshots.criado').replace('{v}', String(s.versao)), theme);
            setProjeto(await getProjeto(projeto.id)); // o estado pode ter passado a "Em validação"
        } catch (e) {
            showToast('error', e instanceof Error ? e.message : t('propriedades.erro'), theme);
        }
    }

    if (!projeto) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-88px)]">
                <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-88px)]">
            <EditorBarra
                projeto={projeto} vista={vista} setVista={setVista} colisoes={colisoes}
                podeGerirEquipa={podeGerirEquipa} onEquipa={() => setEquipaAberta(true)}
                onVerColisoes={() => paresColisao[0] && setSelecionadoId(paresColisao[0][0].id)}
                podeCriarSnapshot={podeCriarSnapshot}
                onCriarSnapshot={novoSnapshot}
                onSnapshots={() => setSnapshotsAberto(true)}
            />

            <div className="flex-1 grid grid-cols-[260px_1fr_290px] min-h-0">
                <CamadasPainel
                    elementos={elementos}
                    camadasVisiveis={camadasVisiveis}
                    toggleCamada={toggleCamada}
                    camadaEditavel={camadaEditavel}
                    onNovaArea={() => { setModoArea(true); setSelecionadoId(null); }}
                />

                <EditorCanvas
                    largura={dimensoes.largura}
                    comprimento={dimensoes.comprimento}
                    areas={areas}
                    elementos={elementos}
                    camadasVisiveis={camadasVisiveis}
                    camadaEditavel={camadaEditavel}
                    selecionadoId={selecionadoId}
                    setSelecionadoId={setSelecionadoId}
                    onMover={moverElemento}
                    onSoltar={soltarElemento}
                    modoArea={modoArea}
                    podeEditarAreas={podeEditarAreas}
                    onAreaDesenhada={(r) => { setModoArea(false); setAreaModal({ retangulo: r }); }}
                    onCancelarArea={() => setModoArea(false)}
                    onEditarArea={(a) => setAreaModal({ area: a })}
                    idsColisao={idsColisao}
                />

                <PropriedadesPainel
                    elemento={selecionado}
                    areas={areas}
                    podeEditar={!!selecionado && selecionado.camada === camadaEditavel}
                    onGuardar={guardarElemento}
                    onDuplicar={duplicarElemento}
                    onEliminar={eliminarSelecionado}
                    colisoes={colisoesSelecionado}
                />
            </div>
            <AreaModal
                aberto={!!areaModal}
                editar={!!areaModal?.area}
                nomeInicial={areaModal?.area?.nome ?? ''}
                dimensoes={areaModal?.retangulo ?? (areaModal?.area ? { largura: areaModal.area.largura, comprimento: areaModal.area.comprimento } : null)}
                fechar={() => setAreaModal(null)}
                onConfirmar={confirmarArea}
                onEliminar={eliminarAreaAtual}
            />
            <SnapshotsModal aberto={snapshotsAberto} fechar={() => setSnapshotsAberto(false)} projetoId={projeto.id} />
            <EquipaModal aberto={equipaAberta} fechar={() => setEquipaAberta(false)} projetoId={projeto.id} />
        </div>
    );
}