import type { CamadaEspacialDTO } from '../../../types/dtos';
import { FieldLabel } from '../../../components/forms/FieldLabel';
import {
  IconAdminGeoGis,
  IconAdminVistorias,
  IconAzulejoColonial,
  IconEditar,
  IconEscudoOuvidoria,
  IconLixeira,
  IconLupa,
  IconPinMapa,
  IconSalvarLocal,
  IconUrnaSambaqui,
} from '../../../components/icons/SipmaIcons';

interface GisSidebarProps {
  busca: string;
  onChangeBusca: (val: string) => void;
  camadasFiltradas: CamadaEspacialDTO[];
  camadaAtiva: CamadaEspacialDTO | null;
  onSelecionarCamada: (c: CamadaEspacialDTO) => void;
  podeEditarCartografia: boolean;
  isAdmin: boolean;
  isConsultor: boolean;
  modoAjusteVertices: boolean;
  tipoZonaCartografica: 'POLIGONAL_TOMBAMENTO' | 'AREA_ENTORNO';
  onChangeTipoZonaCartografica: (zona: 'POLIGONAL_TOMBAMENTO' | 'AREA_ENTORNO') => void;
  onIniciarAjusteVertices: () => void;
  onSalvarVertices: () => void;
  onCancelarAjusteVertices: () => void;
  onValidarCamadaAdmin: () => void;
  onRemoverPoligonal: () => void;
  codigoVistoriaGps: string;
  onChangeCodigoVistoriaGps: (val: string) => void;
  descricaoFotoGps: string;
  onChangeDescricaoFotoGps: (val: string) => void;
  capturandoGps: boolean;
  onCapturarGps: () => void;
}

export function GisSidebar({
  busca,
  onChangeBusca,
  camadasFiltradas,
  camadaAtiva,
  onSelecionarCamada,
  podeEditarCartografia,
  isAdmin,
  isConsultor,
  modoAjusteVertices,
  tipoZonaCartografica,
  onChangeTipoZonaCartografica,
  onIniciarAjusteVertices,
  onSalvarVertices,
  onCancelarAjusteVertices,
  onValidarCamadaAdmin,
  onRemoverPoligonal,
  codigoVistoriaGps,
  onChangeCodigoVistoriaGps,
  descricaoFotoGps,
  onChangeDescricaoFotoGps,
  capturandoGps,
  onCapturarGps,
}: GisSidebarProps) {
  return (
    <aside className="space-y-4 lg:col-span-4">
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <IconLupa
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={busca}
            onChange={(e) => onChangeBusca(e.target.value)}
            placeholder="Filtrar bem cultural ou código..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <ul className="max-h-72 space-y-2 overflow-y-auto">
          {camadasFiltradas.map((c) => {
            const selecionado = c.bemId === camadaAtiva?.bemId;
            return (
              <li key={c.bemId}>
                <button
                  type="button"
                  onClick={() => onSelecionarCamada(c)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    selecionado
                      ? 'border-emerald-700 bg-emerald-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                      {c.sigilosoArqueologico ? (
                        <IconUrnaSambaqui size={14} className="text-amber-700" />
                      ) : (
                        <IconAzulejoColonial size={14} className="text-[#154348]" />
                      )}
                      <span>{c.bemCodigo}</span>
                    </span>
                    {c.validadaParaPublicacao ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        Validada
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        Instrução
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-medium text-slate-800">{c.bemNome}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      {c.latitudeExata.toFixed(6)}, {c.longitudeExata.toFixed(6)}
                    </span>
                    {c.poligonalTombamento && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                        {c.tipoZonaCartografica === 'AREA_ENTORNO' ? 'Entorno' : 'Tombamento'}
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {podeEditarCartografia && camadaAtiva && (
        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm">
          <h3 className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-slate-900">
            <IconAdminGeoGis size={16} className="text-[#154348]" />
            <span>Poligonal de {camadaAtiva.bemCodigo}</span>
          </h3>

          <div>
            <FieldLabel
              label="Tipo de Área Cartográfica"
              required
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            />
            <select
              value={tipoZonaCartografica}
              onChange={(e) =>
                onChangeTipoZonaCartografica(
                  e.target.value as 'POLIGONAL_TOMBAMENTO' | 'AREA_ENTORNO'
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value="POLIGONAL_TOMBAMENTO">Perímetro Tombado (Poligonal)</option>
              <option value="AREA_ENTORNO">Área de Entorno / Amortecimento</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-500">
              Para salvar uma nova poligonal, ajuste ao menos 3 vértices no mapa.
            </p>
          </div>

          {!modoAjusteVertices ? (
            <button
              type="button"
              onClick={onIniciarAjusteVertices}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 font-bold text-amber-950 hover:bg-amber-100"
            >
              <IconEditar size={14} />
              <span>Ajustar Vértices no Mapa</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSalvarVertices}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 font-bold text-white hover:bg-emerald-900"
              >
                <IconSalvarLocal size={14} />
                <span>Salvar Vértices</span>
              </button>
              <button
                type="button"
                onClick={onCancelarAjusteVertices}
                className="rounded-xl border border-slate-300 px-3 py-2 font-bold text-slate-700"
              >
                Cancelar
              </button>
            </div>
          )}

          {isAdmin && !camadaAtiva.validadaParaPublicacao && camadaAtiva.poligonalTombamento && (
            <button
              type="button"
              onClick={onValidarCamadaAdmin}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 font-bold text-white hover:bg-emerald-900"
            >
              <IconEscudoOuvidoria size={14} />
              <span>Validar Camada para Portal Público</span>
            </button>
          )}

          {camadaAtiva.poligonalTombamento && (
            <button
              type="button"
              onClick={onRemoverPoligonal}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 font-bold text-red-800 hover:bg-red-100"
            >
              <IconLixeira size={14} />
              <span>Remover Poligonal</span>
            </button>
          )}
        </div>
      )}

      {isConsultor && camadaAtiva && (
        <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-white p-4 text-xs shadow-sm">
          <h3 className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-slate-900">
            <IconAdminVistorias size={16} className="text-emerald-800" />
            <span>GPS de Vistoria em Campo</span>
          </h3>
          <div>
            <FieldLabel
              label="Código da Vistoria"
              optional
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            />
            <input
              type="text"
              value={codigoVistoriaGps}
              onChange={(e) => onChangeCodigoVistoriaGps(e.target.value)}
              placeholder="VIST-CAMPO-2026 (padrão se vazio)"
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <FieldLabel
              label="Referência da Foto"
              optional
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            />
            <input
              type="text"
              value={descricaoFotoGps}
              onChange={(e) => onChangeDescricaoFotoGps(e.target.value)}
              placeholder="Descrição da evidência no local"
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <button
            type="button"
            disabled={capturandoGps}
            onClick={onCapturarGps}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
          >
            <IconPinMapa size={14} />
            <span>{capturandoGps ? 'Capturando GPS...' : 'Registrar Coordenada da Foto'}</span>
          </button>
        </div>
      )}
    </aside>
  );
}

