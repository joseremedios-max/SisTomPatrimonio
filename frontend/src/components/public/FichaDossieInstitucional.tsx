import type { DossiePublicoDTO } from '../../types/publicDossier';
import api from '../../services/api';
import {
  IconAdminDocumentos,
  IconAdminTombamento,
  IconDownloadArquivo,
  IconRelogioHistorico,
  IconTamborCrioula,
} from '../icons/SipmaIcons';

function formatarTamanho(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Tamanho não informado';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FichaDossieInstitucional({ dossie }: { dossie: DossiePublicoDTO }) {
  const { protecoes, eventos, documentos, salvaguardas } = dossie;
  const temAlgumDado =
    protecoes.length > 0 ||
    eventos.length > 0 ||
    documentos.length > 0 ||
    salvaguardas.length > 0;

  if (!temAlgumDado) {
    return null;
  }

  const baseApi = (api.defaults.baseURL || '/api').replace(/\/$/, '');

  return (
    <section
      id="dossie-oficial"
      aria-label="Atos de proteção, linha do tempo e acervo documental oficial"
      className="space-y-8"
    >
      {protecoes.length > 0 && (
        <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
            <IconAdminTombamento size={15} />
            <span>Processos e Livros do Tombo / Registro Oficiais</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
            Atos de Acautelamento Registrados no Sistema
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {protecoes.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#0F2C3D]">
                    {p.numeroProcesso}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold uppercase text-emerald-900">
                    {p.fase} · {p.esfera || 'OFICIAL'}
                  </span>
                </div>
                <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-500">Livro</dt>
                    <dd className="font-medium text-slate-900">{p.livroTombo || 'Em registro'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Inscrição / Folha</dt>
                    <dd className="font-medium text-slate-900">
                      {[p.numeroInscricao, p.folha].filter(Boolean).join(' · ') || 'Pendente'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-semibold text-slate-500">Ato Normativo</dt>
                    <dd className="text-slate-800">{p.atoNormativo || 'Em instrução normativa'}</dd>
                  </div>
                </dl>
                {p.observacao && <p className="mt-2.5 text-slate-600">{p.observacao}</p>}
              </div>
            ))}
          </div>
        </article>
      )}

      {salvaguardas.length > 0 && (
        <article className="rounded-2xl border border-amber-200 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-900">
            <IconTamborCrioula size={15} />
            <span>Patrimônio Imaterial · Decreto nº 3.551/2000</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
            Planos de Salvaguarda Ativos
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {salvaguardas.map((s) => (
              <div key={s.id} className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-serif text-sm text-slate-900">{s.titulo}</strong>
                  <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 font-bold uppercase text-amber-950">
                    {s.status.replace('_', ' ')}
                  </span>
                </div>
                {s.objetivo && <p className="mt-2 leading-relaxed text-slate-700">{s.objetivo}</p>}
                {(s.vigenciaInicio || s.vigenciaFim) && (
                  <p className="mt-2 font-mono text-[11px] text-slate-600">
                    Vigência: {s.vigenciaInicio ?? '—'} até {s.vigenciaFim ?? '—'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </article>
      )}

      {eventos.length > 0 && (
        <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
            <IconRelogioHistorico size={15} />
            <span>Cronologia Histórica &amp; Intervenções</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
            Linha do Tempo do Bem Cultural
          </h2>

          <ol className="mt-5 space-y-4 border-l-2 border-[#0F2C3D]/25 pl-5">
            {eventos.map((ev) => (
              <li key={ev.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#0F2C3D]"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-[#0F2C3D] px-2 py-0.5 font-mono font-bold text-amber-300">
                    {ev.anoInicio ?? ev.dataInicio?.slice(0, 4) ?? 'Histórico'}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold uppercase text-slate-700">
                    {ev.tipo}
                  </span>
                  {ev.organizacaoNome && (
                    <span className="font-semibold text-emerald-800">{ev.organizacaoNome}</span>
                  )}
                </div>
                <h3 className="mt-1 font-serif text-base font-bold text-slate-900">{ev.titulo}</h3>
                {ev.descricao && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{ev.descricao}</p>
                )}
              </li>
            ))}
          </ol>
        </article>
      )}

      {documentos.length > 0 && (
        <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
            <IconAdminDocumentos size={15} />
            <span>Documentos &amp; Portarias Autorizados</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
            Acervo Documental Público
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {documentos.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{doc.titulo}</p>
                  <p className="truncate text-slate-600">
                    {doc.categoria || 'DOCUMENTO'} · {doc.nomeArquivo} ({formatarTamanho(doc.tamanhoBytes)})
                  </p>
                </div>
                <a
                  href={`${baseApi}/v1/documentos/publicos/${doc.id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0F2C3D] px-3 py-1.5 font-bold text-white hover:bg-emerald-900"
                >
                  <IconDownloadArquivo size={13} />
                  <span>Baixar</span>
                </a>
              </div>
            ))}
          </div>
        </article>
      )}
    </section>
  );
}

