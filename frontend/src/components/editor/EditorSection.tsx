import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProjeto } from '../../api/projetos';
import type { Projeto } from '../../types/projetos';
import { useAuth } from '../../context/AuthContext';
import { elementosMock, camadasEditor } from '../../data/layoutData';
import type { Elemento, Especialidade, Vista } from '../../types/editor';
import EditorBarra from './EditorBarra'; 
import CamadasPainel from './CamadasPainel';
import EquipaModal from './EquipaModal';

export default function EditorSection() {
    const { id } = useParams();
    const { utilizador } = useAuth();

    const navigate = useNavigate();
    const [projeto, setProjeto] = useState<Projeto | null>(null);

    useEffect(() => {
        if (!id) return;
        getProjeto(id).then(setProjeto).catch(() => navigate('/projetos'));
    }, [id]);

    const [elementos] = useState<Elemento[]>(elementosMock);
    const [vista, setVista] = useState<Vista>('2D');
    const [camadasVisiveis, setCamadasVisiveis] = useState<Record<Especialidade, boolean>>(
        Object.fromEntries(camadasEditor.map((c) => [c.id, true])) as Record<Especialidade, boolean>
    );

    const [equipaAberta, setEquipaAberta] = useState(false);
    const podeGerirEquipa = utilizador?.papel === 'GestorDeProjeto' || utilizador?.papel === 'Administrador';

    const toggleCamada = (camada: Especialidade) =>
    setCamadasVisiveis((anterior) => ({ ...anterior, [camada]: !anterior[camada] }));

    // A camada que este utilizador pode editar
    const camadaEditavel: Especialidade | null =
        utilizador?.papel === 'TecnicoDeEspecialidade'
            ? (utilizador.especialidade as Especialidade)
            : utilizador?.papel === 'Projetista' || utilizador?.papel === 'GestorDeProjeto'
                ? 'Arquitetura'
                : null; // cliente: só consulta

    const colisoes = 0; // deteção de colisões

    if (!projeto) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-88px)]">
                <i className="ri-loader-4-line text-3xl text-brand animate-spin dark:text-brand-dark"></i>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-88px)]">
            <EditorBarra projeto={projeto} vista={vista} setVista={setVista} colisoes={colisoes} podeGerirEquipa={podeGerirEquipa} onEquipa={() => setEquipaAberta(true)} />

            <div className="flex-1 grid grid-cols-[260px_1fr_290px] min-h-0">
                <CamadasPainel
                    elementos={elementos}
                    camadasVisiveis={camadasVisiveis}
                    toggleCamada={toggleCamada}
                    camadaEditavel={camadaEditavel}
                />
                {/* Passo 3: EditorCanvas */}
                <main className="bg-slate-50 dark:bg-gray-900"></main>

                {/* Passo 4: PropriedadesPainel */}
                <aside className="bg-white border-l border-slate-200 dark:bg-gray-800 dark:border-gray-700"></aside>
            </div>
            <EquipaModal aberto={equipaAberta} fechar={() => setEquipaAberta(false)} projetoId={projeto.id} />
        </div>
    );
}