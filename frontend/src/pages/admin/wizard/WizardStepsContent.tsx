import type { ReactNode } from 'react';
import {
  ClassificacaoSeguranca,
  NaturezaBem,
  type StatusBemCultural,
} from '../../../types/dtos';
import { FieldLabel, FormRequiredLegend } from '../../../components/forms/FieldLabel';
import { IconEscudoOuvidoria } from '../../../components/icons/SipmaIcons';
import {
  ESFERAS_PROTECAO_PUBLICA,
  LIVROS_REGISTRO_IMATERIAIS,
  LIVROS_TOMBO_MATERIAIS,
} from '../protecao/livrosTombo';
import { WizardChecklistCard } from './WizardChecklistCard';
import type { CampoValor, DadosCadastro } from './wizardHelpers';

interface CampoProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  publicBadge?: boolean;
  children: ReactNode;
}

function Campo({ label, required, optional, publicBadge, children }: CampoProps) {
  return (
    <div className="block">
      <FieldLabel
        label={label}
        required={required}
        optional={optional}
        publicBadge={publicBadge}
        className="mb-1 block text-sm font-medium text-slate-700"
      />
      {children}
    </div>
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
    <div className="space-y-4">
      <FormRequiredLegend extraHint='O selo "Portal Público" indica campos exibidos ao cidadão na ficha pública.' />

      {etapa === 1 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Código identificador" required>
            <input
              required
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Ex: DEV-MAT-004"
              value={codigo}
              onChange={(event) => onChangeCodigo(event.target.value)}
            />
          </Campo>
          <Campo label="Natureza patrimonial" required>
            <select
              required
              className="w-full rounded border border-slate-300 bg-white px-3 py-2"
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
          <Campo label="Nome do bem" required>
            <input
              required
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={nome}
              onChange={(event) => onChangeNome(event.target.value)}
            />
          </Campo>
          <Campo label="Organização responsável (UUID ou automático SECMA)" optional>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Preenchido automaticamente pela SECMA se vazio"
              value={organizacaoResponsavelId}
              onChange={(event) => onChangeOrganizacao(event.target.value)}
            />
          </Campo>
        </div>
      )}

      {etapa === 2 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Município" publicBadge>
            {texto('municipioId', 'São Luís / Alcântara ou UUID')}
          </Campo>
          <Campo label="Endereço" optional>
            {texto('endereco', 'Rua, número e bairro')}
          </Campo>
          <Campo label="Latitude" publicBadge>
            {texto('latitude', 'Ex: -2.53073')}
          </Campo>
          <Campo label="Longitude" publicBadge>
            {texto('longitude', 'Ex: -44.30680')}
          </Campo>
        </div>
      )}

      {etapa === 3 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Tipologia patrimonial (Ex.: Sobrado Colonial / Sambaqui)" publicBadge>
            {texto('tipologia', 'Ex.: Conjunto Urbano Azulejado / Sambaqui Estuarino')}
          </Campo>
          <Campo label="Uso atual" optional>
            {texto('usoAtual', 'Ex.: Cultural, Residencial ou Preservação')}
          </Campo>
          <Campo label="Período histórico ou datação" publicBadge>
            {texto('periodoHistorico', 'Ex.: Séculos XVIII e XIX / Pré-Colonial')}
          </Campo>
          <Campo label="Descrição construtiva / características" optional>
            {texto('descricaoConstrutiva')}
          </Campo>
        </div>
      )}

      {etapa === 4 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Campo label="Esfera de proteção" publicBadge>
            <select
              className="w-full rounded border border-slate-300 bg-white px-3 py-2"
              value={String(valor('esferaProtecao'))}
              onChange={(event) => onAlterarDado('esferaProtecao', event.target.value)}
            >
              <option value="">Selecione a esfera</option>
              {ESFERAS_PROTECAO_PUBLICA.map((esp) => (
                <option key={esp} value={esp}>
                  {esp}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Livro do Tombo / Registro IPHAN" publicBadge>
            <select
              className="w-full rounded border border-slate-300 bg-white px-3 py-2"
              value={String(valor('livroTombo'))}
              onChange={(event) => onAlterarDado('livroTombo', event.target.value)}
            >
              <option value="">Selecione o Livro oficial</option>
              {natureza === NaturezaBem.IMATERIAL
                ? LIVROS_REGISTRO_IMATERIAIS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))
                : LIVROS_TOMBO_MATERIAIS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
            </select>
          </Campo>
          <Campo label="Instrumento legal / Portaria" publicBadge>
            {texto('instrumentoProtecao', 'Ex.: Decreto-Lei nº 25/1937')}
          </Campo>
          <Campo label="Número do processo de tombamento" optional>
            {texto('processoTombamento', 'Ex.: PROC-SECMA-2026/001')}
          </Campo>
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
          <Campo label="Resumo público curto (cartões do portal)" publicBadge>
            <textarea
              rows={2}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Síntese de 1 a 2 linhas para exibição nos cartões públicos"
              value={resumoPublico}
              onChange={(event) => onChangeResumoPublico(event.target.value)}
            />
          </Campo>
          <Campo label="História e contexto completo" publicBadge>
            <textarea
              rows={5}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Descreva a história, formação, arquitetura ou contexto cultural deste bem. Separe parágrafos com linha em branco."
              value={descricao}
              onChange={(event) => onChangeDescricao(event.target.value)}
            />
          </Campo>
          <Campo label="Significância cultural (por que este bem é Patrimônio)" publicBadge>
            <textarea
              rows={3}
              className="w-full rounded border border-slate-300 px-3 py-2"
              placeholder="Explique o valor histórico, artístico, etnográfico ou científico que justifica a proteção"
              value={String(valor('significanciaCultural'))}
              onChange={(event) => onAlterarDado('significanciaCultural', event.target.value)}
            />
          </Campo>
        </div>
      )}

      {etapa === 10 && (
        <div className="space-y-4">
          <Campo label="Classificação de segurança" required>
            <select
              className="w-full rounded border border-slate-300 bg-white px-3 py-2"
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

          <WizardChecklistCard
            codigo={codigo}
            nome={nome}
            natureza={natureza}
            resumoPublico={resumoPublico}
            descricao={descricao}
            dados={dados}
          />

          <div className="rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p>
              <strong>{codigo || '(Sem código)'}</strong> — {nome || '(Sem nome)'}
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
                  <FieldLabel
                    label="Justificativa Administrativa para a Trilha de Auditoria"
                    required
                    className="mb-1 block text-xs font-bold text-amber-900"
                  />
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
    </div>
  );
}

