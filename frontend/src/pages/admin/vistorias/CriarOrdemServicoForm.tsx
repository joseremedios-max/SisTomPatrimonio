import React, { useEffect, useState, type FormEvent } from 'react';
import { FieldLabel, FormRequiredLegend } from '../../../components/forms/FieldLabel';
import { IconAdminRisco, IconAdminVistorias } from '../../../components/icons/SipmaIcons';
import type {
  BemCulturalDTO,
  ResponsavelVistoriaDTO,
  VistoriaDTO,
} from '../../../types/dtos';
import type { FiltroNivelRisco, ModoCriacaoAdmin, NivelRisco } from './vistoriasTypes';

interface CriarOrdemServicoFormProps {
  isAdmin: boolean;
  usuarioId?: string;
  bens: BemCulturalDTO[];
  responsaveis: ResponsavelVistoriaDTO[];
  filtroNivelRisco: FiltroNivelRisco;
  onChangeFiltroNivelRisco: (nivel: FiltroNivelRisco) => void;
  bemPreSelecionadoId?: string;
  origemAlertaInicial?: string;
  nivelInicial?: string;
  resumoAlertaInicial?: string;
  agendarVistoria: (dados: Partial<VistoriaDTO>) => Promise<VistoriaDTO>;
  onEmergenciaCriada: (vistoriaId: string) => void;
  onMensagemOperacao: (mensagem: string | null) => void;
  onErroValidacao: (erro: string | null) => void;
}

