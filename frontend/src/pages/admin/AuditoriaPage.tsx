import React, { useEffect, useMemo, useState } from 'react';
import PageShell from '../PageShell';
import api, { isMockFallbackEnabled } from '../../services/api';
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
import { AuditoriaSnapshotModal } from './auditoria/AuditoriaSnapshotModal';
import {
  formatarTimestampMilissegundos,
  LOGS_FORENSES_FALLBACK,
  type LogAuditoria,
} from './auditoria/auditoriaTypes';

export const AuditoriaPage: React.FC = () => {
  const [logs, setLogs] = useState<LogAuditoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [termo, setTermo] = useState('');
  const [filtroMetodo, setFiltroMetodo] = useState('TODOS');
  const [filtroEntidade, setFiltroEntidade] = useState('TODAS');
  const [filtroCorrelationId, setFiltroCorrelationId] = useState('');
  const [logSelecionado, setLogSelecionado] = useState<LogAuditoria | null>(null);
  const [usandoFallback, setUsandoFallback] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  const carregarLogs = async () => {
    try {
      setLoading(true);
      setUsandoFallback(false);
      setErroCarregamento(null);
      const res = await api.get<PageDTO<LogAuditoria>>('/v1/auditorias', {
        params: { size: 200, sort: 'ocorridoEm,desc' },
      });
      setLogs(res.data.content ?? []);
    } catch {
      if (isMockFallbackEnabled()) {
        setLogs(LOGS_FORENSES_FALLBACK);
        setUsandoFallback(true);
      } else {
        setLogs([]);
        setErroCarregamento('Falha ao consultar a trilha oficial de auditoria no servidor.');
      }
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

      {usandoFallback && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900"
        >
          Modo demonstração offline: exibindo registros simulados porque o endpoint `/v1/auditorias` não respondeu.
        </div>
      )}
      {erroCarregamento && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-800"
        >
          {erroCarregamento}
        </div>
      )}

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

      <AuditoriaSnapshotModal
        logSelecionado={logSelecionado}
        onClose={() => setLogSelecionado(null)}
      />
    </PageShell>
  );
};
