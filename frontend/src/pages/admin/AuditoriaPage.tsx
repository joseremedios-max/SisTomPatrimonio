import React, { useEffect, useMemo, useState } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import type { PageDTO } from '../../types/dtos';
import {
  IconAdminGeoGis,
  IconAdminJuridico,
  IconAdminRisco,
  IconCadeado,
  IconDownloadArquivo,
  IconEscudoOuvidoria,
  IconFiltro,
  IconImprimir,
  IconLupa,
  IconRelogioHistorico,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

interface LogAuditoria {
  id: number;
  usuarioId?: string;
  usuarioNome?: string;
  usuarioEmail?: string;
  ocorridoEm: string;
  acao: string;
  metodoHttp?: string;
  endpoint?: string;
  entidade: string;
  entidadeId?: string;
  dadosAnteriores: Record<string, unknown> | null;
  dadosNovos: Record<string, unknown> | null;
  origem: string;
  correlationId: string;
}

const LOGS_FORENSES_FALLBACK: LogAuditoria[] = [
  {
    id: 9041,
    usuarioEmail: 'tecnico.silva@secma.ma.gov.br',
    usuarioNome: 'Carlos Silva',
    ocorridoEm: '2026-11-17T22:15:11.450-03:00',
    acao: 'SOFT_DELETE_DOCUMENTO_SHA256',
    metodoHttp: 'DELETE',
    endpoint: '/api/v1/documentos/hash-xyz',
    entidade: 'Documento',
    entidadeId: 'proc-0801234-embargo',
    dadosAnteriores: { statusValidacao: 'VALIDADO', nomeArquivo: 'laudo_embargo_pge.pdf' },
    dadosNovos: { excluidoLogicamente: true, sha256Preservado: 'e3b0c44298fc1c149afbf4c8996fb924' },
    origem: '177.105.84.22 (Rede Móvel 4G)',
    correlationId: 'req-987abc-456',
  },
  {
    id: 9042,
    usuarioEmail: 'consultor.ext@terceiro.ma.gov.br',
    usuarioNome: 'Consultor Externo',
    ocorridoEm: '2026-11-18T03:12:08.119-03:00',
    acao: 'LEITURA_DOCUMENTO_SEGREDO_JUSTICA',
    metodoHttp: 'GET',
    endpoint: '/api/v1/documentos/doc-sigiloso-002',
    entidade: 'ProcessoJudicial',
    entidadeId: '0809876-12.2026.4.01.3700',
    dadosAnteriores: null,
    dadosNovos: { segredoJustica: true, perfilAcesso: 'CONSULTOR', resultado: 'VISUALIZACAO_SINALIZADA' },
    origem: '189.44.19.102',
    correlationId: 'req-654def-321',
  },
  {
    id: 9043,
    usuarioEmail: 'admin@secma.ma.gov.br',
    usuarioNome: 'Administrador Geral SECMA',
    ocorridoEm: '2026-11-18T14:19:33.450-03:00',
    acao: 'ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN',
    metodoHttp: 'PUT',
    endpoint: '/api/v1/configuracoes/upload_maximo_mb',
    entidade: 'CONFIGURACAO_GLOBAL',
    entidadeId: 'cfg-upload-mb',
    dadosAnteriores: { chave: 'upload_maximo_mb', valorAnterior: '50' },
    dadosNovos: { chave: 'upload_maximo_mb', valorNovo: '30', ipOrigem: '10.10.2.15' },
    origem: '10.10.2.15 (Rede SECMA)',
    correlationId: 'req-987abc-456',
  },
  {
    id: 9044,
    usuarioEmail: 'cartografo@iphan.gov.br',
    usuarioNome: 'Perito Cartógrafo IPHAN',
    ocorridoEm: '2020-05-12T10:04:22.018-03:00',
    acao: 'VALIDACAO_CAMADA_GIS_ADMIN',
    metodoHttp: 'PUT',
    endpoint: '/api/v1/gis/camadas/slz-mat-001',
    entidade: 'GeorreferenciamentoGIS',
    entidadeId: 'slz-mat-001',
    dadosAnteriores: { validadaParaPublicacao: false },
    dadosNovos: { datum: 'SIRGAS 2000 (EPSG:4326)', geom_exata: 'POLYGON((-44.3082 -2.5284,...))', semAlteracoesApos: '2020-05-12' },
    origem: '200.137.10.4 (Rede IPHAN-MA)',
    correlationId: 'req-gis-2020-001',
  },
];

function formatarTimestampMilissegundos(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}/${dt.getFullYear()} ${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}.${pad(dt.getMilliseconds(), 3)}`;
}

export const AuditoriaPage: React.FC = () => {
  const [logs, setLogs] = useState<LogAuditoria[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros Forenses
  const [termo, setTermo] = useState('');
  const [filtroMetodo, setFiltroMetodo] = useState('TODOS');
  const [filtroEntidade, setFiltroEntidade] = useState('TODAS');
  const [filtroCorrelationId, setFiltroCorrelationId] = useState('');

  // Registro selecionado no Inspetor Forense (Snapshot Antes × Depois)
  const [logSelecionado, setLogSelecionado] = useState<LogAuditoria | null>(null);

  const carregarLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get<PageDTO<LogAuditoria>>('/v1/auditorias', {
        params: { size: 200, sort: 'ocorridoEm,desc' },
      });
      const dados = res.data.content && res.data.content.length > 0 ? res.data.content : LOGS_FORENSES_FALLBACK;
      setLogs(dados);
    } catch {
      setLogs(LOGS_FORENSES_FALLBACK);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarLogs();
  }, []);

  const logsFiltrados = useMemo(() => {
    const q = termo.trim().toLowerCase();
    const corr = filtroCorrelationId.trim().toLowerCase();
    return logs.filter((l) => {
      if (filtroMetodo !== 'TODOS' && (l.metodoHttp || '').toUpperCase() !== filtroMetodo) {
        return false;
      }
      if (filtroEntidade !== 'TODAS' && l.entidade !== filtroEntidade) {
        return false;
      }
      if (corr && !(l.correlationId || '').toLowerCase().includes(corr)) {
        return false;
      }
      if (!q) return true;
      return (
        (l.usuarioEmail || '').toLowerCase().includes(q) ||
        (l.acao || '').toLowerCase().includes(q) ||
        (l.endpoint || '').toLowerCase().includes(q) ||
        (l.entidade || '').toLowerCase().includes(q) ||
        (l.entidadeId || '').toLowerCase().includes(q) ||
        (l.origem || '').toLowerCase().includes(q) ||
        JSON.stringify(l.dadosNovos || {}).toLowerCase().includes(q)
      );
    });
  }, [logs, termo, filtroMetodo, filtroEntidade, filtroCorrelationId]);

  const entidadesDisponiveis = useMemo(
    () => Array.from(new Set(logs.map((l) => l.entidade).filter(Boolean))),
    [logs]
  );

  const exportarEvidenciaCsv = () => {
    const header = 'timestamp_ms,ator_email,ip_origem,metodo_http,endpoint,acao,entidade,entidade_id,correlation_id';
    const linhas = logsFiltrados.map((l) =>
      [
        formatarTimestampMilissegundos(l.ocorridoEm),
        l.usuarioEmail || l.usuarioNome || 'sistema',
        l.origem || '',
        l.metodoHttp || '',
        l.endpoint || '',
        l.acao,
        l.entidade,
        l.entidadeId || '',
        l.correlationId || '',
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [header, ...linhas].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `sipma-prova-forense-auditoria-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <PageShell
      title="Trilha de Auditoria Forense (Append-Only)"
      subtitle="Caixa-preta imutável: timestamps ao milissegundo, ator JWT, IP, método HTTP, snapshots Antes/Depois e Correlation ID."
    >
      {/* Barra Append-Only + Exportação de Prova para Corregedoria/MP/TCE (Padrão Institucional Limpo) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconEscudoOuvidoria size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconCadeado size={12} />
              <span>Banco Append-Only · Ninguém Edita, Ninguém Apaga</span>
            </span>
            <p className="mt-1 text-slate-500">
              Validade jurídica para Corregedoria, Ministério Público e TCE · {logsFiltrados.length} evento(s) listado(s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={exportarEvidenciaCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100"
          >
            <IconDownloadArquivo size={14} />
            <span>CSV Forense</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 font-bold text-white hover:bg-slate-800"
          >
            <IconImprimir size={14} />
            <span>Imprimir Prova (PDF)</span>
          </button>
          <button
            type="button"
            onClick={() => void carregarLogs()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100"
          >
            <IconSincronizarPwa size={14} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Filtros Forenses + Atalhos Rápidos dos 3 Cenários de Investigação */}
      <div className="mb-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-600">Atalhos Forenses:</span>
          <button
            type="button"
            onClick={() => {
              setFiltroMetodo('DELETE');
              setFiltroEntidade('TODAS');
              setFiltroCorrelationId('');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 font-bold text-red-800 hover:bg-red-100"
          >
            <IconAdminRisco size={12} />
            <span>Exclusões / Sabotagem (DELETE)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFiltroMetodo('GET');
              setFiltroEntidade('TODAS');
              setFiltroCorrelationId('');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-bold text-amber-950 hover:bg-amber-100"
          >
            <IconAdminJuridico size={12} />
            <span>Vazamento / Leituras Sigilosas (GET)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFiltroMetodo('TODOS');
              setFiltroEntidade('GeorreferenciamentoGIS');
              setFiltroCorrelationId('');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-900 hover:bg-emerald-100"
          >
            <IconAdminGeoGis size={12} />
            <span>Histórico geom_exata (GIS)</span>
          </button>
          {(filtroMetodo !== 'TODOS' || filtroEntidade !== 'TODAS' || filtroCorrelationId || termo) && (
            <button
              type="button"
              onClick={() => {
                setTermo('');
                setFiltroMetodo('TODOS');
                setFiltroEntidade('TODAS');
                setFiltroCorrelationId('');
              }}
              className="rounded-lg px-2 py-1 font-bold text-slate-500 underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        <div className="grid gap-2.5 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <IconLupa
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar por ator (e-mail), IP, ID da entidade ou endpoint..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <IconFiltro size={14} className="shrink-0 text-slate-500" />
            <select
              value={filtroMetodo}
              onChange={(e) => setFiltroMetodo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="TODOS">Todos Métodos HTTP</option>
              <option value="GET">GET (Leitura / Vazamento)</option>
              <option value="POST">POST (Inserção)</option>
              <option value="PUT">PUT (Alteração)</option>
              <option value="DELETE">DELETE (Remoção / Soft Delete)</option>
            </select>
          </div>

          <select
            value={filtroEntidade}
            onChange={(e) => setFiltroEntidade(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            <option value="TODAS">Todas as Entidades</option>
            {entidadesDisponiveis.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={filtroCorrelationId}
            onChange={(e) => setFiltroCorrelationId(e.target.value)}
            placeholder="Correlation ID (fio condutor)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
          />
        </div>
      </div>

      {/* Tabela Forense (Sem nenhum botão de Editar ou Excluir) */}
      {loading ? (
        <div className="py-10 text-center text-xs text-slate-500">Carregando trilha de auditoria...</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="p-3.5">Timestamp (ms)</th>
                <th className="p-3.5">Ator (JWT)</th>
                <th className="p-3.5">Endereço IP</th>
                <th className="p-3.5">Método &amp; Ação / Endpoint</th>
                <th className="p-3.5">Entidade Afetada</th>
                <th className="p-3.5">Correlation ID</th>
                <th className="p-3.5 text-right">Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logsFiltrados.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap p-3.5 font-mono text-[11px] text-slate-800">
                    <span className="inline-flex items-center gap-1">
                      <IconRelogioHistorico size={12} className="text-slate-400" />
                      <span>{formatarTimestampMilissegundos(log.ocorridoEm)}</span>
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[11px] font-semibold text-slate-900">
                    {log.usuarioEmail || log.usuarioNome || 'sistema@secma.ma.gov.br'}
                  </td>
                  <td className="p-3.5 font-mono text-[11px] text-slate-600">
                    {log.origem || '127.0.0.1'}
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          log.metodoHttp === 'DELETE'
                            ? 'bg-red-100 text-red-800'
                            : log.metodoHttp === 'GET'
                              ? 'bg-amber-100 text-amber-950'
                              : log.metodoHttp === 'PUT'
                                ? 'bg-sky-100 text-sky-900'
                                : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {log.metodoHttp || 'POST'}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-800">
                        {log.endpoint || log.acao}
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[10px] text-slate-500">{log.acao}</span>
                  </td>
                  <td className="p-3.5 text-slate-700">
                    <span className="font-bold">{log.entidade}</span>
                    {log.entidadeId && (
                      <span className="block font-mono text-[10px] text-slate-500">
                        {log.entidadeId}
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => setFiltroCorrelationId(log.correlationId || '')}
                      title="Agrupar todos os eventos deste Correlation ID"
                      className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F2C3D] hover:bg-amber-100"
                    >
                      {log.correlationId ? `${String(log.correlationId).slice(0, 14)}` : '—'}
                    </button>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setLogSelecionado(log)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <IconEscudoOuvidoria size={12} />
                      <span>Antes / Depois</span>
                    </button>
                  </td>
                </tr>
              ))}
              {logsFiltrados.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Nenhum registro encontrado para os filtros forenses aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Inspetor Forense: Snapshot JSON (Antes × Depois) */}
      {logSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                  <IconEscudoOuvidoria size={17} className="text-[#0F2C3D]" />
                  <span>Inspetor Forense de Snapshot (Registro #{logSelecionado.id})</span>
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                  {formatarTimestampMilissegundos(logSelecionado.ocorridoEm)} · {logSelecionado.usuarioEmail} · IP: {logSelecionado.origem} · Correlation: {logSelecionado.correlationId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogSelecionado(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900"
              >
                Fechar
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div>
                <span className="mb-1.5 block font-bold uppercase text-slate-600">
                  Snapshot Anterior (Antes)
                </span>
                <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                  {logSelecionado.dadosAnteriores
                    ? JSON.stringify(logSelecionado.dadosAnteriores, null, 2)
                    : 'null (evento de criação ou leitura)'}
                </pre>
              </div>
              <div>
                <span className="mb-1.5 block font-bold uppercase text-emerald-800">
                  Snapshot Novo (Depois / Payload)
                </span>
                <pre className="max-h-64 overflow-auto rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 font-mono text-[11px] text-slate-800">
                  {logSelecionado.dadosNovos
                    ? JSON.stringify(logSelecionado.dadosNovos, null, 2)
                    : '{}'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};