export const CriarOrdemServicoForm: React.FC<CriarOrdemServicoFormProps> = ({
  isAdmin,
  usuarioId,
  bens,
  responsaveis,
  filtroNivelRisco,
  onChangeFiltroNivelRisco,
  bemPreSelecionadoId,
  origemAlertaInicial,
  nivelInicial,
  resumoAlertaInicial,
  agendarVistoria,
  onEmergenciaCriada,
  onMensagemOperacao,
  onErroValidacao,
}) => {
  const [modoCriacaoAdmin, setModoCriacaoAdmin] = useState<ModoCriacaoAdmin>('ORDEM_SERVICO');
  const [novoCodigo, setNovoCodigo] = useState('');
  const [novoBemId, setNovoBemId] = useState('');
  const [novoNivelRisco, setNovoNivelRisco] = useState<NivelRisco>('MEDIO');
  const [novoResponsavelId, setNovoResponsavelId] = useState('');
  const [resumoEmergencia, setResumoEmergencia] = useState('');
  const [recomendacaoEmergencia, setRecomendacaoEmergencia] = useState('');
  const [patologiaEmergenciaTipo, setPatologiaEmergenciaTipo] = useState('');

  useEffect(() => {
    if (bemPreSelecionadoId && bens.some((b) => b.id === bemPreSelecionadoId)) {
      setNovoBemId(bemPreSelecionadoId);
      setNovoCodigo((prev) =>
        prev
          ? prev
          : `VIST-${origemAlertaInicial === 'OUVIDORIA' ? 'OUV' : 'ALT'}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`
      );
      if (nivelInicial && ['BAIXO', 'MEDIO', 'ALTO', 'CRITICO'].includes(nivelInicial)) {
        setNovoNivelRisco(nivelInicial as NivelRisco);
      }
      if (resumoAlertaInicial) {
        setResumoEmergencia((prev) => prev || resumoAlertaInicial);
      }
      return;
    }
    if (!novoBemId && bens.length > 0 && bens[0].id) {
      setNovoBemId(bens[0].id);
    }
  }, [bens, novoBemId, bemPreSelecionadoId, origemAlertaInicial, nivelInicial, resumoAlertaInicial]);

  const handleMudarNivelRiscoPreliminar = (valor: string) => {
    if (valor === 'TODOS') {
      onChangeFiltroNivelRisco('TODOS');
      return;
    }
    const nivel = valor as NivelRisco;
    setNovoNivelRisco(nivel);
    onChangeFiltroNivelRisco(nivel);
  };

  // CRIAR: Agendamento com Delegação (Ordem de Serviço) OU Laudo de Emergência Direto pelo ADMIN
  const handleCriarVistoriaOuEmergencia = async (event: FormEvent) => {
    event.preventDefault();
    onErroValidacao(null);
    if (!novoCodigo.trim() || !novoBemId) {
      onErroValidacao('Informe o Código da Vistoria e selecione o Bem Cultural.');
      return;
    }

    const ehEmergencia = isAdmin && modoCriacaoAdmin === 'LAUDO_EMERGENCIA';
    if (ehEmergencia && (!resumoEmergencia.trim() || !recomendacaoEmergencia.trim())) {
      onErroValidacao(
        'Para emitir um Laudo de Emergência diretamente no painel, preencha o Resumo da Ocorrência e a Recomendação Técnica Imediata.',
      );
      return;
    }

    try {
      const criada = await agendarVistoria({
        codigo: novoCodigo.trim(),
        bemId: novoBemId,
        responsavelId: novoResponsavelId || usuarioId,
        nivelRisco: novoNivelRisco,
        situacaoConservacao: ehEmergencia ? 'PRECARIO' : 'REGULAR',
        agendadaEm: new Date().toISOString(),
        emergencia: ehEmergencia,
        resumo: ehEmergencia ? resumoEmergencia.trim() : resumoAlertaInicial?.trim() || undefined,
        recomendacao: ehEmergencia ? recomendacaoEmergencia.trim() : undefined,
        patologias:
          ehEmergencia && patologiaEmergenciaTipo.trim()
            ? {
                emergenciaOuvidoria: true,
                itens: [
                  {
                    tipo: patologiaEmergenciaTipo.trim(),
                    severidade: 'CRITICA',
                    descricao: resumoEmergencia.trim(),
                  },
                ],
              }
            : undefined,
      });

      setNovoCodigo('');
      setResumoEmergencia('');
      setRecomendacaoEmergencia('');
      setPatologiaEmergenciaTipo('');

      if (ehEmergencia && criada?.id) {
        onEmergenciaCriada(criada.id);
        onMensagemOperacao(
          `Laudo de Emergência "${criada.codigo}" emitido e registrado diretamente pelo ADMIN com sucesso!`,
        );
      } else {
        onMensagemOperacao(
          `Ordem de Serviço / Vistoria "${criada.codigo}" agendada e delegada com sucesso!`,
        );
      }
    } catch (err) {
      onErroValidacao((err as Error).message);
    }
  };

  return (
    <form
      onSubmit={handleCriarVistoriaOuEmergencia}
      className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            1. Criar Ordem de Serviço (Agendamento e Delegação) / Laudo de Emergência
          </h2>
          {bemPreSelecionadoId && resumoAlertaInicial && (
            <p className="mt-1 text-xs font-semibold text-amber-800">
              Pré-preenchido via {origemAlertaInicial || 'Alerta de Conservação'}: {resumoAlertaInicial}
            </p>
          )}
          {filtroNivelRisco !== 'TODOS' && (
            <span className="text-xs text-blue-700 font-medium">
              Filtro ativo na listagem abaixo: Risco <strong>{filtroNivelRisco}</strong>
            </span>
          )}
        </div>

        {isAdmin && (
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setModoCriacaoAdmin('ORDEM_SERVICO')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition ${
                modoCriacaoAdmin === 'ORDEM_SERVICO'
                  ? 'bg-[#0F2C3D] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <IconAdminVistorias size={14} />
              <span>Agendar e Delegar Equipe</span>
            </button>
            <button
              type="button"
              data-testid="btn-modo-laudo-emergencia"
              onClick={() => setModoCriacaoAdmin('LAUDO_EMERGENCIA')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition ${
                modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
                  ? 'bg-red-700 text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <IconAdminRisco size={14} />
              <span>Emitir Laudo de Emergência (Ouvidoria / ADMIN)</span>
            </button>
          </div>
        )}
      </div>

      <FormRequiredLegend />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <FieldLabel
            label="Código da Vistoria / O.S."
            required
            className="block text-xs font-semibold text-gray-700 mb-1"
          />
          <input
            type="text"
            required
            placeholder={
              modoCriacaoAdmin === 'LAUDO_EMERGENCIA' ? 'Ex: EMG-2026-009' : 'Ex: VIS-2026-005'
            }
            value={novoCodigo}
            onChange={(e) => setNovoCodigo(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          />
        </div>
        <div>
          <FieldLabel
            label="Bem Cultural"
            required
            className="block text-xs font-semibold text-gray-700 mb-1"
          />
          <select
            required
            value={novoBemId}
            onChange={(e) => setNovoBemId(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
          >
            {bens.map((b) => (
              <option key={b.id} value={b.id}>
                {b.codigo} — {b.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel
            htmlFor="select-responsavel-delegado"
            label="Delegar Responsável"
            optional
            className="block text-xs font-semibold text-gray-700 mb-1"
          />
          <select
            id="select-responsavel-delegado"
            value={novoResponsavelId}
            onChange={(e) => setNovoResponsavelId(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
          >
            <option value="">
              {modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
                ? 'Próprio Coordenador ADMIN (Emergência)'
                : 'Selecionar Perito ou Consultor...'}
            </option>
            {responsaveis.map((r) => (
              <option key={r.id} value={r.id}>
                [{r.perfil}] {r.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel
            htmlFor="select-nivel-risco-preliminar"
            label="Nível de Risco Preliminar"
            required
            className="block text-xs font-semibold text-gray-700 mb-1"
          />
          <select
            id="select-nivel-risco-preliminar"
            data-testid="select-nivel-risco-preliminar"
            value={filtroNivelRisco === 'TODOS' ? novoNivelRisco : filtroNivelRisco}
            onChange={(e) => handleMudarNivelRiscoPreliminar(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm bg-white font-medium"
          >
            <option value="BAIXO">BAIXO</option>
            <option value="MEDIO">MÉDIO</option>
            <option value="ALTO">ALTO</option>
            <option value="CRITICO">CRÍTICO</option>
          </select>
        </div>
        <button
          type="submit"
          className={`px-4 py-2 text-white text-xs font-bold rounded transition ${
            modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
              ? 'bg-red-700 hover:bg-red-800'
              : 'bg-emerald-800 hover:bg-emerald-900'
          }`}
        >
          {modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
            ? '🚨 Emitir Laudo de Emergência'
            : '+ Agendar e Delegar Vistoria'}
        </button>
      </div>

      {/* Campos extras quando o ADMIN seleciona "Emitir Laudo de Emergência (Ouvidoria)" */}
      {isAdmin && modoCriacaoAdmin === 'LAUDO_EMERGENCIA' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-red-100 bg-red-50/40 p-3 rounded-lg">
          <div>
            <FieldLabel
              label="Patologia / Ocorrência Grave"
              optional
              className="block text-xs font-bold text-red-900 mb-1"
            />
            <input
              type="text"
              placeholder="Ex: Risco iminente de desabamento de beiral"
              value={patologiaEmergenciaTipo}
              onChange={(e) => setPatologiaEmergenciaTipo(e.target.value)}
              className="w-full p-2 border border-red-300 rounded text-xs bg-white"
            />
          </div>
          <div>
            <FieldLabel
              label="Resumo da Denúncia / Evidências Recebidas"
              required
              className="block text-xs font-bold text-red-900 mb-1"
            />
            <input
              type="text"
              required
              placeholder="Descreva a denúncia grave recebida da Ouvidoria Cidadã..."
              value={resumoEmergencia}
              onChange={(e) => setResumoEmergencia(e.target.value)}
              className="w-full p-2 border border-red-300 rounded text-xs bg-white"
            />
          </div>
          <div>
            <FieldLabel
              label="Medida Emergencial Determinada pelo ADMIN"
              required
              className="block text-xs font-bold text-red-900 mb-1"
            />
            <input
              type="text"
              required
              placeholder="Ex: Isolamento imediato da calçada e escoramento..."
              value={recomendacaoEmergencia}
              onChange={(e) => setRecomendacaoEmergencia(e.target.value)}
              className="w-full p-2 border border-red-300 rounded text-xs bg-white"
            />
          </div>
        </div>
      )}
    </form>
  );
};
