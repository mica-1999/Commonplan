import { corCamadaHex } from '../../data/layoutData';
import type { Projeto } from '../../types/projetos';

type Props = {
    largura: number;
    comprimento: number;
    preview: Projeto['preview'];
};

// Tipos pequenos desenhados como círculo (igual à grelha)
const circulares = ['Tomada', 'Cadeira', 'Extintor'];

// Pré-visualização da planta real, à escala, sem texto
export default function MiniPlanta({ largura, comprimento, preview }: Props) {
    return (
        <svg
            viewBox={`0 0 ${largura} ${comprimento}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full max-w-[240px]"
        >
            {/* Chão + paredes */}
            <rect x={0} y={0} width={largura} height={comprimento} rx={0.2} className="fill-blue-50 stroke-brand dark:fill-brand-dark/10" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />

            {/* Áreas (tracejado, como na grelha) */}
            {preview?.areas.map((a, i) => (
                <rect key={i} x={a.x} y={a.y} width={a.largura} height={a.comprimento} fill="none" className="stroke-brand" strokeWidth={1} strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
            ))}

            {/* Elementos */}
            {preview?.elementos.map((e, i) => {
                const cx = e.x + e.largura / 2;
                const cy = e.y + e.profundidade / 2;
                return (
                    <g key={i} transform={`rotate(${e.rotacao} ${cx} ${cy})`}>
                        {circulares.includes(e.tipo) ? (
                            <circle cx={cx} cy={cy} r={Math.min(e.largura, e.profundidade) / 2} fill={corCamadaHex[e.camada]} />
                        ) : (
                            <rect x={e.x} y={e.y} width={e.largura} height={e.profundidade} rx={0.08} fill={corCamadaHex[e.camada]} />
                        )}
                    </g>
                );
            })}
        </svg>
    );
}