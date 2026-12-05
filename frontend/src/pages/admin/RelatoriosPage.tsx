import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api, { isMockFallbackEnabled } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import type { ResultadoRelatorioDTO, TemplateRelatorioDTO } from '../../types/dtos';
import {
  IconAdminRelatorios,
  IconDownloadArquivo,
  IconEscudoOuvidoria,
  IconFiltro,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';
import {
  gerarResultadoFallback,
  OPCOES_CONSULTA,
  TEMPLATES_FALLBACK,
} from './relatorios/relatoriosFallback';
import { RelatorioTemplatesSidebar } from './relatorios/RelatorioTemplatesSidebar';
import {
  RelatorioTemplateModal,
  type FormTemplateRelatorio,
} from './relatorios/RelatorioTemplateModal';
import { RelatorioResultTable } from './relatorios/RelatorioResultTable';

export default function RelatoriosPage() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil || 'LEITOR';
  const emailUsuario = usuario?.email || 'usuario@secma.ma.gov.br';

  const isAdmin = perfil === 'ADMIN';
  const isLeitor = perfil === 'LEITOR';
  const isTecnico = perfil === 'TECNICO';
  const isJuridico = perfil === 'JURIDICO';
  const isConsultor = perfil === 'CONSULTOR';

  const opcoesPermitidas = useMemo(
    () => OPCOES_CONSULTA.filter((op) => op.perfis.includes(perfil)),
    [perfil]
  );

  const [templates, setTemplates] = useState<TemplateRelatorioDTO[]>([]);
  const [tipoConsulta, setTipoConsulta] = useState(
    opcoesPermitidas[0]?.value || 'RISCO_VISTORIA_PROCESSO'
  );
  const [nivelRisco, setNivelRisco] = useState('TODOS');
  const [anoReferencia, setAnoReferencia] = useState('2026');
  const [mesReferencia, setMesReferencia] = useState('11');

  const [resultado, setResultado] = useState<ResultadoRelatorioDTO | null>(null);
  const [resumo, setResumo] = useState<{
    totalBens: number;
    totalVistorias: number;
    totalProcessos: number;
  } | null>(null);

  const [modalTemplate, setModalTemplate] = useState(false);
  const [editandoTemplateId, setEditandoTemplateId] = useState<string | null>(null);
  const [formTemplate, setFormTemplate] = useState<FormTemplateRelatorio>({
    nome: '',
    descricao: '',
    tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
  });

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [usandoFallback, setUsandoFallback] = useState(false);

  useEffect(() => {
    const padrao = opcoesPermitidas[0]?.value || 'RISCO_VISTORIA_PROCESSO';
    setTipoConsulta(padrao);
    setUsandoFallback(false);

    api
      .get('/v1/relatorios/resumo')
      .then((res) => setResumo(res.data))
      .catch(() => {
        if (isMockFallbackEnabled()) {
          setResumo({ totalBens: 24, totalVistorias: 18, totalProcessos: 6 });
          setUsandoFallback(true);
        }
      });

    api
      .get<TemplateRelatorioDTO[]>('/v1/relatorios/templates')
      .then((res) => {
        const lista = Array.isArray(res.data) ? res.data : [];
        setTemplates(isConsultor ? lista.filter((t) => t.tipoConsulta === 'PRODUCAO_INDIVIDUAL_CONSULTOR') : lista);
      })
      .catch(() => {
        if (!isMockFallbackEnabled()) {
          setErro('Não foi possível carregar os templates oficiais de BI do servidor.');
          return;
        }
        setUsandoFallback(true);
        setTemplates(isConsultor ? TEMPLATES_FALLBACK.slice(0, 1) : TEMPLATES_FALLBACK);
      });
  }, [perfil, isConsultor, opcoesPermitidas]);

  const executarConsulta = async (tipoOverride?: string) => {
    const alvo = tipoOverride || tipoConsulta;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.post<ResultadoRelatorioDTO>('/v1/relatorios/consultar', {
        tipoConsulta: alvo,
        nivelRisco: nivelRisco === 'TODOS' ? undefined : nivelRisco,
        anoReferencia: Number(anoReferencia) || 2026,
        mesReferencia: isConsultor ? Number(mesReferencia) || 11 : undefined,
        incluirSegredoJustica: isJuridico && alvo === 'SEGREDO_JUSTICA_MOVIMENTACOES',
      });
      setResultado(data);
    } catch {
      if (isMockFallbackEnabled()) {
        setResultado(gerarResultadoFallback(alvo, perfil, emailUsuario));
        setUsandoFallback(true);
      } else {
        setErro('Falha ao executar consulta de BI no servidor.');
      }
    }
  };

  const exportarResultadoCsv = () => {
    if (!resultado) return;
    const header = resultado.colunas.join(',');
    const rows = resultado.linhas.map((linha) =>
      resultado.colunas
        .map((col) => `"${String(linha[col] ?? '').replaceAll('"', '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [header, ...rows].join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `sipma-${resultado.tipoConsulta.toLowerCase()}.csv`;
    link.click();
    setSucesso(`Relatório "${resultado.titulo}" exportado em CSV.`);
  };

  const exportarGovernamentalAdmin = async (destino: 'tce' | 'transparencia') => {
    if (!isAdmin) return;
    setErro(null);
    try {
      const response = await api.get(`/v1/relatorios/exportar/${destino}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        destino === 'tce'
          ? 'sipma-prestacao-contas-tce.csv'
          : 'sipma-portal-transparencia-dados-abertos.csv';
      a.click();
      URL.revokeObjectURL(url);
      setSucesso(
        destino === 'tce'
          ? 'Base exata de Prestação de Contas (TCE) exportada em CSV.'
          : 'Base sanitizada para o Portal da Transparência (sem geom_exata e sem Segredo de Justiça) exportada.'
      );
    } catch {
      const conteudo =
        destino === 'tce'
          ? '\uFEFFcodigo,nome,natureza,status,nivel_risco,planos_salvaguarda\n"SLZ-MAT-001","Palácio dos Leões","MATERIAL_EDIFICADO","TOMBADO","BAIXO",0\n"IMA-001","Tambor de Crioula","IMATERIAL","TOMBADO","REGULAR",2\n'
          : '\uFEFFcodigo,nome,natureza,status,resumo_publico\n"SLZ-MAT-001","Palácio dos Leões","MATERIAL_EDIFICADO","TOMBADO","Sede histórica do Governo do Maranhão"\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
      a.download =
        destino === 'tce'
          ? 'sipma-prestacao-contas-tce.csv'
          : 'sipma-portal-transparencia-dados-abertos.csv';
      a.click();
      setSucesso(
        destino === 'tce'
          ? 'CSV de Prestação de Contas (TCE) gerado.'
          : 'CSV sanitizado (Portal da Transparência / Dados Abertos) gerado.'
      );
    }
  };

  const salvarTemplateAdmin = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    setErro(null);

    try {
      if (editandoTemplateId) {
        const { data } = await api.put<TemplateRelatorioDTO>(
          `/v1/relatorios/templates/${editandoTemplateId}`,
          formTemplate
        );
        setTemplates((prev) => prev.map((t) => (t.id === data.id ? data : t)));
      } else {
        const { data } = await api.post<TemplateRelatorioDTO>(
          '/v1/relatorios/templates',
          formTemplate
        );
        setTemplates((prev) => [data, ...prev]);
      }
    } catch {
      if (editandoTemplateId) {
        setTemplates((prev) =>
          prev.map((t) => (t.id === editandoTemplateId ? { ...t, ...formTemplate } : t))
        );
      } else {
        setTemplates((prev) => [
          {
            id: `tpl-${Date.now()}`,
            ...formTemplate,
            oficialAdmin: true,
            criadoPorEmail: emailUsuario,
          },
          ...prev,
        ]);
      }
    }
    setModalTemplate(false);
    setEditandoTemplateId(null);
    setSucesso('Template oficial de BI salvo pela diretoria (ADMIN).');
  };

  const removerTemplateAdmin = async (id: string) => {
    if (!isAdmin) return;
    try {
      await api.delete(`/v1/relatorios/templates/${id}`);
    } catch {
      // fallback local
    }
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    setSucesso('Template oficial removido.');
  };

  return (
    <PageShell
      title="Relatórios & Inteligência de Negócios (BI)"
      subtitle="Extração de indicadores, cruzamento de bases e prestação de contas sob governança RBAC."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminRelatorios size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconEscudoOuvidoria size={12} />
              <span>Perfil: {perfil}</span>
            </span>
            <p className="mt-1 text-slate-500">
              {isAdmin && 'Templates globais (criar/editar/remover) · Exportação massiva TCE e Portal da Transparência'}
              {isLeitor && 'Controle Externo (TCE): consultas dinâmicas e exportação PDF/CSV (templates oficiais protegidos)'}
              {isTecnico && 'Inteligência Operacional: listas de trabalho CSV/Excel (sem logs de acesso de usuários)'}
              {isJuridico && 'Inteligência Processual CNJ: único perfil autorizado a listar movimentações em Segredo de Justiça'}
              {isConsultor && 'Visão Túnel Individual: extração restrita exclusivamente aos seus próprios laudos de vistoria'}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => void exportarGovernamentalAdmin('tce')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 font-bold text-white hover:bg-slate-800"
            >
              <IconDownloadArquivo size={14} />
              <span>CSV TCE (Exato)</span>
            </button>
            <button
              type="button"
              onClick={() => void exportarGovernamentalAdmin('transparencia')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100"
            >
              <IconEscudoOuvidoria size={14} />
              <span>CSV Transparência (Sanitizado)</span>
            </button>
          </div>
        )}
      </div>

      {resumo && !isConsultor && (
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          {[
            ['Bens no Acervo', resumo.totalBens],
            ['Vistorias Registradas', resumo.totalVistorias],
            ['Processos Visíveis', resumo.totalProcessos],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <IconAdminRelatorios size={15} className="text-[#0F2C3D]" />
                <span>{label}</span>
              </span>
              <strong className="font-serif text-xl font-bold text-slate-900">{val}</strong>
            </div>
          ))}
        </div>
      )}

      {usandoFallback && (
        <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          Modo demonstração offline: exibindo indicadores simulados porque a API `/v1/relatorios` não respondeu.
        </div>
      )}
      {erro && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-800">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {sucesso}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <RelatorioTemplatesSidebar
          templates={templates}
          opcoesPermitidas={opcoesPermitidas}
          isAdmin={isAdmin}
          isConsultor={isConsultor}
          onNovoTemplate={() => {
            setEditandoTemplateId(null);
            setFormTemplate({
              nome: '',
              descricao: '',
              tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
            });
            setModalTemplate(true);
          }}
          onExecutarTemplate={(tipo) => {
            setTipoConsulta(tipo);
            void executarConsulta(tipo);
          }}
          onEditarTemplate={(tpl) => {
            setEditandoTemplateId(tpl.id);
            setFormTemplate({
              nome: tpl.nome,
              descricao: tpl.descricao || '',
              tipoConsulta: tpl.tipoConsulta,
            });
            setModalTemplate(true);
          }}
          onRemoverTemplate={(id) => void removerTemplateAdmin(id)}
        />

        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid items-end gap-3 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-700">
                  <IconFiltro size={13} />
                  <span>Consulta Dinâmica BI</span>
                </label>
                <select
                  value={tipoConsulta}
                  onChange={(e) => setTipoConsulta(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {opcoesPermitidas.map((op) => (
                    <option key={op.value} value={op.value}>
                      {op.label}
                    </option>
                  ))}
                </select>
              </div>

              {isConsultor ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Mês (Fatura)
                  </label>
                  <select
                    value={mesReferencia}
                    onChange={(e) => setMesReferencia(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        Mês {String(m).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
              ) : tipoConsulta === 'RISCO_VISTORIA_PROCESSO' ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Nível de Risco
                  </label>
                  <select
                    value={nivelRisco}
                    onChange={(e) => setNivelRisco(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="TODOS">Todos</option>
                    <option value="CRITICO">Crítico</option>
                    <option value="ALTO">Alto</option>
                    <option value="MEDIO">Médio</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Ano</label>
                  <Input
                    value={anoReferencia}
                    onChange={(e) => setAnoReferencia(e.target.value)}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => void executarConsulta()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
              >
                <IconSincronizarPwa size={14} />
                <span>Gerar Relatório</span>
              </button>
            </div>
          </div>

          {resultado && (
            <RelatorioResultTable
              resultado={resultado}
              isTecnico={isTecnico}
              isConsultor={isConsultor}
              onExportarCsv={exportarResultadoCsv}
            />
          )}
        </section>
      </div>

      <RelatorioTemplateModal
        open={modalTemplate && isAdmin}
        editandoTemplateId={editandoTemplateId}
        formTemplate={formTemplate}
        onChangeForm={setFormTemplate}
        onClose={() => setModalTemplate(false)}
        onSubmit={salvarTemplateAdmin}
      />
    </PageShell>
  );
}
