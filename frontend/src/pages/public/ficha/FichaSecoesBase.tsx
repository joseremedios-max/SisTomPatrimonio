import { useMemo } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { DossiePublicoDTO } from '../../../types/publicDossier';
import { Icon } from '../../../components/sip/Icon';
import { MapaMaranhao } from '../../../components/sip/mapa/MapaMaranhao';
import { MapPin } from '../../../components/sip/mapa/MapPin';
import { posicionarPins } from '../../../components/sip/mapa/pinsDoAcervo';
import { STATUS_BADGE, metaNatureza } from '../../../components/sip/natureza';
import { FichaIndicador, FichaMeta, FichaSecao } from './FichaBlocos';
import { formatarData, humanizar } from './fichaFormat';

type Props = { bem: BemCulturalPublicoDTO; dossie: DossiePublicoDTO | null; num: string };

export function SecaoIdentificacao({ bem, num }: Props) {
  return (
    <FichaSecao id="ident" num={num} titulo="Identificação">
      <div className="ficha-meta-grid">
        <FichaMeta k="Código SIP" v={bem.codigo} mono />
        <FichaMeta k="Natureza" v={metaNatureza(bem.natureza).label} />
        <FichaMeta k="Tipologia" v={bem.tipologia} />
        <FichaMeta k="Período histórico" v={bem.periodoHistorico} />
        <FichaMeta k="Situação no acervo" v={STATUS_BADGE[bem.status]?.label ?? humanizar(bem.status)} />
        <FichaMeta k="Município" v={bem.municipioNome ? `${bem.municipioNome} · MA` : 'Maranhão'} />
      </div>
    </FichaSecao>
  );
}

export function SecaoProtecao({ bem, dossie, num }: Props) {
  const protecoes = dossie?.protecoes ?? [];
  return (
    <FichaSecao id="protec" num={num} titulo="Proteção e situação jurídica">
      <div className="ficha-meta-grid">
        <FichaMeta k="Esfera de proteção" v={bem.esferaProtecao} />
        <FichaMeta k="Livro do tombo / registro" v={bem.livroTombo} />
        <FichaMeta k="Instrumento de proteção" v={bem.instrumentoProtecao} />
        <FichaMeta k="Atos registrados" v={protecoes.length ? `${protecoes.length}` : 'Não constam no dossiê público'} />
      </div>

      {protecoes.map((p) => (
        <div key={p.id} className="ficha-protecao" style={{ marginTop: 22 }}>
          <div className="ficha-protecao-head">
            <span className="mono">{p.numeroProcesso}</span>
            <span className="badge preservado">
              <span className="dot" />
              {humanizar(p.fase)}
            </span>
          </div>
          <div className="ficha-meta-grid">
            <FichaMeta k="Tipo de proteção" v={humanizar(p.tipoProtecao)} />
            <FichaMeta k="Esfera" v={humanizar(p.esfera)} />
            <FichaMeta k="Inscrição / folha" v={[p.numeroInscricao, p.folha].filter(Boolean).join(' · ')} mono />
            <FichaMeta k="Ato normativo" v={p.atoNormativo} />
            <FichaMeta k="Abertura do processo" v={formatarData(p.dataAbertura)} />
            <FichaMeta k="Decisão" v={formatarData(p.dataDecisao)} />
          </div>
          {p.observacao && (
            <div className="ficha-note petroleum">
              <Icon name="info" size={16} style={{ color: 'var(--petroleum)' }} />
              <div>{p.observacao}</div>
            </div>
          )}
        </div>
      ))}

      {bem.natureza === 'ARQUEOLOGICO' && (
        <div className="ficha-note ochre">
          <Icon name="lock" size={16} style={{ color: 'var(--ochre)' }} />
          <div>
            <strong>Proteção geoespacial</strong>
            Para prevenir depredação ou coleta clandestina (Lei nº 3.924/1961), a localização pública deste sítio é
            generalizada; as coordenadas exatas ficam restritas à equipe técnica.
          </div>
        </div>
      )}
    </FichaSecao>
  );
}

