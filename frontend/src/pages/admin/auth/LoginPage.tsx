import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';
import {
  IconAzulejoColonial,
  IconCadeado,
  IconEscudoOuvidoria,
  IconSetaEsquerda,
  LogoGovernoMaranhao,
  LogoIphan,
  LogoSecma,
  SipmaLogoMark,
} from '../../../components/icons/SipmaIcons';

const DEV_CREDENCIAL_INICIAL = import.meta.env.DEV
  ? { email: 'tecnico@local.test', senha: 'Tecnico@12345' }
  : { email: '', senha: '' };

const DEV_ACESSOS_RAPIDOS = import.meta.env.DEV
  ? [
      { label: 'Técnico (IPHAN/SECMA)', email: 'tecnico@local.test', senha: 'Tecnico@12345' },
      { label: 'Admin Geral (SECMA)', email: 'admin@local.test', senha: 'Admin@12345' },
    ]
  : [];

export default function LoginPage() {
  const { login, carregando } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState('');
  const [email, setEmail] = useState(DEV_CREDENCIAL_INICIAL.email);
  const [senha, setSenha] = useState(DEV_CREDENCIAL_INICIAL.senha);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro('');

    try {
      const autenticado = await login(email, senha);
      if (autenticado) {
        navigate('/admin');
      } else {
        navigate('/admin/2fa');
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar. Verifique as credenciais e tente novamente.',
      );
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-12 bg-[#071520]">
      {/* Coluna Institucional e Artística (Estilo Vitrine Cultural / UBS / Gov) */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071520] via-[#0F2C3D] to-[#123B2A] p-12 text-white lg:col-span-7 lg:flex">
        {/* Padrão Geométrico de Azulejaria Colonial */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="azulejo-login" width="80" height="80" patternUnits="userSpaceOnUse">
              <rect width="80" height="80" fill="none" stroke="#FBBF24" strokeWidth="1" />
              <circle cx="40" cy="40" r="24" fill="none" stroke="#FBBF24" strokeWidth="1" />
              <path
                d="M40 0 L52 28 L80 40 L52 52 L40 80 L28 52 L0 40 L28 28 Z"
                fill="none"
                stroke="#34D399"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#azulejo-login)" />
        </svg>

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            aria-label="SIP-MA — Página Inicial"
            className="group inline-flex items-center focus:outline-none"
          >
            <SipmaLogoMark size={48} />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <IconSetaEsquerda size={15} />
            <span>Voltar à Vitrine Cultural</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-xl space-y-6 py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
            <IconEscudoOuvidoria size={16} />
            <span>SECMA · IPHAN — Gestão Técnica do Patrimônio Cultural</span>
          </div>

          <h2 className="font-serif text-4xl font-bold leading-tight text-white">
            Plataforma Estadual de Inventário, Conservação e Tombamento
          </h2>

          <p className="text-base leading-relaxed text-slate-300">
            Ambiente técnico para cadastro georreferenciado, vistorias de conservação em campo e
            instrução de processos de tombamento e salvaguarda cultural do Maranhão.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/15 bg-black/25 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-amber-300">
                <IconAzulejoColonial size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Inventário &amp; Vistorias PWA
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Cadastro técnico em 10 etapas e fila offline resiliente via IndexedDB.
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-black/25 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-emerald-300">
                <IconCadeado size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Segurança OWASP &amp; Auditoria
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Sessão protegida por Cookie HttpOnly, verificação SHA-256 e trilha imutável.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-7 border-t border-white/10 pt-6">
          <LogoGovernoMaranhao size={42} />
          <LogoSecma size={44} />
          <LogoIphan size={38} />
        </div>
      </section>

      {/* Coluna do Formulário de Autenticação */}
      <section className="flex flex-col justify-center bg-[#F8FAFC] px-6 py-12 sm:px-12 lg:col-span-5">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between rounded-xl bg-[#071520]/90 px-4 py-3 text-white backdrop-blur-md lg:hidden">
            <Link to="/" aria-label="SIP-MA — Página Inicial" className="inline-flex items-center">
              <SipmaLogoMark size={38} />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white"
            >
              <IconSetaEsquerda size={14} />
              <span>Vitrine Cultural</span>
            </Link>
          </div>

          <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                <IconCadeado size={14} />
                <span>Autenticação Institucional</span>
              </span>
            </div>

            <div>
              <h1 className="font-serif text-3xl font-bold text-slate-900">Acesso técnico</h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Informe suas credenciais funcionais para acessar os módulos de acordo com o seu
                perfil RBAC.
              </p>
            </div>

            {erro && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700"
              >
                {erro}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  E-mail Funcional
                </label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="servidor@secma.ma.gov.br"
                  required
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-senha"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Senha de Acesso
                  </label>
                  <Link
                    to="/admin/recuperar-credenciais"
                    className="text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    Esqueceu a senha?
                  </Link>
                </div>
                <Input
                  id="login-senha"
                  name="senha"
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>
            </div>

            <Button
              className="w-full rounded-xl bg-[#0F2C3D] py-3 text-sm font-bold text-white transition hover:bg-emerald-900"
              type="submit"
              disabled={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </Button>

            {import.meta.env.DEV && DEV_ACESSOS_RAPIDOS.length > 0 && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                <p className="font-bold text-emerald-950">
                  Ambiente Dev: credencial técnica pré-preenchida
                </p>
                <p className="mt-0.5 text-emerald-800">
                  Clique em <strong>Entrar</strong> ou alterne o perfil de teste:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DEV_ACESSOS_RAPIDOS.map((item) => (
                    <button
                      key={item.email}
                      type="button"
                      onClick={() => {
                        setEmail(item.email);
                        setSenha(item.senha);
                      }}
                      className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                        email === item.email
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 text-center space-y-1.5">
              <p className="text-xs text-slate-500">
                Governança institucional de credenciais e 2FA gerenciada pela diretoria (`ADMIN`).
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
                <Link to="/admin/recuperar-credenciais" className="text-[#0F2C3D] hover:underline">
                  Como recuperar credenciais
                </Link>
                <span className="text-slate-300">·</span>
                <Link to="/admin/2fa" className="text-[#0F2C3D] hover:underline">
                  Política 2FA
                </Link>
              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
