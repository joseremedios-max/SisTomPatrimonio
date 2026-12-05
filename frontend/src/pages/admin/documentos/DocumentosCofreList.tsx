import {
  IconAdminDocumentos,
  IconAdminRisco,
  IconCadeado,
  IconDownloadArquivo,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconLupa,
  IconRelogioHistorico,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';
import type { DocumentoDTO } from '../../../types/dtos';
import type { AbaCofre, TipoAcaoModal } from './documentosConstants';

interface DocumentosCofreListProps {
  abaAtiva: AbaCofre;
  docsCofreFiltrados: DocumentoDTO[];
  podeFazerUpload: boolean;
  podeVerSigilo: boolean;
  podeEditarMetadados: boolean;
  isAdmin: boolean;
  isJuridico: boolean;
  isTecnico: boolean;
  busca: string;
  setBusca: (value: string) => void;
  filtroClassificacao: string;
  setFiltroClassificacao: (value: string) => void;
  onRecarregar: () => void;
  onBaixar: (doc: DocumentoDTO) => void;
  onAbrirEdicao: (doc: DocumentoDTO) => void;
  onAbrirModalAcao: (doc: DocumentoDTO, tipo: TipoAcaoModal) => void;
}

export function DocumentosCofreList({
  abaAtiva,
  docsCofreFiltrados,
  podeFazerUpload,
  podeVerSigilo,
  podeEditarMetadados,
  isAdmin,
  isJuridico,
  isTecnico,
  busca,
  setBusca,
  filtroClassificacao,
  setFiltroClassificacao,
  onRecarregar,
  onBaixar,
  onAbrirEdicao,
  onAbrirModalAcao,
}: DocumentosCofreListProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${
        podeFazerUpload ? 'lg:col-span-8' : 'lg:col-span-12'
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
          {abaAtiva === 'QUARENTENA' ? (
            <IconAdminRisco size={18} className="text-red-700" />
          ) : (
            <IconAdminDocumentos size={18} className="text-[#0F2C3D]" />
          )}
          <span>
            {abaAtiva === 'QUARENTENA'
              ? 'Logs de Quarentena Antivírus ClamAV (ADMIN)'
              : `Acervo do Cofre (${docsCofreFiltrados.length})`}
          </span>
        </h2>

        <button
          type="button"
          onClick={onRecarregar}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <IconSincronizarPwa size={13} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Pesquisa e Filtro */}
      <div className="mb-4 grid gap-2.5 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <IconLupa
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por título, arquivo, autoria ou hash SHA-256..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <IconFiltro size={15} className="shrink-0 text-slate-500" />
          <select
            value={filtroClassificacao}
            onChange={(e) => setFiltroClassificacao(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            <option value="TODAS">Todas as Classificações</option>
            <option value="PUBLICA">Pública</option>
            <option value="INTERNA">Interna</option>
            {podeVerSigilo && <option value="RESTRITA">Acesso Restrito</option>}
            {podeVerSigilo && <option value="SIGILOSA">Segredo de Justiça</option>}
          </select>
        </div>
      </div>

      <ul className="space-y-3">
        {docsCofreFiltrados.map((doc) => {
          const emQuarentena =
            Boolean(doc.emQuarentenaClamAv) || doc.statusValidacao === 'REJEITADO';
          const ehSigiloso =
            Boolean(doc.segredoJustica) ||
            doc.classificacao === 'SIGILOSA' ||
            doc.classificacao === 'RESTRITA';

          // Regras de remoção por perfil
          const tecnicoPodeRemover = isTecnico && !doc.bemHomologado && !ehSigiloso;
          const tecnicoDeveSolicitar = isTecnico && Boolean(doc.bemHomologado);
          const juridicoPodeRemover =
            isJuridico && Boolean(doc.rascunhoPeticao) && !doc.vinculadoProcessoEmAndamento;

          return (
            <li
              key={doc.id}
              className={`rounded-xl border p-4 transition ${
                emQuarentena
                  ? 'border-red-300 bg-red-50/60'
                  : ehSigiloso
                    ? 'border-amber-300 bg-amber-50/40'
                    : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-bold text-slate-900">
                      {doc.titulo}
                    </strong>
                    {ehSigiloso && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                        <IconCadeado size={10} />
                        <span>
                          {doc.classificacao === 'SIGILOSA'
                            ? 'Segredo de Justiça'
                            : 'Acesso Restrito'}
                        </span>
                      </span>
                    )}
                    {emQuarentena ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        <IconAdminRisco size={10} />
                        <span>Quarentena ClamAV</span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        {doc.statusValidacao}
                      </span>
                    )}
                    {doc.bemHomologado && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        Bem Homologado
                      </span>
                    )}
                    {doc.solicitacaoRemocaoAdmin && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                        Remoção solicitada ao ADMIN
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600">
                    {doc.nomeArquivo}
                    {doc.bemNome ? ` · ${doc.bemNome}` : ''}
                    {doc.autoriaExterna ? ` · Autoria: ${doc.autoriaExterna}` : ''}
                  </p>

                  {doc.descricao && (
                    <p className="text-xs text-slate-700">{doc.descricao}</p>
                  )}

                  {doc.sha256 && (
                    <p className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                      <IconEscudoOuvidoria size={11} className="text-emerald-700" />
                      <span>SHA-256: {doc.sha256.slice(0, 32)}...</span>
                    </p>
                  )}

                  {emQuarentena && Boolean(doc.metadados?.antivirusAssinatura) && (
                    <p className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-red-100 px-2.5 py-1 font-mono text-[11px] font-bold text-red-900">
                      <IconRelogioHistorico size={12} />
                      <span>
                        Assinatura ClamAV: {String(doc.metadados?.antivirusAssinatura)}
                      </span>
                    </p>
                  )}
                </div>

                {/* Ações estritamente filtradas por RBAC */}
                <div className="flex flex-wrap items-center gap-2">
                  {!emQuarentena && doc.id && (
                    <button
                      type="button"
                      onClick={() => onBaixar(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-900"
                    >
                      <IconDownloadArquivo size={13} />
                      <span>Baixar</span>
                    </button>
                  )}

                  {isAdmin && emQuarentena && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalAcao(doc, 'CLAMAV_ADMIN')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      <IconEscudoOuvidoria size={13} />
                      <span>Sobrepor ClamAV (Falso-Positivo)</span>
                    </button>
                  )}

                  {podeEditarMetadados && !emQuarentena && (
                    <button
                      type="button"
                      onClick={() => onAbrirEdicao(doc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <IconEditar size={13} />
                      <span>{isJuridico ? 'Metadados / Sigilo' : 'Editar'}</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalAcao(doc, 'SOFT_DELETE_ADMIN')}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                    >
                      <IconLixeira size={13} />
                      <span>Soft Delete</span>
                    </button>
                  )}

                  {tecnicoPodeRemover && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalAcao(doc, 'REMOVER_CONDICIONAL')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      <IconLixeira size={13} />
                      <span>Remover</span>
                    </button>
                  )}

                  {tecnicoDeveSolicitar && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalAcao(doc, 'SOLICITAR_ADMIN')}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                    >
                      <IconEscudoOuvidoria size={13} />
                      <span>Solicitar Remoção</span>
                    </button>
                  )}

                  {juridicoPodeRemover && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalAcao(doc, 'REMOVER_CONDICIONAL')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      <IconLixeira size={13} />
                      <span>Descartar Rascunho</span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}

        {docsCofreFiltrados.length === 0 && (
          <li className="py-8 text-center text-xs text-slate-500">
            Nenhum documento disponível para os filtros selecionados.
          </li>
        )}
      </ul>
    </div>
  );
}