export function SecaoHistorico({ bem, num }: Props) {
  const paragrafos = (bem.descricao || bem.resumoPublico || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const [primeiro, ...resto] = paragrafos;
  return (
    <FichaSecao id="hist" num={num} titulo="Histórico e significância">
      {primeiro ? (
        <p className="ficha-lede">
          <span className="capitular">{primeiro.charAt(0)}</span>
          {primeiro.slice(1)}
        </p>
      ) : (
        <p className="ficha-empty">Descrição histórica em atualização pela curadoria técnica SECMA / IPHAN.</p>
      )}
      {resto.length > 0 && (
        <div className="ficha-prose">
          {resto.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      {bem.significanciaCultural && (
        <div className="ficha-note gold">
          <Icon name="shield" size={16} style={{ color: 'var(--gold)' }} />
          <div>
            <strong>Por que este bem é patrimônio cultural</strong>
            {bem.significanciaCultural}
          </div>
        </div>
      )}
    </FichaSecao>
  );
}

export function SecaoSalvaguarda({ dossie, num }: Props) {
  const salvaguardas = dossie?.salvaguardas ?? [];
  if (!salvaguardas.length) return null;
  return (
    <FichaSecao id="salv" num={num} titulo="Salvaguarda">
      <div className="ficha-indicators">
        <FichaIndicador label="Planos registrados" valor={salvaguardas.length} cor="var(--gold)" />
        <FichaIndicador label="Situação do 1º plano" valor={humanizar(salvaguardas[0].status)} cor="var(--petroleum)" />
        <FichaIndicador label="Vigência até" valor={formatarData(salvaguardas[0].vigenciaFim) ?? '—'} />
      </div>
      {salvaguardas.map((s) => (
        <div key={s.id} className="ficha-protecao">
          <div className="ficha-protecao-head">
            <span className="display" style={{ fontSize: 19 }}>
              {s.titulo}
              {s.versao ? ` · v${s.versao}` : ''}
            </span>
            <span className="badge tombado">
              <span className="dot" />
              {humanizar(s.status)}
            </span>
          </div>
          {s.objetivo && <p className="ficha-prose" style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>{s.objetivo}</p>}
          <div className="ficha-meta-grid" style={{ marginTop: 8 }}>
            <FichaMeta k="Início da vigência" v={formatarData(s.vigenciaInicio)} />
            <FichaMeta k="Fim da vigência" v={formatarData(s.vigenciaFim)} />
          </div>
        </div>
      ))}
    </FichaSecao>
  );
}

export function SecaoLocalizacao({ bem, num }: Props) {
  const pin = useMemo(() => posicionarPins([bem])[0], [bem]);
  const meta = metaNatureza(bem.natureza);
  const temCoord = bem.latitude != null && bem.longitude != null;
  return (
    <FichaSecao id="loc" num={num} titulo="Localização">
      <div className="ficha-loc">
        <div>
          <FichaMeta k="Município" v={bem.municipioNome ?? 'Maranhão'} />
          <FichaMeta k="Unidade federativa" v="Maranhão" />
          <FichaMeta
            k="Coordenadas"
            v={temCoord ? `${bem.latitude!.toFixed(4)}, ${bem.longitude!.toFixed(4)}` : 'Não publicadas'}
            mono
          />
          <FichaMeta k="Datum" v={temCoord ? 'WGS 84 · EPSG:4326' : undefined} mono />
          <FichaMeta
            k="Precisão"
            v={bem.natureza === 'ARQUEOLOGICO' ? 'Referência generalizada' : temCoord ? 'Ponto de referência público' : undefined}
          />
        </div>
        <div className="ficha-loc-map">
          <MapaMaranhao
            bare
            showChrome={false}
            showNeighbors={false}
            showCompass={false}
            showScale={false}
            hideAttrib
            renderPins={(k) =>
              pin ? (
                <MapPin x={pin.x} y={pin.y} emblema={meta.emblema} tinta={meta.tinta} rotulo={bem.nome} size={1.2 * k} active />
              ) : null
            }
          />
        </div>
      </div>
    </FichaSecao>
  );
}
