import { useMemo } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { metaNatureza } from '../natureza';
import { RAIO_AGRUPAMENTO, ZOOM_ABRIR_GRUPOS, abrirGrupo, agruparPorProximidade, type GrupoPins } from './agruparPins';
import { MapCluster } from './MapCluster';
import { MapPin } from './MapPin';
import type { PinBem } from './pinsDoAcervo';

interface PinosAgrupadosProps {
  /** Fator de escala inversa do zoom recebido de `renderPins`. */
  k: number;
  ancoras: PinBem[];
  /** Ids em destaque (selecionado, sob o cursor). */
  destaques?: (string | null | undefined)[];
  escala?: number;
  onHover?: (bem: BemCulturalPublicoDTO | null) => void;
  onPin?: (bem: BemCulturalPublicoDTO) => void;
  onGrupo?: (grupo: GrupoPins) => void;
}

const nomesDosMunicipios = (bens: BemCulturalPublicoDTO[]) =>
  [...new Set(bens.map((b) => b.municipioNome || 'Maranhão'))].join(', ');

/**
 * Marcadores do acervo com agrupamento por proximidade: na escala estadual os
 * bens vizinhos viram um medalhão com contagem; ao aproximar, o grupo se abre
 * em anel com linhas de chamada até a âncora real.
 */
export function PinosAgrupados({ k, ancoras, destaques = [], escala = 1.08, onHover, onPin, onGrupo }: PinosAgrupadosProps) {
  // Medalhões maiores pedem raios de agrupamento e de abertura proporcionais.
  const fator = escala / 1.08;
  const mapa = useMemo(() => new Map(ancoras.map((a) => [a.bem.id, a])), [ancoras]);
  const grupos = useMemo(() => agruparPorProximidade(ancoras, RAIO_AGRUPAMENTO * k * fator), [ancoras, k, fator]);
  const aberto = 1 / k >= ZOOM_ABRIR_GRUPOS;
  const emDestaque = (id: string) => destaques.includes(id);
  const tamanho = escala * k;

  // Grupos com destaque são desenhados por último, acima dos demais.
  const ordenados = [...grupos].sort((a, b) => {
    const da = a.bens.some((x) => emDestaque(x.id)) ? 1 : 0;
    const db = b.bens.some((x) => emDestaque(x.id)) ? 1 : 0;
    return da - db || a.y - b.y;
  });

  return (
    <>
      {ordenados.map((g) => {
        if (g.bens.length > 1 && !aberto) {
          return (
            <MapCluster
              key={g.id}
              x={g.x}
              y={g.y}
              bens={g.bens}
              size={tamanho}
              active={g.bens.some((b) => emDestaque(b.id))}
              rotulo={`${g.bens.length} bens em ${nomesDosMunicipios(g.bens)} — aproximar`}
              onClick={(e) => {
                e.stopPropagation();
                onGrupo?.(g);
              }}
            />
          );
        }
        const pinos = abrirGrupo(g, mapa, k * fator);
        const anel = g.bens.length > 1;
        return (
          <g key={g.id}>
            {anel && (
              <g stroke="#3A3325" strokeOpacity="0.55" strokeWidth={0.12 * k} strokeDasharray={`${0.35 * k} ${0.25 * k}`}>
                {pinos.map((p) => (
                  <line key={p.bem.id} x1={p.ax} y1={p.ay} x2={p.x} y2={p.y} />
                ))}
                <circle cx={g.x} cy={g.y} r={0.42 * k} fill="#3A3325" stroke="#FBF3DC" strokeWidth={0.14 * k} strokeOpacity="1" strokeDasharray="none" />
              </g>
            )}
            {pinos.map((p) => {
              const m = metaNatureza(p.bem.natureza);
              return (
                <MapPin
                  key={p.bem.id}
                  x={p.x}
                  y={p.y}
                  emblema={m.emblema}
                  tinta={m.tinta}
                  variante={anel ? 'medalhao' : 'pino'}
                  rotulo={`${p.bem.nome} — ${p.bem.municipioNome || 'Maranhão'}`}
                  size={tamanho}
                  active={emDestaque(p.bem.id)}
                  onClick={
                    onPin
                      ? (e) => {
                          e.stopPropagation();
                          onPin(p.bem);
                        }
                      : undefined
                  }
                  onMouseEnter={onHover ? () => onHover(p.bem) : undefined}
                  onMouseLeave={onHover ? () => onHover(null) : undefined}
                  onFocus={onHover ? () => onHover(p.bem) : undefined}
                  onBlur={onHover ? () => onHover(null) : undefined}
                />
              );
            })}
          </g>
        );
      })}
    </>
  );
}
