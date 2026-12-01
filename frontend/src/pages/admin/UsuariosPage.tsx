import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import { Input } from '../../components/ui/Input';
import type { PerfilUsuario, UsuarioDTO } from '../../types/dtos';
import {
  IconAdminUsuarios,
  IconAdminWizard,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLupa,
  IconRelogioHistorico,
  IconSalvarLocal,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

function formatarCpf(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroPerfil, setFiltroPerfil] = useState('TODOS');
  const [filtroStatus, setFiltroStatus] = useState<'TODOS' | 'ATIVOS' | 'INATIVOS'>('TODOS');

  // Onboarding (Criar)
  const [formCriar, setFormCriar] = useState({
    nome: '',
    cpf: '',
    matriculaInstitucional: '',
    telefone: '',
    email: '',
    senha: '',
    perfil: 'TECNICO' as PerfilUsuario,
  });

  // Modal de Edição de Identidade, Role, Reset de Senha e Reset 2FA
  const [usuarioEdicao, setUsuarioEdicao] = useState<UsuarioDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState({
    nome: '',
    cpf: '',
    matriculaInstitucional: '',
    telefone: '',
    perfil: 'TECNICO' as PerfilUsuario,
  });

  // Modal de Inativação (Soft Delete)
  const [usuarioInativar, setUsuarioInativar] = useState<UsuarioDTO | null>(null);
  const [justificativaInativacao, setJustificativaInativacao] = useState('');

  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const carregar = async () => {
    try {
      const { data } = await api.get<UsuarioDTO[]>('/v1/administracao/usuarios');
      setUsuarios(data);
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (filtroPerfil !== 'TODOS' && u.perfil !== filtroPerfil) return false;
      if (filtroStatus === 'ATIVOS' && !u.ativo) return false;
      if (filtroStatus === 'INATIVOS' && u.ativo) return false;
      if (!termo) return true;
      return (
        u.nome.toLowerCase().includes(termo) ||
        u.email.toLowerCase().includes(termo) ||
        (u.cpf ?? '').toLowerCase().includes(termo) ||
        (u.matriculaInstitucional ?? '').toLowerCase().includes(termo)
      );
    });
  }, [usuarios, busca, filtroPerfil, filtroStatus]);

  const criar = async (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    setMensagem(null);
    try {
      await api.post('/v1/administracao/usuarios', formCriar);
      setFormCriar({
        nome: '',
        cpf: '',
        matriculaInstitucional: '',
        telefone: '',
        email: '',
        senha: '',
        perfil: 'TECNICO',
      });
      setMensagem('Conta criada e credencial RBAC delegada com sucesso.');
      await carregar();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const abrirEdicao = (usuario: UsuarioDTO) => {
    setUsuarioEdicao(usuario);
    setFormEdicao({
      nome: usuario.nome,
      cpf: usuario.cpf || '',
      matriculaInstitucional: usuario.matriculaInstitucional || '',
      telefone: usuario.telefone || '',
      perfil: usuario.perfil,
    });
  };

  const salvarEdicao = async (event: FormEvent) => {
    event.preventDefault();
    if (!usuarioEdicao) return;
    setErro(null);
    setMensagem(null);
    try {
      await api.put(`/v1/administracao/usuarios/${usuarioEdicao.id}`, {
        nome: formEdicao.nome,
        email: usuarioEdicao.email, // Imutável para preservar Trilha de Auditoria
        perfil: formEdicao.perfil,
        cpf: formEdicao.cpf,
        matriculaInstitucional: formEdicao.matriculaInstitucional,
        telefone: formEdicao.telefone,
      });
      setMensagem(
        formEdicao.perfil !== usuarioEdicao.perfil
          ? `Identidade atualizada e perfil alterado para ${formEdicao.perfil} (efetivo no próximo login).`
          : `Dados cadastrais de ${formEdicao.nome} atualizados.`
      );
      setUsuarioEdicao(null);
      await carregar();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const forcarRedefinicaoSenha = async (usuario: UsuarioDTO) => {
    setErro(null);
    setMensagem(null);
    try {
      const { data } = await api.post<{ mensagem: string; protocolo: string }>(
        `/v1/administracao/usuarios/${usuario.id}/forcar-redefinicao-senha`
      );
      setMensagem(`${data.mensagem} (Protocolo: ${data.protocolo})`);
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const resetar2Fa = async (usuario: UsuarioDTO) => {
    setErro(null);
    setMensagem(null);
    try {
      await api.post(`/v1/administracao/usuarios/${usuario.id}/reset-2fa`);
      setMensagem(
        `Chave 2FA de ${usuario.nome} limpa. Novo pareamento será exigido no próximo login.`
      );
      setUsuarioEdicao((prev) => (prev ? { ...prev, doisFatores: false } : null));
      await carregar();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const alterarStatusConta = async (usuario: UsuarioDTO, ativo: boolean, justificativa?: string) => {
    setErro(null);
    setMensagem(null);
    try {
      await api.patch(`/v1/administracao/usuarios/${usuario.id}/ativo`, null, {
        params: { ativo, justificativa },
      });
      setMensagem(
        ativo
          ? `Conta de ${usuario.nome} reativada.`
          : `Conta de ${usuario.nome} inativada (Soft Delete). Tokens JWT revogados e autoria histórica preservada.`
      );
      setUsuarioInativar(null);
      setJustificativaInativacao('');
      await carregar();
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  return (
    <PageShell
      title="Gestão de Usuários e Controle de Identidade (ADMIN)"
      subtitle="Onboarding, delegação RBAC, segurança OWASP (Bcrypt/2FA) e revogação lógica com preservação histórica."
    >
      {/* Barra de Segurança Exclusiva ADMIN (Padrão Institucional Limpo) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
            <IconAdminUsuarios size={18} />
          </span>
          <div className="text-xs">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
              <IconCadeado size={12} />
              <span>Acesso Exclusivo: ADMIN</span>
            </span>
            <p className="mt-1 text-slate-500">
              E-mail de login imutável · Senhas irreversíveis (Bcrypt) · Hard Delete proibido (apenas Inativação / Soft Delete)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
            Ativos: <strong>{usuarios.filter((u) => u.ativo).length}</strong>
          </span>
          <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-500">
            Inativos: <strong>{usuarios.filter((u) => !u.ativo).length}</strong>
          </span>
        </div>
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

      {/* Formulário de Onboarding e Delegação de Roles */}
      <form
        onSubmit={criar}
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-3 inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
          <IconAdminWizard size={16} className="text-[#0F2C3D]" />
          <span>Onboarding de Novo Usuário e Delegação de Role (RBAC)</span>
        </h2>

        <div className="grid gap-3 md:grid-cols-4">
          <Input
            placeholder="Nome completo *"
            value={formCriar.nome}
            onChange={(e) => setFormCriar({ ...formCriar, nome: e.target.value })}
            required
          />
          <Input
            placeholder="CPF (000.000.000-00)"
            value={formCriar.cpf}
            onChange={(e) => setFormCriar({ ...formCriar, cpf: formatarCpf(e.target.value) })}
          />
          <Input
            placeholder="Matrícula institucional (opcional)"
            value={formCriar.matriculaInstitucional}
            onChange={(e) =>
              setFormCriar({ ...formCriar, matriculaInstitucional: e.target.value })
            }
          />
          <Input
            placeholder="Telefone / Contato"
            value={formCriar.telefone}
            onChange={(e) => setFormCriar({ ...formCriar, telefone: e.target.value })}
          />
          <Input
            type="email"
            placeholder="E-mail institucional (imutável) *"
            value={formCriar.email}
            onChange={(e) => setFormCriar({ ...formCriar, email: e.target.value })}
            required
          />
          <Input
            type="password"
            placeholder="Senha inicial provisória *"
            value={formCriar.senha}
            onChange={(e) => setFormCriar({ ...formCriar, senha: e.target.value })}
            required
          />
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            value={formCriar.perfil}
            onChange={(e) =>
              setFormCriar({ ...formCriar, perfil: e.target.value as PerfilUsuario })
            }
          >
            <option value="TECNICO">TECNICO (Perito IPHAN/SECMA)</option>
            <option value="JURIDICO">JURIDICO (Procurador PGE/SECMA)</option>
            <option value="CONSULTOR">CONSULTOR (Campo PWA)</option>
            <option value="LEITOR">LEITOR (Auditoria Externa TCE)</option>
            <option value="ADMIN">ADMIN (Administrador Geral)</option>
          </select>
          <button
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-900"
            type="submit"
          >
            <IconAdminUsuarios size={15} />
            <span>Conceder Acesso</span>
          </button>
        </div>
      </form>

      {/* Filtros de Pesquisa */}
      <div className="mb-4 grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="relative md:col-span-2">
          <IconLupa
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail, CPF ou matrícula..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <IconFiltro size={15} className="text-slate-500" />
          <select
            value={filtroPerfil}
            onChange={(e) => setFiltroPerfil(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            <option value="TODOS">Todos os Perfis</option>
            <option value="ADMIN">ADMIN</option>
            <option value="TECNICO">TECNICO</option>
            <option value="JURIDICO">JURIDICO</option>
            <option value="CONSULTOR">CONSULTOR</option>
            <option value="LEITOR">LEITOR</option>
          </select>
        </div>
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as 'TODOS' | 'ATIVOS' | 'INATIVOS')}
          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
        >
          <option value="TODOS">Todos os Status</option>
          <option value="ATIVOS">Apenas Ativos</option>
          <option value="INATIVOS">Apenas Inativos (Soft Delete)</option>
        </select>
      </div>

      {/* Tabela de Usuários (Sem botão Excluir — apenas Inativar / Soft Delete) */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
            <tr>
              <th className="p-3.5">Identidade</th>
              <th className="p-3.5">CPF / Matrícula / Tel</th>
              <th className="p-3.5">E-mail (Imutável)</th>
              <th className="p-3.5">Role (RBAC)</th>
              <th className="p-3.5">2FA / Status</th>
              <th className="p-3.5 text-right">Gestão de Segurança</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usuariosFiltrados.map((usuario) => (
              <tr key={usuario.id} className={!usuario.ativo ? 'bg-slate-50/80 text-slate-500' : ''}>
                <td className="p-3.5 font-bold text-slate-900">
                  {usuario.nome}
                  {!usuario.ativo && (
                    <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                      (Inativo)
                    </span>
                  )}
                </td>
                <td className="p-3.5 text-slate-600">
                  <div>{usuario.cpf || '—'}</div>
                  <div className="text-[11px] text-slate-500">
                    {usuario.matriculaInstitucional || 'Sem matrícula'}
                    {usuario.telefone ? ` · ${usuario.telefone}` : ''}
                  </div>
                </td>
                <td className="p-3.5 font-mono text-slate-700">{usuario.email}</td>
                <td className="p-3.5">
                  <span className="rounded-full bg-[#0F2C3D]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0F2C3D]">
                    {usuario.perfil}
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        usuario.ativo
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {usuario.ativo ? 'Ativo' : 'Suspenso'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      2FA: {usuario.doisFatores ? 'Ativo' : 'Pendente'}
                    </span>
                  </div>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => abrirEdicao(usuario)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <IconEditar size={12} />
                      <span>Editar / Segurança</span>
                    </button>

                    {usuario.ativo ? (
                      <button
                        type="button"
                        onClick={() => {
                          setUsuarioInativar(usuario);
                          setJustificativaInativacao('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 font-bold text-red-800 hover:bg-red-100"
                      >
                        <IconCadeado size={12} />
                        <span>Inativar Conta</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void alterarStatusConta(usuario, true)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 font-bold text-white hover:bg-emerald-900"
                      >
                        <IconSincronizarPwa size={12} />
                        <span>Reativar</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de Edição, Promoção de Role, Redefinição de Senha e Reset 2FA */}
      {usuarioEdicao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconEditar size={17} className="text-[#0F2C3D]" />
                <span>Editar Identidade &amp; Segurança</span>
              </h3>
              <button
                type="button"
                onClick={() => setUsuarioEdicao(null)}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={salvarEdicao} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 flex items-center gap-1 font-bold text-slate-700">
                  <IconCadeado size={12} className="text-amber-700" />
                  <span>E-mail de Login (Bloqueado para Auditoria Imutável)</span>
                </label>
                <input
                  value={usuarioEdicao.email}
                  disabled
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
                />
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Para trocar de e-mail institucional, inative esta conta e crie uma nova.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Nome Completo *</label>
                  <Input
                    value={formEdicao.nome}
                    onChange={(e) => setFormEdicao({ ...formEdicao, nome: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Perfil (Role RBAC) *</label>
                  <select
                    value={formEdicao.perfil}
                    onChange={(e) =>
                      setFormEdicao({ ...formEdicao, perfil: e.target.value as PerfilUsuario })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="TECNICO">TECNICO</option>
                    <option value="JURIDICO">JURIDICO</option>
                    <option value="CONSULTOR">CONSULTOR</option>
                    <option value="LEITOR">LEITOR</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">CPF</label>
                  <Input
                    value={formEdicao.cpf}
                    onChange={(e) =>
                      setFormEdicao({ ...formEdicao, cpf: formatarCpf(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Matrícula</label>
                  <Input
                    value={formEdicao.matriculaInstitucional}
                    onChange={(e) =>
                      setFormEdicao({ ...formEdicao, matriculaInstitucional: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Telefone</label>
                  <Input
                    value={formEdicao.telefone}
                    onChange={(e) => setFormEdicao({ ...formEdicao, telefone: e.target.value })}
                  />
                </div>
              </div>

              {/* Ações OWASP de Credenciais (Sem visualização/digitação de senha) */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-950">
                  <IconEscudoOuvidoria size={13} />
                  <span>Credenciais &amp; 2FA (Padrão OWASP)</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void forcarRedefinicaoSenha(usuarioEdicao)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2C3D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#173f57]"
                  >
                    <IconCadeado size={12} />
                    <span>Forçar Redefinição de Senha</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void resetar2Fa(usuarioEdicao)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                  >
                    <IconRelogioHistorico size={12} />
                    <span>Resetar 2FA</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUsuarioEdicao(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Inativação de Conta (Soft Delete — Nunca Hard Delete) */}
      {usuarioInativar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="mb-3 inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
              <IconCadeado size={17} className="text-red-700" />
              <span>Inativar Conta (Soft Delete)</span>
            </h3>
            <p className="mb-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              <strong>{usuarioInativar.nome}</strong> ({usuarioInativar.email}) terá o login e
              tokens JWT bloqueados imediatamente. O registro permanecerá no banco para exibir{' '}
              <em>"{usuarioInativar.nome} (Inativo)"</em> nos laudos e na Trilha de Auditoria.
            </p>
            <textarea
              rows={2}
              value={justificativaInativacao}
              onChange={(e) => setJustificativaInativacao(e.target.value)}
              placeholder="Motivo da suspensão/inativação (ex.: fim de contrato ou desligamento)"
              className="mb-4 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setUsuarioInativar(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() =>
                  void alterarStatusConta(usuarioInativar, false, justificativaInativacao)
                }
                className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
              >
                Confirmar Inativação
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
