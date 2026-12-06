import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projetosMock, elementosMock, areasMock, camadasEditor } from '../../data/layoutData';
import type { Elemento, Especialidade, Vista } from '../../types/editor';
import EditorBarra from './EditorBarra'; 
import CamadasPainel from './CamadasPainel';

export default function EditorSection() {
    const { id } = useParams();
    const { utilizador } = useAuth();

    const projeto = projetosMock.find((p) => p.id === id) ?? projetosMock[0];

    const [elementos, setElementos] = useState<Elemento[]>(elementosMock);
    const [areas] = useState(areasMock);
    const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
    const [vista, setVista] = useState<Vista>('2D');
    const [camadasVisiveis, setCamadasVisiveis] = useState<Record<Especialidade, boolean>>(
        Object.fromEntries(camadasEditor.map((c) => [c.id, true])) as Record<Especialidade, boolean>
    );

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

    return (
        <div className="flex flex-col h-[calc(100vh-88px)]">
            <EditorBarra projeto={projeto} vista={vista} setVista={setVista} colisoes={colisoes} />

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
        </div>
    );
}