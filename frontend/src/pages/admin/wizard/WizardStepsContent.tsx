import type { ReactNode } from 'react';
import {
  ClassificacaoSeguranca,
  NaturezaBem,
  type StatusBemCultural,
} from '../../../types/dtos';
import { IconEscudoOuvidoria } from '../../../components/icons/SipmaIcons';
import type { CampoValor, DadosCadastro } from './wizardHelpers';

function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

interface WizardStepsContentProps {
  etapa: number;
  modoEdicao: boolean;
  isAdmin: boolean;
  codigo: string;
  nome: string;
  natureza: NaturezaBem;
  classificacao: ClassificacaoSeguranca;
  statusAtual: StatusBemCultural;
  organizacaoResponsavelId: string;
  resumoPublico: string;
  descricao: string;
  dados: DadosCadastro;
  publicarDiretoAdmin: boolean;
  justificativaContinuidade: string;
  onChangeCodigo: (val: string) => void;
  onChangeNome: (val: string) => void;
  onChangeNatureza: (val: NaturezaBem) => void;
  onChangeClassificacao: (val: ClassificacaoSeguranca) => void;
  onChangeOrganizacao: (val: string) => void;
  onChangeResumoPublico: (val: string) => void;
  onChangeDescricao: (val: string) => void;
  onAlterarDado: (campo: string, valor: CampoValor) => void;
  onLimparDados: () => void;
  onChangePublicarDiretoAdmin: (val: boolean) => void;
  onChangeJustificativaContinuidade: (val: string) => void;
}

