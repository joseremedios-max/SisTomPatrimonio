import { useMemo, useState } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { metaNatureza } from '../natureza';
import { abrirGrupo, agruparPorProximidade, type GrupoPins } from './agruparPins';
import { MapCluster } from './MapCluster';
import { MapPin } from './MapPin';
import { RAIO_SELO, ancorar, raioGrupo } from './seloGeometria';
import type { PinBem } from './pinsDoAcervo';
import { posicionarRotulos } from './rotulosBens';
import { ZOOM_MAX, type CaixaMapa } from './vistaMapa';

interface PinosAgrupadosProps {
  /** Inverso do zoom, recebido de `renderPins`. */
  k: number;
  /** Unidades do viewBox por pixel, recebido de `renderPins`. */
  upx: number;
  /** Área desenhada (vista com margem), recebida de `renderPins`: grupos fora dela não entram no DOM. */
  regiao?: CaixaMapa;
  ancoras: PinBem[];
  /** Bem selecionado: nunca entra em agrupamentos e sempre mostra o nome. */
  selecionadoId?: string | null;
  /** Ids em destaque (sob o cursor, na lista). */
  destaques?: (string | null | undefined)[];
  /** Raio do selo em pixels de tela. */
  raio?: number;
  /** Nomes dos bens ao lado dos selos isolados, a partir de 2×. */
  nomes?: boolean;
  onHover?: (bem: BemCulturalPublicoDTO | null) => void;
  onPin?: (bem: BemCulturalPublicoDTO) => void;
  /** Agrupamento que um zoom maior separa: o pai enquadra o grupo. */
  onGrupo?: (grupo: GrupoPins) => void;
}

/** Raio desenhado (px) de um grupo de n bens, com o aro de papel e 1 px de folga. */
const raioDesenhadoPx = (n: number, raio: number) => (n > 1 ? (raioGrupo(n) / RAIO_SELO) * raio + 3 : raio) + 1;

const nomesDosMunicipios = (bens: BemCulturalPublicoDTO[]) =>
  [...new Set(bens.map((b) => b.municipioNome || 'Maranhão'))].join(', ');

/**
 * Marcadores do acervo com agrupamento em pixels de tela: selos que se
 * tocariam viram um disco com a contagem. O clique num grupo aproxima até
 * separá-lo; bens na mesma coordenada se abrem em anel.
 */
export function PinosAgrupados({ k, upx, regiao, ancoras, selecionadoId, destaques = [], raio = 11, nomes = false, onHover, onPin, onGrupo }: PinosAgrupadosProps) {
  const [aberto, setAberto] = useState<{ id: string; k: number } | null>(null);
  const zoom = 1 / k;
  const selecionada = ancoras.find((a) => a.bem.id === selecionadoId);
  const grupos = useMemo(
    () =>
      agruparPorProximidade(
        selecionadoId ? ancoras.filter((a) => a.bem.id !== selecionadoId) : ancoras,
        (2 * raio + 4) * upx,
        (n) => raioDesenhadoPx(n, raio) * upx
      ),
    [ancoras, selecionadoId, raio, upx]
  );
  const emDestaque = (id: string) => destaques.includes(id);

  const pino = (p: { bem: BemCulturalPublicoDTO; x: number; y: number }, ativo = emDestaque(p.bem.id)) => {
    const m = metaNatureza(p.bem.natureza);
    return (
      <MapPin
        key={p.bem.id}
        x={p.x}
        y={p.y}
        emblema={m.emblema}
        tinta={m.tinta}
        rotulo={`${p.bem.nome} — ${p.bem.municipioNome || 'Maranhão'}`}
        raioPx={raio}
        active={ativo}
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
  };

  const clicarGrupo = (g: GrupoPins) => {
    // Extensão das âncoras, em pixels, no zoom máximo: se nenhum zoom separa
    // os selos (ou o zoom já está no limite), o grupo se abre em anel.
    const span = Math.max(g.caixa.x1 - g.caixa.x0, g.caixa.y1 - g.caixa.y0);
    const separavel = (span / upx) * (ZOOM_MAX / zoom) > 2 * raio + 4;
    if (separavel && onGrupo && zoom < ZOOM_MAX - 0.05) onGrupo(g);
    else setAberto({ id: g.id, k });
  };

  const naRegiao = (g: GrupoPins) => !regiao || (g.x > regiao.x0 && g.x < regiao.x1 && g.y > regiao.y0 && g.y < regiao.y1);
  const visiveis = regiao ? grupos.filter(naRegiao) : grupos;

  // Destaques por último (acima); depois, de norte a sul.
  const ordenados = [...visiveis].sort((a, b) => {
    const da = a.bens.some((x) => emDestaque(x.id)) ? 1 : 0;
    const db = b.bens.some((x) => emDestaque(x.id)) ? 1 : 0;
    return da - db || a.y - b.y;
  });

  const isolados = visiveis.filter((g) => g.bens.length === 1).map((g) => ({ bem: g.bens[0], x: g.x, y: g.y }));
  const rotulos =
    nomes && (zoom >= 2 || selecionada)
      ? posicionarRotulos(
          [...(selecionada ? [selecionada] : []), ...(zoom >= 2 ? isolados : [])].map((p) => ({ id: p.bem.id, texto: p.bem.nome, x: p.x, y: p.y })),
          visiveis.map((g) => ({ x: g.x, y: g.y, r: raioDesenhadoPx(g.bens.length, raio) })),
          upx,
          raio
        )
      : [];

  return (
    <>
      {ordenados.map((g) => {
        if (g.bens.length === 1) return pino({ bem: g.bens[0], x: g.x, y: g.y });
        if (aberto?.id === g.id && aberto.k === k) {
          const pinos = abrirGrupo(g, (2 * raio + 6) * upx);
          return (
            <g key={g.id} className="map-anel">
              <g stroke="#3A3325" strokeOpacity="0.5" strokeWidth="1.2">
                {pinos.map((p) => (
                  <line key={p.bem.id} x1={p.ax} y1={p.ay} x2={p.x} y2={p.y} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
              <circle style={ancorar(g.x, g.y)} r="3.5" fill="#3A3325" stroke="#FBF6E9" strokeWidth="1.4" />
              {pinos.map((p) => pino(p))}
            </g>
          );
        }
        return (
          <MapCluster
            key={g.id}
            x={g.x}
            y={g.y}
            bens={g.bens}
            raioPx={raio}
            active={g.bens.some((b) => emDestaque(b.id))}
            rotulo={`${g.bens.length} bens em ${nomesDosMunicipios(g.bens)} — aproximar`}
            onClick={(e) => {
              e.stopPropagation();
              clicarGrupo(g);
            }}
          />
        );
      })}

      {selecionada && pino(selecionada, true)}

      {rotulos.length > 0 && (
        <g className="map-rotulos-bens" style={{ pointerEvents: 'none' }}>
          {rotulos.map((r) => {
            const sel = r.id === selecionadoId;
            return (
              <g key={r.id} className={sel ? 'sel' : undefined} style={ancorar(r.x, r.y)}>
                <rect
                  x={r.dx}
                  y={-r.altura / 2}
                  width={r.largura}
                  height={r.altura}
                  rx="4"
                  fill={sel ? '#2C2A21' : 'rgba(251,246,233,0.94)'}
                  stroke={sel ? 'none' : 'rgba(90,70,40,0.28)'}
                  strokeWidth="1"
                />
                <text x={r.dx + 9} y="4.2" fontFamily="var(--font-sans)" fontWeight="500" fontSize="12" fill={sel ? '#FBF6E9' : '#2A2214'}>
                  {r.texto}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </>
  );
}
