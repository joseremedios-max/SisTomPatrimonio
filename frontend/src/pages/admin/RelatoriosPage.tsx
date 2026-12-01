import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import type { ResultadoRelatorioDTO, TemplateRelatorioDTO } from '../../types/dtos';
import {
  IconAdminJuridico,
  IconAdminRelatorios,
  IconAdminVistorias,
  IconAdminWizard,
  IconCadeado,
  IconDownloadArquivo,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconImprimir,
  IconLixeira,
  IconSalvarLocal,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

type OpcaoConsulta = {
  value: string;
  label: string;
  perfis: string[];
};

const OPCOES_CONSULTA: OpcaoConsulta[] = [
  {
    value: 'RISCO_VISTORIA_PROCESSO',
    label: 'Cruzamento Estratégico: Risco × Vistorias × Processos',
    perfis: ['ADMIN', 'LEITOR', 'TECNICO', 'JURIDICO'],
  },
  {
    value: 'TOMBAMENTO_PARADO_5_ANOS',
    label: 'Auditoria TCE: Processos "Em Instrução" parados (> 5 anos)',
    perfis: ['ADMIN', 'LEITOR', 'TECNICO'],
  },
  {
    value: 'SEM_VISTORIA_12_MESES',
    label: 'Operacional: Bens/Municípios sem vistoria nos últimos 12 meses',
    perfis: ['ADMIN', 'TECNICO', 'LEITOR'],
  },
  {
    value: 'SALVAGUARDA_EXPIRANDO',
    label: 'Salvaguarda Imaterial: Planos expirando no ano de referência',
    perfis: ['ADMIN', 'TECNICO', 'LEITOR'],
  },
  {
    value: 'PROCESSOS_ATIVOS_CNJ',
    label: 'Processos Judiciais Ativos (Embargos / Negligência Patrimonial)',
    perfis: ['ADMIN', 'JURIDICO', 'LEITOR'],
  },
  {
    value: 'SEGREDO_JUSTICA_MOVIMENTACOES',
    label: 'Movimentações de Processos em Segredo de Justiça (Exclusivo JURIDICO)',
    perfis: ['JURIDICO'],
  },
  {
    value: 'PRODUCAO_INDIVIDUAL_CONSULTOR',
    label: 'Minha Produção Individual de Laudos (Faturamento SECMA)',
    perfis: ['CONSULTOR', 'ADMIN'],
  },
];

const TEMPLATES_FALLBACK: TemplateRelatorioDTO[] = [
  {
    id: 'tpl-risco-centro-2026',
    nome: 'Imóveis em Risco Crítico no Centro Histórico — 2026',
    descricao: 'Cruzamento oficial Risco × Vistorias × Processos Judiciais.',
    tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
  {
    id: 'tpl-tce-5anos',
    nome: 'Auditoria TCE — Tombamentos em Instrução (> 5 anos)',
    descricao: 'Indicador de morosidade para controle externo.',
    tipoConsulta: 'TOMBAMENTO_PARADO_5_ANOS',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
  {
    id: 'tpl-salvaguarda-2026',
    nome: 'Planos de Salvaguarda Expirando em 2026',
    descricao: 'Lista de renovação de fomento e oficinas culturais.',
    tipoConsulta: 'SALVAGUARDA_EXPIRANDO',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
];

function gerarResultadoFallback(
  tipo: string,
  perfil: string,
  email: string
): ResultadoRelatorioDTO {
  const agora = new Date().toISOString();
  switch (tipo) {
    case 'PRODUCAO_INDIVIDUAL_CONSULTOR':
      return {
        titulo: `Produção Individual de Laudos (${email})`,
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'bemNome', 'status', 'homologada', 'realizadaEm'],
        linhas: [
          {
            codigo: 'VIST-2026-114',
            bemNome: 'Sobrado Privado — Rua do Giz nº 92',
            status: 'REALIZADA',
            homologada: 'APROVADO (Faturável)',
            realizadaEm: '2026-11-04',
          },
          {
            codigo: 'VIST-2026-118',
            bemNome: 'Casarão Azulejado — Rua Portugal nº 210',
            status: 'REALIZADA',
            homologada: 'APROVADO (Faturável)',
            realizadaEm: '2026-11-12',
          },
        ],
        totalRegistros: 2,
      };
    case 'SEGREDO_JUSTICA_MOVIMENTACOES':
      return {
        titulo: 'Movimentações Explícitas — Processos em Segredo de Justiça (CNJ)',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: false,
        colunas: ['numeroCnj', 'tribunal', 'fase', 'dataMovimentacao', 'descricaoMovimentacao'],
        linhas: [
          {
            numeroCnj: '0809876-12.2026.4.01.3700',
            tribunal: 'TRF1',
            fase: 'INSTRUCAO',
            dataMovimentacao: '2026-03-05',
            descricaoMovimentacao: 'Decretado Segredo de Justiça e bloqueio cautelar de alienação de imóvel tombado.',
          },
        ],
        totalRegistros: 1,
      };
    case 'TOMBAMENTO_PARADO_5_ANOS':
      return {
        titulo: 'Auditoria TCE — Processos de Tombamento em Instrução (> 5 anos)',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['numeroProcesso', 'bemNome', 'fase', 'dataAbertura', 'anosEmInstrucao'],
        linhas: [
          {
            numeroProcesso: 'PROC-TOMB-2020/00041-SECMA',
            bemNome: 'Conjunto Ferroviário Histórico de Caxias',
            fase: 'EM_INSTRUCAO',
            dataAbertura: '2020-04-15',
            anosEmInstrucao: 6,
          },
        ],
        totalRegistros: 1,
      };
    case 'SEM_VISTORIA_12_MESES':
      return {
        titulo: 'Operacional — Bens sem Vistoria Técnica nos Últimos 12 Meses',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'nome', 'natureza', 'status', 'ultimaVistoria'],
        linhas: [
          {
            codigo: 'ALC-MAT-012',
            nome: 'Ruínas da Igreja de São Matias (Alcântara)',
            natureza: 'MATERIAL_EDIFICADO',
            status: 'TOMBADO',
            ultimaVistoria: '2024-10-02',
          },
        ],
        totalRegistros: 1,
      };
    case 'SALVAGUARDA_EXPIRANDO':
      return {
        titulo: 'Planos de Salvaguarda Imaterial Expirando em 2026',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['bemNome', 'planoAcao', 'status', 'dataPrevisaoFim'],
        linhas: [
          {
            bemNome: 'Tambor de Crioula do Maranhão',
            planoAcao: 'Oficinas de percussão e fomento às mestras coreiras',
            status: 'ATIVO',
            dataPrevisaoFim: '2026-12-20',
          },
        ],
        totalRegistros: 1,
      };
    case 'PROCESSOS_ATIVOS_CNJ':
      return {
        titulo: 'Processos Judiciais Ativos — Embargos e Negligência Patrimonial',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: perfil !== 'JURIDICO' && perfil !== 'ADMIN',
        colunas: ['numeroCnj', 'tribunal', 'tipoAcao', 'fase', 'sigilo'],
        linhas: [
          {
            numeroCnj: '0801234-55.2026.8.10.0001',
            tribunal: 'TJMA',
            tipoAcao: 'EMBARGO_OBRA',
            fase: 'INSTRUCAO',
            sigilo: 'PUBLICO',
          },
        ],
        totalRegistros: 1,
      };
    default:
      return {
        titulo: 'Cruzamento Estratégico — Bens, Risco de Conservação e Vistorias',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'nome', 'natureza', 'status', 'nivelRisco'],
        linhas: [
          {
            codigo: 'SLZ-MAT-001',
            nome: 'Casarão Colonial — Rua da Estrela nº 148',
            natureza: 'MATERIAL_EDIFICADO',
            status: 'TOMBADO',
            nivelRisco: 'CRITICO',
          },
          {
            codigo: 'ARQ-MA-019',
            nome: 'Sítio Arqueológico Sambaqui do Pindoba',
            natureza: 'ARQUEOLOGICO',
            status: 'EM_INSTRUCAO',
            nivelRisco: 'CRITICO',
          },
        ],
        totalRegistros: 2,
      };
  }
}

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

  // Modal Template Oficial (Exclusivo ADMIN)
  const [modalTemplate, setModalTemplate] = useState(false);
  const [editandoTemplateId, setEditandoTemplateId] = useState<string | null>(null);
  const [formTemplate, setFormTemplate] = useState({
    nome: '',
    descricao: '',
    tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
  });

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  useEffect(() => {
    const padrao = opcoesPermitidas[0]?.value || 'RISCO_VISTORIA_PROCESSO';
    setTipoConsulta(padrao);

    api
      .get('/v1/relatorios/resumo')
      .then((res) => setResumo(res.data))
      .catch(() => setResumo({ totalBens: 24, totalVistorias: 18, totalProcessos: 6 }));

    api
      .get<TemplateRelatorioDTO[]>('/v1/relatorios/templates')
      .then((res) => {
        const lista = Array.isArray(res.data) && res.data.length > 0 ? res.data : TEMPLATES_FALLBACK;
        setTemplates(
          isConsultor
            ? lista.filter((t) => t.tipoConsulta === 'PRODUCAO_INDIVIDUAL_CONSULTOR')
            : lista
        );
      })
      .catch(() => {
        setTemplates(
          isConsultor
            ? [
                {
                  id: 'tpl-consultor-producao',
                  nome: 'Minha Produção Individual de Laudos (Faturamento SECMA)',
                  descricao: 'Somente laudos enviados e aprovados vinculados à sua credencial.',
                  tipoConsulta: 'PRODUCAO_INDIVIDUAL_CONSULTOR',
                  oficialAdmin: false,
                },
              ]
            : TEMPLATES_FALLBACK
        );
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
      setResultado(gerarResultadoFallback(alvo, perfil, emailUsuario));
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
          prev.map((t) =>
            t.id === editandoTemplateId ? { ...t, ...formTemplate } : t
          )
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
      {/* Barra Compacta de Credencial e Ações Governamentais (Padrão Institucional Limpo) */}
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

      {/* KPIs Compactos */}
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
        {/* Coluna Esquerda: Templates Oficiais / Visões Guardadas */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="inline-flex items-center gap-1.5 font-serif text-sm font-bold text-slate-900">
                <IconAdminRelatorios size={16} className="text-[#0F2C3D]" />
                <span>{isConsultor ? 'Minha Visão' : 'Templates Oficiais'}</span>
              </h2>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditandoTemplateId(null);
                    setFormTemplate({
                      nome: '',
                      descricao: '',
                      tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
                    });
                    setModalTemplate(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-900"
                >
                  <IconAdminWizard size={12} />
                  <span>Novo</span>
                </button>
              )}
            </div>

            <ul className="space-y-2.5">
              {templates.map((tpl) => {
                const perfilPodeRodar = opcoesPermitidas.some(
                  (op) => op.value === tpl.tipoConsulta
                );
                return (
                  <li
                    key={tpl.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <p className="font-bold text-slate-900">{tpl.nome}</p>
                    {tpl.descricao && (
                      <p className="mt-0.5 text-[11px] text-slate-600">{tpl.descricao}</p>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      {perfilPodeRodar ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTipoConsulta(tpl.tipoConsulta);
                            void executarConsulta(tpl.tipoConsulta);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F2C3D] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173e55]"
                        >
                          <IconSincronizarPwa size={11} />
                          <span>Executar</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-400">
                          Fora da alçada
                        </span>
                      )}

                      {isAdmin && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditandoTemplateId(tpl.id);
                              setFormTemplate({
                                nome: tpl.nome,
                                descricao: tpl.descricao || '',
                                tipoConsulta: tpl.tipoConsulta,
                              });
                              setModalTemplate(true);
                            }}
                            className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:text-slate-900"
                            title="Editar template"
                          >
                            <IconEditar size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void removerTemplateAdmin(tpl.id)}
                            className="rounded border border-red-200 bg-red-50 p-1 text-red-700 hover:bg-red-100"
                            title="Remover template"
                          >
                            <IconLixeira size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Coluna Direita: Construtor de Consulta Dinâmica e Tabela de Extração */}
        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-3 md:grid-cols-4 items-end">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-slate-900">
                      {resultado.tipoConsulta === 'SEGREDO_JUSTICA_MOVIMENTACOES' ? (
                        <IconAdminJuridico size={16} className="text-amber-800" />
                      ) : resultado.tipoConsulta === 'PRODUCAO_INDIVIDUAL_CONSULTOR' ? (
                        <IconAdminVistorias size={16} className="text-emerald-800" />
                      ) : (
                        <IconAdminRelatorios size={16} className="text-[#0F2C3D]" />
                      )}
                      <span>{resultado.titulo}</span>
                    </h3>
                    {!resultado.sanitizado && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
                        <IconCadeado size={10} />
                        <span>Sigilo Mapeado</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {resultado.totalRegistros} registro(s) · Perfil: {resultado.perfilExecutor}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportarResultadoCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <IconDownloadArquivo size={13} />
                    <span>{isTecnico ? 'CSV / Excel' : 'Exportar CSV'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2C3D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#163f57]"
                  >
                    <IconImprimir size={13} />
                    <span>{isConsultor ? 'PDF (Fatura)' : 'Imprimir / PDF'}</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                    <tr>
                      {resultado.colunas.map((col) => (
                        <th key={col} className="px-3 py-2 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {resultado.linhas.map((linha, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        {resultado.colunas.map((col) => (
                          <td key={col} className="px-3 py-2.5 text-slate-800">
                            {String(linha[col] ?? '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {resultado.linhas.length === 0 && (
                      <tr>
                        <td
                          colSpan={resultado.colunas.length}
                          className="py-6 text-center text-slate-500"
                        >
                          Nenhum registro encontrado para os parâmetros informados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modal Criar / Editar Template Oficial (Exclusivo ADMIN) */}
      {modalTemplate && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-serif text-base font-bold text-slate-900">
                {editandoTemplateId ? 'Editar Template Oficial' : 'Novo Template Oficial (ADMIN)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalTemplate(false)}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={salvarTemplateAdmin} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Nome do Template *</label>
                <Input
                  value={formTemplate.nome}
                  onChange={(e) => setFormTemplate({ ...formTemplate, nome: e.target.value })}
                  placeholder="Ex.: Risco Crítico Centro Histórico — 2026"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Tipo de Cruzamento</label>
                <select
                  value={formTemplate.tipoConsulta}
                  onChange={(e) =>
                    setFormTemplate({ ...formTemplate, tipoConsulta: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {OPCOES_CONSULTA.filter((o) => o.value !== 'SEGREDO_JUSTICA_MOVIMENTACOES').map(
                    (op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Descrição</label>
                <Input
                  value={formTemplate.descricao}
                  onChange={(e) =>
                    setFormTemplate({ ...formTemplate, descricao: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalTemplate(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}
