import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageShell from '../PageShell';
import api from '../../services/api';
import type { PerfilUsuario, UsuarioDTO } from '../../types/dtos';
import {
  IconAdminUsuarios,
  IconCadeado,
  IconEditar,
  IconFiltro,
  IconLupa,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';
import {
  UsuarioOnboardingForm,
  type FormCriarUsuario,
} from './usuarios/UsuarioOnboardingForm';
import {
  UsuarioEdicaoModal,
  UsuarioInativarModal,
  type FormEdicaoUsuario,
} from './usuarios/UsuarioModals';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroPerfil, setFiltroPerfil] = useState('TODOS');
  const [filtroStatus, setFiltroStatus] = useState<'TODOS' | 'ATIVOS' | 'INATIVOS'>('TODOS');

  const [formCriar, setFormCriar] = useState<FormCriarUsuario>({
    nome: '',
    cpf: '',
    matriculaInstitucional: '',
    telefone: '',
    email: '',
    senha: '',
    perfil: 'TECNICO',
  });

  const [usuarioEdicao, setUsuarioEdicao] = useState<UsuarioDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState<FormEdicaoUsuario>({
    nome: '',
    cpf: '',
    matriculaInstitucional: '',
    telefone: '',
    perfil: 'TECNICO',
  });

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
        perfil: 'TECNICO' as PerfilUsuario,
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
        email: usuarioEdicao.email,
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

      <UsuarioOnboardingForm formCriar={formCriar} onChange={setFormCriar} onSubmit={criar} />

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
                        usuario.ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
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

      <UsuarioEdicaoModal
        usuarioEdicao={usuarioEdicao}
        formEdicao={formEdicao}
        onChangeForm={setFormEdicao}
        onClose={() => setUsuarioEdicao(null)}
        onSubmit={salvarEdicao}
        onForcarRedefinicaoSenha={(u) => void forcarRedefinicaoSenha(u)}
        onResetar2Fa={(u) => void resetar2Fa(u)}
      />

      <UsuarioInativarModal
        usuario={usuarioInativar}
        justificativa={justificativaInativacao}
        onChangeJustificativa={setJustificativaInativacao}
        onClose={() => setUsuarioInativar(null)}
        onConfirmar={() => {
          if (usuarioInativar) {
            void alterarStatusConta(usuarioInativar, false, justificativaInativacao);
          }
        }}
      />
    </PageShell>
  );
}
