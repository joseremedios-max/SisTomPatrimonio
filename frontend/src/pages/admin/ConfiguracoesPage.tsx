import { useEffect, useState } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import {
  IconAdminConfig,
  IconAdminRisco,
  IconCadeado,
  IconEscudoOuvidoria,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSincronizarPwa,
  IconUploadArquivo,
} from '../../components/icons/SipmaIcons';

const PADROES: Record<string, string> = {
  jwt_access_token_minutos: '15',
  jwt_refresh_token_horas: '8',
  obrigatoriedade_2fa: 'ALTO_PRIVILEGIO',
  upload_maximo_mb: '50',
  clamav_timeout_ms: '3000',
  ambiente: 'Homologação Estadual MA',
  email_notificacao_ouvidoria: 'ouvidoria.patrimonio@secma.ma.gov.br',
  modo_manutencao: 'false',
};

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<Record<string, string>>(PADROES);
  const [salvandoChave, setSalvandoChave] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const carregar = async () => {
    try {
      const { data } = await api.get<Array<{ chave: string; valor: string }>>('/v1/configuracoes');
      const carregado = Object.fromEntries(data.map((item) => [item.chave, item.valor]));
      setConfig({ ...PADROES, ...carregado });
    } catch {
      setConfig(PADROES);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const salvar = async (chave: string, valorOverride?: string) => {
    const valor = valorOverride !== undefined ? valorOverride : (config[chave] ?? '');
    setSalvandoChave(chave);
    setErro(null);
    setMensagem(null);
    try {
      await api.put(`/v1/configuracoes/${chave}`, { chave, valor });
      setConfig((prev) => ({ ...prev, [chave]: valor }));
      setMensagem(
        `Parâmetro "${chave}" atualizado para "${valor}" e gravado na Trilha de Auditoria com data, hora e IP.`
      );
    } catch (error) {
      setErro((error as Error).message || 'Falha ao salvar parâmetro.');
    } finally {
      setSalvandoChave(null);
    }
  };

  const modoManutencaoAtivo = config.modo_manutencao === 'true';

  return (
    <PageShell
      title="Configurações Globais do Sistema (ADMIN)"
      subtitle="Parametrização de segurança OWASP, limites de armazenamento, ClamAV, rótulos institucionais e manutenção."
    >
      {/* Barra de Governança Exclusiva ADMIN (Padrão Institucional Limpo) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminConfig size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconCadeado size={12} />
              <span>Acesso Exclusivo: ADMIN</span>
            </span>
            <p className="mt-1 text-slate-500">
              Variáveis homologadas chave-valor · Cada alteração gera registro imutável (valor anterior, novo valor e IP) na Trilha de Auditoria
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void carregar()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <IconSincronizarPwa size={14} />
          <span>Recarregar</span>
        </button>
      </div>

      {erro && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-800">
          <span>{erro}</span>
          <button type="button" onClick={() => setErro(null)} className="underline">
            Fechar
          </button>
        </div>
      )}
      {mensagem && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          <span>{mensagem}</span>
          <button type="button" onClick={() => setMensagem(null)} className="underline">
            Fechar
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Segurança e Sessão (OWASP) */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="inline-flex items-center gap-2 border-b border-slate-100 pb-2.5 font-serif text-base font-bold text-slate-900">
            <IconCadeado size={17} className="text-[#0F2C3D]" />
            <span>1. Segurança e Sessão (OWASP)</span>
          </h2>

          <div className="space-y-3 text-xs">
            <label className="block font-bold text-slate-700">
              Expiração do Access Token JWT em memória (minutos — 1 a 120)
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={config.jwt_access_token_minutos}
                  onChange={(e) =>
                    setConfig({ ...config, jwt_access_token_minutos: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'jwt_access_token_minutos'}
                  onClick={() => void salvar('jwt_access_token_minutos')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>

            <label className="block font-bold text-slate-700">
              Validade do Refresh Token — Cookie HttpOnly (horas — 1 a 72)
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={config.jwt_refresh_token_horas}
                  onChange={(e) =>
                    setConfig({ ...config, jwt_refresh_token_horas: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'jwt_refresh_token_horas'}
                  onClick={() => void salvar('jwt_refresh_token_horas')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>

            <label className="block font-bold text-slate-700">
              Obrigatoriedade do 2FA (Autenticador em Duas Etapas)
              <div className="mt-1 flex gap-2">
                <select
                  value={config.obrigatoriedade_2fa}
                  onChange={(e) =>
                    setConfig({ ...config, obrigatoriedade_2fa: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="TODOS_PERFIS">Obrigatório para TODOS os perfis</option>
                  <option value="ALTO_PRIVILEGIO">Obrigatório apenas para alto privilégio (ADMIN/JURIDICO)</option>
                  <option value="DESATIVADO">Opcional (Desativado globalmente)</option>
                </select>
                <button
                  type="button"
                  disabled={salvandoChave === 'obrigatoriedade_2fa'}
                  onClick={() => void salvar('obrigatoriedade_2fa')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>
          </div>
        </section>

        {/* 2. Gestão de Arquivos, Infraestrutura e Limites */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="inline-flex items-center gap-2 border-b border-slate-100 pb-2.5 font-serif text-base font-bold text-slate-900">
            <IconUploadArquivo size={17} className="text-[#0F2C3D]" />
            <span>2. Arquivos, Infraestrutura e Limites</span>
          </h2>

          <div className="space-y-3 text-xs">
            <label className="block font-bold text-slate-700">
              Limite Máximo de Upload — FileUploadZone (MB — 1 a 5120)
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={5120}
                  value={config.upload_maximo_mb}
                  onChange={(e) => setConfig({ ...config, upload_maximo_mb: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'upload_maximo_mb'}
                  onClick={() => void salvar('upload_maximo_mb')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>

            <label className="block font-bold text-slate-700">
              Tolerância / Timeout TCP do Antivírus ClamAV (ms — 500 a 60000)
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={500}
                  max={60000}
                  step={500}
                  value={config.clamav_timeout_ms}
                  onChange={(e) => setConfig({ ...config, clamav_timeout_ms: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'clamav_timeout_ms'}
                  onClick={() => void salvar('clamav_timeout_ms')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <IconRelogioHistorico size={15} className="shrink-0 text-slate-500" />
              <span>
                Alterações de limite ou timeout entram na Trilha de Auditoria (<code>ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN</code>) com valor anterior, novo valor e IP.
              </span>
            </div>
          </div>
        </section>

        {/* 3. Parâmetros Institucionais, Ouvidoria e Modo de Manutenção */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="inline-flex items-center gap-2 border-b border-slate-100 pb-2.5 font-serif text-base font-bold text-slate-900">
            <IconAdminConfig size={17} className="text-[#0F2C3D]" />
            <span>3. Parâmetros Institucionais, Ouvidoria e Modo de Manutenção</span>
          </h2>

          <div className="grid gap-4 md:grid-cols-2 text-xs">
            <label className="block font-bold text-slate-700">
              Tag Visual de Ambiente
              <div className="mt-1 flex gap-2">
                <input
                  value={config.ambiente}
                  onChange={(e) => setConfig({ ...config, ambiente: e.target.value })}
                  placeholder="Ex.: Produção - SIP-MA Oficial"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'ambiente'}
                  onClick={() => void salvar('ambiente')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>

            <label className="block font-bold text-slate-700">
              E-mail Departamental de Notificação da Ouvidoria Cidadã
              <div className="mt-1 flex gap-2">
                <input
                  type="email"
                  value={config.email_notificacao_ouvidoria}
                  onChange={(e) =>
                    setConfig({ ...config, email_notificacao_ouvidoria: e.target.value })
                  }
                  placeholder="ouvidoria.patrimonio@secma.ma.gov.br"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={salvandoChave === 'email_notificacao_ouvidoria'}
                  onClick={() => void salvar('email_notificacao_ouvidoria')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </label>
          </div>

          {/* Interruptor Global: Modo de Manutenção (Feature Toggle) */}
          <div
            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
              modoManutencaoAtivo
                ? 'border-red-300 bg-red-50 text-red-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <div className="flex items-start gap-3 text-xs">
              {modoManutencaoAtivo ? (
                <IconAdminRisco size={20} className="mt-0.5 shrink-0 text-red-700" />
              ) : (
                <IconEscudoOuvidoria size={20} className="mt-0.5 shrink-0 text-emerald-700" />
              )}
              <div>
                <h3 className="font-bold">
                  Modo de Manutenção (Feature Toggle):{' '}
                  <span className={modoManutencaoAtivo ? 'text-red-700' : 'text-emerald-800'}>
                    {modoManutencaoAtivo ? 'ATIVADO' : 'OPERANDO NORMALMENTE'}
                  </span>
                </h3>
                <p className="mt-0.5 text-[11px] opacity-90">
                  Ao ativar, o Portal Público exibe "Sistema em Atualização" e todos os perfis (exceto ADMIN) ficam temporariamente bloqueados de fazer login.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={salvandoChave === 'modo_manutencao'}
              onClick={() => void salvar('modo_manutencao', modoManutencaoAtivo ? 'false' : 'true')}
              className={`rounded-xl px-4 py-2 text-xs font-bold text-white shadow ${
                modoManutencaoAtivo
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : 'bg-red-700 hover:bg-red-800'
              }`}
            >
              {modoManutencaoAtivo ? 'Desativar Manutenção' : 'Ativar Modo de Manutenção'}
            </button>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