export function WizardStepsContent(props: WizardStepsContentProps) {
  const {
    etapa,
    modoEdicao,
    isAdmin,
    codigo,
    nome,
    natureza,
    classificacao,
    statusAtual,
    organizacaoResponsavelId,
    resumoPublico,
    descricao,
    dados,
    publicarDiretoAdmin,
    justificativaContinuidade,
    onChangeCodigo,
    onChangeNome,
    onChangeNatureza,
    onChangeClassificacao,
    onChangeOrganizacao,
    onChangeResumoPublico,
    onChangeDescricao,
    onAlterarDado,
    onLimparDados,
    onChangePublicarDiretoAdmin,
    onChangeJustificativaContinuidade,
  } = props;

  const valor = (campo: string) => dados[campo] ?? '';
  const texto = (campo: string, placeholder?: string) => (
    <input
      className="w-full rounded border border-slate-300 px-3 py-2"
      value={String(valor(campo))}
      placeholder={placeholder}
      onChange={(event) => onAlterarDado(campo, event.target.value)}
    />
  );

  return (
    <>
      {etapa === 1 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Código identificador">
            <input
              required
              className="w-full rounded border px-3 py-2"
              placeholder="Ex: DEV-MAT-004"
              value={codigo}
              onChange={(event) => onChangeCodigo(event.target.value)}
            />
          </Campo>
          <Campo label="Natureza patrimonial">
            <select
              className="w-full rounded border bg-white px-3 py-2"
              value={natureza}
              onChange={(event) => {
                onChangeNatureza(event.target.value as NaturezaBem);
                if (!modoEdicao) onLimparDados();
              }}
            >
              <option value={NaturezaBem.MATERIAL_EDIFICADO}>Material edificado</option>
              <option value={NaturezaBem.IMATERIAL}>Imaterial</option>
              <option value={NaturezaBem.ARQUEOLOGICO}>Arqueológico</option>
            </select>
          </Campo>
          <Campo label="Nome do bem">
            <input
              required
              className="w-full rounded border px-3 py-2"
              value={nome}
              onChange={(event) => onChangeNome(event.target.value)}
            />
          </Campo>
          <Campo label="Organização responsável (UUID ou automático SECMA)">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Opcional (preenchido automaticamente pela SECMA se vazio)"
              value={organizacaoResponsavelId}
              onChange={(event) => onChangeOrganizacao(event.target.value)}
            />
          </Campo>
        </div>
      )}

      {etapa === 2 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Município">{texto('municipioId', 'São Luís / Alcântara ou UUID')}</Campo>
          <Campo label="Endereço">{texto('endereco', 'Rua, número e bairro')}</Campo>
          <Campo label="Latitude">{texto('latitude', 'Ex: -2.53073')}</Campo>
          <Campo label="Longitude">{texto('longitude', 'Ex: -44.30680')}</Campo>
        </div>
      )}

      {etapa === 3 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Tipo / tipologia">{texto('tipologiaArquitetonica')}</Campo>
          <Campo label="Uso atual">{texto('usoAtual')}</Campo>
          <Campo label="Período ou datação">{texto('periodo')}</Campo>
          <Campo label="Descrição construtiva">{texto('descricaoConstrutiva')}</Campo>
        </div>
      )}

      {etapa === 4 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Instrumento de proteção">{texto('instrumentoProtecao')}</Campo>
          <Campo label="Número do processo de tombamento">{texto('processoTombamento')}</Campo>
          <Campo label="Data de proteção">{texto('dataProtecao')}</Campo>
          <Campo label="Âmbito">{texto('ambitoProtecao')}</Campo>
        </div>
      )}

      {etapa === 5 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Situação fundiária">{texto('situacaoFundiaria')}</Campo>
          <Campo label="Proprietário / detentor">{texto('proprietarioDetentor')}</Campo>
          <Campo label="Processo judicial relacionado">{texto('processoJudicialId')}</Campo>
          <Campo label="Observação jurídica">{texto('observacaoJuridica')}</Campo>
        </div>
      )}

      {etapa === 6 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Estado de conservação">{texto('situacaoConservacao')}</Campo>
          <Campo label="Nível de risco">
            <select
              className="w-full rounded border bg-white px-3 py-2"
              value={String(valor('nivelRisco'))}
              onChange={(event) => onAlterarDado('nivelRisco', event.target.value)}
            >
              <option value="">Selecione</option>
              <option>BAIXO</option>
              <option>MEDIO</option>
              <option>ALTO</option>
              <option>CRITICO</option>
            </select>
          </Campo>
          <Campo label="Ameaças identificadas">{texto('ameacas')}</Campo>
          <Campo label="Medidas emergenciais">{texto('medidasEmergenciais')}</Campo>
        </div>
      )}

      {etapa === 7 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Última vistoria">{texto('ultimaVistoria')}</Campo>
          <Campo label="Próxima vistoria">{texto('proximaVistoria')}</Campo>
          <Campo label="Responsável técnico">{texto('responsavelVistoria')}</Campo>
          <Campo label="Resumo da vistoria">{texto('resumoVistoria')}</Campo>
        </div>
      )}

      {etapa === 8 && (
        <div className="grid gap-4">
          <Campo label="Imagens (URLs ou chaves de armazenamento)">{texto('imagens')}</Campo>
          <Campo label="Documentos relacionados">{texto('documentos')}</Campo>
        </div>
      )}

      {etapa === 9 && (
        <div className="space-y-4">
          <Campo label="Resumo público">
            <textarea
              rows={3}
              className="w-full rounded border px-3 py-2"
              value={resumoPublico}
              onChange={(event) => onChangeResumoPublico(event.target.value)}
            />
          </Campo>
          <Campo label="Descrição técnica">
            <textarea
              rows={4}
              className="w-full rounded border px-3 py-2"
              value={descricao}
              onChange={(event) => onChangeDescricao(event.target.value)}
            />
          </Campo>
          <Campo label="Observações e histórico">{texto('observacoesHistorico')}</Campo>
        </div>
      )}

      {etapa === 10 && (
        <div className="space-y-4">
          <Campo label="Classificação de segurança">
            <select
              className="w-full rounded border bg-white px-3 py-2"
              value={classificacao}
              onChange={(event) =>
                onChangeClassificacao(event.target.value as ClassificacaoSeguranca)
              }
            >
              <option value={ClassificacaoSeguranca.PUBLICA}>Pública</option>
              <option value={ClassificacaoSeguranca.INTERNA}>Interna</option>
              <option value={ClassificacaoSeguranca.RESTRITA}>Restrita</option>
              <option value={ClassificacaoSeguranca.SIGILOSA}>Sigilosa</option>
            </select>
          </Campo>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p>
              <strong>{codigo}</strong> — {nome}
            </p>
            <p>
              Natureza: {natureza} · Status:{' '}
              <strong>{publicarDiretoAdmin && isAdmin ? 'PUBLICADO' : statusAtual}</strong>
            </p>
            <p className="mt-2 break-words text-xs text-slate-600">
              Dados complementares (JSONB): {JSON.stringify(dados)}
            </p>
          </div>

          {isAdmin && (
            <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/80 p-4">
              <div className="flex items-start gap-2.5">
                <input
                  id="chk-admin-publicar-direto"
                  type="checkbox"
                  checked={publicarDiretoAdmin}
                  onChange={(e) => onChangePublicarDiretoAdmin(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-amber-400 text-emerald-800 focus:ring-emerald-700"
                />
                <label
                  htmlFor="chk-admin-publicar-direto"
                  className="cursor-pointer text-xs font-semibold text-amber-950"
                >
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-900">
                    <IconEscudoOuvidoria size={15} />
                    <span>
                      Privilégio de Supervisão do ADMIN: Assumir Rascunho e Publicar Bem Cultural
                    </span>
                  </span>
                  <span className="mt-0.5 block">
                    Se o Técnico (Perito) autor entrou em licença médica ou afastamento, marque
                    esta opção para assumir o rascunho, contornar o bloqueio de segregação de
                    funções (continuidade do serviço público) e publicar imediatamente o bem
                    cultural.
                  </span>
                </label>
              </div>

              {publicarDiretoAdmin && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-amber-900">
                    Justificativa Administrativa para a Trilha de Auditoria:
                  </label>
                  <input
                    type="text"
                    required
                    value={justificativaContinuidade}
                    onChange={(e) => onChangeJustificativaContinuidade(e.target.value)}
                    className="w-full rounded border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

