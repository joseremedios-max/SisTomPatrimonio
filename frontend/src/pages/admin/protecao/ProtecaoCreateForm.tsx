import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import {
  IconAdminTombamento,
  IconAdminWizard,
  IconCadeado,
} from '../../../components/icons/SipmaIcons';

type ProtecaoCreateFormProps = {
  podeAlterar: boolean;
  isAdmin: boolean;
  isTecnico: boolean;
  perfilAtivo: string;
  salvando: boolean;
  numeroProcesso: string;
  onChangeNumeroProcesso: (value: string) => void;
  esfera: string;
  onChangeEsfera: (value: string) => void;
  tipoProtecao: string;
  onChangeTipoProtecao: (value: string) => void;
  fase: string;
  onChangeFase: (value: string) => void;
  dataAbertura: string;
  onChangeDataAbertura: (value: string) => void;
  atoNormativo: string;
  onChangeAtoNormativo: (value: string) => void;
  livroTombo: string;
  onChangeLivroTombo: (value: string) => void;
  numeroInscricao: string;
  onChangeNumeroInscricao: (value: string) => void;
  folha: string;
  onChangeFolha: (value: string) => void;
  observacao: string;
  onChangeObservacao: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
};

export function ProtecaoCreateForm({
  podeAlterar,
  isAdmin,
  isTecnico,
  perfilAtivo,
  salvando,
  numeroProcesso,
  onChangeNumeroProcesso,
  esfera,
  onChangeEsfera,
  tipoProtecao,
  onChangeTipoProtecao,
  fase,
  onChangeFase,
  dataAbertura,
  onChangeDataAbertura,
  atoNormativo,
  onChangeAtoNormativo,
  livroTombo,
  onChangeLivroTombo,
  numeroInscricao,
  onChangeNumeroInscricao,
  folha,
  onChangeFolha,
  observacao,
  onChangeObservacao,
  onSubmit,
}: ProtecaoCreateFormProps) {
  return (
    <div className="lg:col-span-5">
      {podeAlterar ? (
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              {isAdmin
                ? 'Abertura Irrestrita / Homologação Direta (ADMIN)'
                : 'Instrução Processual Técnica (TECNICO)'}
            </span>
            <h2 className="mt-0.5 inline-flex items-center gap-2 font-serif text-lg font-bold text-slate-900">
              <IconAdminTombamento size={19} className="text-[#0F2C3D]" />
              <span>Registrar Ato ou Processo de Proteção</span>
            </h2>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Número do Processo Administrativo *
            </label>
            <Input
              value={numeroProcesso}
              onChange={(e) => onChangeNumeroProcesso(e.target.value)}
              placeholder="Ex.: PROC-TOMB-2026/00310-SECMA"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Esfera</label>
              <select
                value={esfera}
                onChange={(e) => onChangeEsfera(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
              >
                <option value="ESTADUAL">ESTADUAL</option>
                <option value="FEDERAL">FEDERAL</option>
                <option value="MUNICIPAL">MUNICIPAL</option>
                <option value="INTERNACIONAL">INTERNACIONAL</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tipo de Proteção
              </label>
              <select
                value={tipoProtecao}
                onChange={(e) => onChangeTipoProtecao(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
              >
                <option value="TOMBAMENTO">TOMBAMENTO</option>
                <option value="REGISTRO">REGISTRO</option>
                <option value="VALORACAO">VALORACAO</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Fase Inicial
              </label>
              <select
                value={fase}
                onChange={(e) => onChangeFase(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-semibold"
              >
                <option value="EM_ESTUDO">EM_ESTUDO</option>
                <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
                <option value="PROVISORIO">PROVISORIO</option>
                {isAdmin && <option value="HOMOLOGADO">HOMOLOGADO (Exclusivo ADMIN)</option>}
              </select>
            </div>
          </div>

          {isTecnico && (
            <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
              <strong>Nota de Segregação (RBAC):</strong> Como <strong>TECNICO</strong>, você pode
              iniciar e conduzir o processo até a fase <strong>PROVISORIO</strong>. A mudança final
              para <strong>HOMOLOGADO</strong> será validada pelo <strong>ADMIN</strong>.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Data de Abertura
              </label>
              <Input
                type="date"
                value={dataAbertura}
                onChange={(e) => onChangeDataAbertura(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ato Normativo {fase === 'HOMOLOGADO' ? '*' : '(Decreto/Portaria)'}
              </label>
              <Input
                value={atoNormativo}
                onChange={(e) => onChangeAtoNormativo(e.target.value)}
                placeholder="Ex.: Decreto Estadual nº 39.812/2026"
                required={fase === 'HOMOLOGADO'}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Livro do Tombo {fase === 'HOMOLOGADO' ? '*' : ''}
              </label>
              <Input
                value={livroTombo}
                onChange={(e) => onChangeLivroTombo(e.target.value)}
                placeholder="Livro Histórico"
                required={fase === 'HOMOLOGADO'}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nº de Inscrição {fase === 'HOMOLOGADO' ? '*' : ''}
              </label>
              <Input
                value={numeroInscricao}
                onChange={(e) => onChangeNumeroInscricao(e.target.value)}
                placeholder="INS-MA-0090"
                required={fase === 'HOMOLOGADO'}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Folha</label>
              <Input
                value={folha}
                onChange={(e) => onChangeFolha(e.target.value)}
                placeholder="Fl. 14v"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Parecer Técnico / Delimitação da Poligonal de Entorno
            </label>
            <textarea
              value={observacao}
              onChange={(e) => onChangeObservacao(e.target.value)}
              className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Parecer técnico de instrução, fundamentação histórica/arquitetônica ou delimitação da poligonal..."
            />
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
          >
            <IconAdminWizard size={16} />
            <span>
              {salvando
                ? 'Registrando no Banco...'
                : fase === 'HOMOLOGADO'
                  ? 'Registrar e Homologar Tombamento (ADMIN)'
                  : 'Registrar Processo de Proteção'}
            </span>
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
            <IconCadeado size={14} />
            <span>Acesso Consultivo ({perfilAtivo})</span>
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900">
            Alterações Bloqueadas para este Perfil
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            De acordo com a arquitetura RBAC do SIP-MA, os perfis <strong>JURIDICO</strong>,{' '}
            <strong>CONSULTOR</strong> e <strong>LEITOR</strong> estão bloqueados de criar,
            editar ou remover processos de tombamento. Você pode consultar todos os autos,
            números de inscrição e atos normativos na coluna ao lado.
          </p>
        </div>
      )}
    </div>
  );
}
