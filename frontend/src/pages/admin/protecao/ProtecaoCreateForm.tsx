import type { FormEvent } from 'react';
import { FieldLabel, FormRequiredLegend } from '../../../components/forms/FieldLabel';
import { Input } from '../../../components/ui/Input';
import {
  IconAdminTombamento,
  IconAdminWizard,
  IconCadeado,
} from '../../../components/icons/SipmaIcons';
import {
  LIVROS_REGISTRO_IMATERIAIS,
  LIVROS_TOMBO_MATERIAIS,
  TODOS_LIVROS_OFICIAIS,
} from './livrosTombo';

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

          <FormRequiredLegend extraHint="Livro, Inscrição e Ato Normativo passam a ser obrigatórios na fase HOMOLOGADO." />

          <div>
            <FieldLabel label="Número do Processo Administrativo" required />
            <Input
              value={numeroProcesso}
              onChange={(e) => onChangeNumeroProcesso(e.target.value)}
              placeholder="Ex.: PROC-TOMB-2026/00310-SECMA"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <FieldLabel label="Esfera" required />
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
              <FieldLabel label="Tipo de Proteção" required />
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
              <FieldLabel label="Fase Inicial" required />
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
              <FieldLabel label="Data de Abertura" optional />
              <Input
                type="date"
                value={dataAbertura}
                onChange={(e) => onChangeDataAbertura(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel
                label={fase === 'HOMOLOGADO' ? 'Ato Normativo' : 'Ato Normativo (Decreto/Portaria)'}
                required={fase === 'HOMOLOGADO'}
                optional={fase !== 'HOMOLOGADO'}
              />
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
              <FieldLabel
                label="Livro do Tombo / Registro"
                required={fase === 'HOMOLOGADO'}
                optional={fase !== 'HOMOLOGADO'}
              />
              <select
                value={livroTombo}
                onChange={(e) => onChangeLivroTombo(e.target.value)}
                required={fase === 'HOMOLOGADO'}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-medium text-slate-800"
              >
                <option value="">Selecione o Livro...</option>
                <optgroup label="Livros do Tombo (Decreto-Lei nº 25/1937)">
                  {LIVROS_TOMBO_MATERIAIS.map((livro) => (
                    <option key={livro} value={livro}>
                      {livro}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Livros de Registro Imaterial (Decreto nº 3.551/2000)">
                  {LIVROS_REGISTRO_IMATERIAIS.map((livro) => (
                    <option key={livro} value={livro}>
                      {livro}
                    </option>
                  ))}
                </optgroup>
                {livroTombo && !TODOS_LIVROS_OFICIAIS.includes(livroTombo as never) && (
                  <option value={livroTombo}>{livroTombo}</option>
                )}
              </select>
            </div>
            <div>
              <FieldLabel
                label="Nº de Inscrição"
                required={fase === 'HOMOLOGADO'}
                optional={fase !== 'HOMOLOGADO'}
              />
              <Input
                value={numeroInscricao}
                onChange={(e) => onChangeNumeroInscricao(e.target.value)}
                placeholder="INS-MA-0090"
                required={fase === 'HOMOLOGADO'}
              />
            </div>
            <div>
              <FieldLabel label="Folha" optional />
              <Input
                value={folha}
                onChange={(e) => onChangeFolha(e.target.value)}
                placeholder="Fl. 14v"
              />
            </div>
          </div>

          <div>
            <FieldLabel label="Parecer Técnico / Delimitação da Poligonal de Entorno" optional />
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
