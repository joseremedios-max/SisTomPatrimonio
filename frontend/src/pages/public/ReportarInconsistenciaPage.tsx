import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import {
  IconAzulejoColonial,
  IconEscudoOuvidoria,
  IconPinMapa,
  IconSetaDireita,
} from '../../components/icons/SipmaIcons';

interface BemPublicoItem {
  id: string;
  codigo?: string;
  nome?: string;
  titulo?: string;
}

interface RelatoInconsistenciaItem {
  id: string;
  bemId: string;
  bemCodigo: string;
  bemNome: string;
  contato: string;
  descricao: string;
  status: string;
  criadoEm: string;
}

export default function ReportarInconsistenciaPage() {
  const { usuario } = useAuth();
  const [bemId, setBemId] = useState('');
  const [contato, setContato] = useState('');
  const [descricao, setDescricao] = useState('');
  const [bens, setBens] = useState<BemPublicoItem[]>([]);
  const [relatos, setRelatos] = useState<RelatoInconsistenciaItem[]>([]);
  const [enviado, setEnviado] = useState(false);
  const [protocoloGerado, setProtocoloGerado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const podeTriar = usuario?.perfil === 'ADMIN' || usuario?.perfil === 'TECNICO';

  const carregarDados = async () => {
    try {
      const [resBens, resRelatos] = await Promise.all([
        api.get('/v1/bens-culturais/publicos').catch(() => ({ data: [] })),
        api.get('/v1/cadastros/relatos-inconsistencia').catch(() => ({ data: [] })),
      ]);
      const listaBens = Array.isArray(resBens.data)
        ? resBens.data
        : Array.isArray(resBens.data?.content)
          ? resBens.data.content
          : [];
      setBens(listaBens);
      setRelatos(Array.isArray(resRelatos.data) ? resRelatos.data : []);
    } catch {
      // Ignora falha silenciosa de listagem inicial
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);
    setEnviado(false);
    setProtocoloGerado(null);
    try {
      const res = await api.post('/v1/cadastros/relatos-inconsistencia', {
        bemId: bemId.trim(),
        contato: contato.trim(),
        descricao: descricao.trim(),
      });
      setEnviado(true);
      if (res.data?.id) {
        setProtocoloGerado(String(res.data.id));
      }
      setBemId('');
      setContato('');
      setDescricao('');
      await carregarDados();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const alterarStatus = async (id: string, novoStatus: string) => {
    try {
      await api.patch(`/v1/cadastros/relatos-inconsistencia/${id}/status`, null, {
        params: { status: novoStatus },
      });
      await carregarDados();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Institucional da Ouvidoria Cidadã */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071520] via-[#0F2C3D] to-[#1E3A2F] px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
            <IconEscudoOuvidoria size={17} />
            <span>Participação Cidadã &amp; Proteção Ativa · SECMA &amp; IPHAN</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Reportar inconsistência
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Ajude-nos a proteger a memória do Maranhão. Comunique danos estruturais em casarões,
            obras irregulares em áreas tombadas, descaracterização de fachadas azulejadas ou
            divergências no inventário público.
          </p>

          {/* Etapas do Fluxo de Proteção */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <span className="inline-block rounded-md bg-amber-400/20 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                ETAPA 01
              </span>
              <h2 className="mt-2 font-serif text-base font-bold text-white">
                Identifique o Patrimônio
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Selecione o bem cultural na lista oficial ou informe o código de tombamento / UUID.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <span className="inline-block rounded-md bg-emerald-400/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                ETAPA 02
              </span>
              <h2 className="mt-2 font-serif text-base font-bold text-white">
                Descreva a Ocorrência
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Relate infiltrações, perda de azulejaria, risco estrutural ou correções históricas.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
              <span className="inline-block rounded-md bg-sky-400/20 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-300">
                ETAPA 03
              </span>
              <h2 className="mt-2 font-serif text-base font-bold text-white">
                Triagem Pericial SECMA
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Seu relato gera protocolo público auditável e aciona a equipe de vistoria técnica.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Conteúdo Principal: Formulário + Painel de Protocolos */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Coluna Esquerda: Formulário Cidadão */}
          <form
            onSubmit={enviar}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                  Canal Direto com a Superintendência
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
                  Novo Relato Cidadão / Técnico
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Informe divergências cadastrais, coordenadas imprecisas ou riscos à integridade
                  física de um bem cultural.
                </p>
              </div>
              <span className="hidden rounded-xl bg-amber-50 p-3 text-amber-700 sm:inline-flex">
                <IconAzulejoColonial size={26} />
              </span>
            </div>

            {bens.length > 0 && (
              <div>
                <label
                  htmlFor="seletor-bem"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Selecionar Bem Cultural do Acervo (opcional)
                </label>
                <select
                  id="seletor-bem"
                  value={bemId}
                  onChange={(e) => setBemId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="">-- Escolha um bem cultural da lista ou digite abaixo --</option>
                  {bens.map((b) => (
                    <option key={b.id} value={b.codigo || b.id}>
                      {b.codigo ? `${b.codigo} — ` : ''}
                      {b.nome || b.titulo}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="relato-bem-id"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Identificador (UUID) ou código do bem cultural
              </label>
              <Input
                id="relato-bem-id"
                name="bemId"
                value={bemId}
                onChange={(e) => setBemId(e.target.value)}
                required
                placeholder="Ex.: DEV-MAT-001, SIPMA-MA-0001 ou UUID do bem cultural"
              />
            </div>

            <div>
              <label
                htmlFor="relato-contato"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                E-mail para contato e retorno institucional
              </label>
              <Input
                id="relato-contato"
                name="contato"
                type="email"
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                required
                placeholder="cidadao@exemplo.ma.gov.br"
              />
            </div>

            <div>
              <label
                htmlFor="relato-descricao"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Descrição da divergência ou risco observado
              </label>
              <textarea
                id="relato-descricao"
                name="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                required
                className="min-h-36 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="Descreva com detalhes a patologia observada (ex.: desprendimento de azulejos, infiltração no telhado, obra sem chancela) ou sugestão de revisão histórica..."
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2C3D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
                type="submit"
              >
                <IconEscudoOuvidoria size={18} className="text-amber-300" />
                <span>Enviar relato</span>
              </button>

              <Link
                to="/acervo"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0F2C3D]"
              >
                <span>Consultar códigos no Acervo Público</span>
                <IconSetaDireita size={14} />
              </Link>
            </div>

            {enviado && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
              >
                <p className="font-bold">Relato enviado com sucesso.</p>
                {protocoloGerado && (
                  <p className="mt-1 font-mono text-xs text-emerald-800">
                    Protocolo registrado: {protocoloGerado}
                  </p>
                )}
              </div>
            )}
            {erro && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
              >
                {erro}
              </p>
            )}
          </form>

          {/* Coluna Direita: Protocolos Registrados e Triagem Técnica */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Transparência Ativa
                </span>
                <h2 className="mt-0.5 font-serif text-xl font-bold text-slate-900">
                  Protocolos Registrados ({relatos.length})
                </h2>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
                Ouvidoria / Triagem
              </span>
            </div>

            {relatos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-500">
                  Nenhum relato de inconsistência registrado até o momento.
                </p>
              </div>
            ) : (
              <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                {relatos.map((r) => (
                  <article
                    key={r.id}
                    className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm transition hover:border-slate-300 hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-800">
                          <IconPinMapa size={13} />
                          {r.bemCodigo}
                        </span>
                        <h3 className="font-serif font-bold text-slate-900">{r.bemNome}</h3>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          r.status === 'RESOLVIDO'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.status === 'EM_ANALISE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <p className="leading-relaxed text-slate-700">{r.descricao}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                      <span>Contato: {r.contato}</span>
                      <span>{new Date(r.criadoEm).toLocaleString('pt-BR')}</span>
                    </div>
                    {podeTriar && (
                      <div className="flex gap-2 border-t border-slate-200/80 pt-2.5">
                        <button
                          type="button"
                          onClick={() => void alterarStatus(r.id, 'EM_ANALISE')}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          Marcar Em Análise
                        </button>
                        <button
                          type="button"
                          onClick={() => void alterarStatus(r.id, 'RESOLVIDO')}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                          Marcar Resolvido
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
