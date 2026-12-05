import { FieldLabel, FormRequiredLegend } from '../../../components/forms/FieldLabel';
import { Input } from '../../../components/ui/Input';
import { FileUploadZone } from '../../../components/forms/FileUploadZone';
import {
  IconAdminVistorias,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';
import type { BemCulturalDTO, DocumentoDTO, VistoriaDTO } from '../../../types/dtos';

interface DocumentosUploadPanelProps {
  isAdmin: boolean;
  isTecnico: boolean;
  isConsultor: boolean;
  podeVerSigilo: boolean;
  bens: BemCulturalDTO[];
  vistorias: VistoriaDTO[];
  bemId: string;
  setBemId: (value: string) => void;
  vistoriaId: string;
  setVistoriaId: (value: string) => void;
  categoriasDisponiveis: Array<{ value: string; label: string }>;
  categoriaUpload: string;
  setCategoriaUpload: (value: string) => void;
  classificacaoUpload: string;
  setClassificacaoUpload: (value: string) => void;
  autoriaUpload: string;
  setAutoriaUpload: (value: string) => void;
  descricaoUpload: string;
  setDescricaoUpload: (value: string) => void;
  processoCnjUpload: string;
  setProcessoCnjUpload: (value: string) => void;
  rascunhoPeticaoUpload: boolean;
  setRascunhoPeticaoUpload: (value: boolean) => void;
  onUploadSuccess: (novoDoc: DocumentoDTO) => void;
}

export function DocumentosUploadPanel({
  isAdmin,
  isTecnico,
  isConsultor,
  podeVerSigilo,
  bens,
  vistorias,
  bemId,
  setBemId,
  vistoriaId,
  setVistoriaId,
  categoriasDisponiveis,
  categoriaUpload,
  setCategoriaUpload,
  classificacaoUpload,
  setClassificacaoUpload,
  autoriaUpload,
  setAutoriaUpload,
  descricaoUpload,
  setDescricaoUpload,
  processoCnjUpload,
  setProcessoCnjUpload,
  rascunhoPeticaoUpload,
  setRascunhoPeticaoUpload,
  onUploadSuccess,
}: DocumentosUploadPanelProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
      <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
        {isConsultor ? (
          <IconAdminVistorias size={18} className="text-[#0F2C3D]" />
        ) : (
          <IconEscudoOuvidoria size={18} className="text-emerald-800" />
        )}
        <span>
          {isConsultor ? 'Anexar Mídia de Vistoria' : 'Novo Upload Seguro'}
        </span>
      </h2>

      <FormRequiredLegend extraHint="Selecione ou arraste o arquivo ao final." />

      {isConsultor ? (
        <div>
          <FieldLabel
            label="Vistoria Técnica Vinculada"
            required
            className="mb-1 block text-xs font-bold text-slate-700"
          />
          <select
            value={vistoriaId}
            onChange={(e) => setVistoriaId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            {vistorias.length > 0 ? (
              vistorias.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.codigo} — {v.bemNome || 'Vistoria em Campo'}
                </option>
              ))
            ) : (
              <option value="vist-campo-2026-01">VIST-2026-01 — Vistoria de Campo Ativa</option>
            )}
          </select>
        </div>
      ) : (
        <div>
          <FieldLabel
            label="Bem Cultural Associado"
            optional
            className="mb-1 block text-xs font-bold text-slate-700"
          />
          <select
            value={bemId}
            onChange={(e) => setBemId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">Sem vínculo direto (Acervo Geral)</option>
            {bens.map((b) => (
              <option key={b.id} value={b.id}>
                {b.codigo} — {b.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <FieldLabel
            label="Categoria"
            required
            className="mb-1 block text-xs font-bold text-slate-700"
          />
          <select
            value={categoriaUpload}
            onChange={(e) => setCategoriaUpload(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
          >
            {categoriasDisponiveis.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel
            label="Classificação"
            required
            className="mb-1 block text-xs font-bold text-slate-700"
          />
          <select
            value={classificacaoUpload}
            onChange={(e) => setClassificacaoUpload(e.target.value)}
            disabled={isConsultor}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs disabled:bg-slate-100"
          >
            <option value="PUBLICA">Pública</option>
            <option value="INTERNA">Interna</option>
            {podeVerSigilo && <option value="RESTRITA">Acesso Restrito</option>}
            {podeVerSigilo && <option value="SIGILOSA">Segredo de Justiça</option>}
          </select>
        </div>
      </div>

      {(isTecnico || isAdmin) && (
        <div>
          <FieldLabel
            label="Autoria / Fonte Histórica"
            optional
            className="mb-1 block text-xs font-bold text-slate-700"
          />
          <Input
            value={autoriaUpload}
            onChange={(e) => setAutoriaUpload(e.target.value)}
            placeholder="Ex.: Foto tirada por Fulano, em 1980"
          />
        </div>
      )}

      {podeVerSigilo && (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
          <FieldLabel
            label="Processo Judicial CNJ"
            optional
            className="block text-[11px] font-bold text-amber-950"
          />
          <Input
            value={processoCnjUpload}
            onChange={(e) => setProcessoCnjUpload(e.target.value)}
            placeholder="0801234-55.2026.8.10.0001"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-amber-950">
            <input
              type="checkbox"
              checked={rascunhoPeticaoUpload}
              onChange={(e) => setRascunhoPeticaoUpload(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-amber-400"
            />
            <span>Anexo em fase de rascunho de petição</span>
          </label>
        </div>
      )}

      <div>
        <FieldLabel
          label="Descrição Técnica"
          optional
          className="mb-1 block text-xs font-bold text-slate-700"
        />
        <Input
          value={descricaoUpload}
          onChange={(e) => setDescricaoUpload(e.target.value)}
          placeholder="Breve descrição da evidência..."
        />
      </div>

      <div>
        <FieldLabel
          label="Arquivo Digital (PDF, Imagem, Áudio/Vídeo ou DWG)"
          required
          className="mb-1 block text-xs font-bold text-slate-700"
        />
        <FileUploadZone
        bemId={isConsultor ? undefined : bemId || undefined}
        vistoriaId={isConsultor ? vistoriaId : undefined}
        categoria={categoriaUpload}
        classificacao={classificacaoUpload}
        autoriaExterna={autoriaUpload || undefined}
        descricao={descricaoUpload || undefined}
        processoJudicialNumero={processoCnjUpload || undefined}
        rascunhoPeticao={rascunhoPeticaoUpload}
        permitirTamanhoIrrestrito={isAdmin}
        accept={isConsultor ? '.jpg,.jpeg,.png,.webp' : '.pdf,.png,.jpg,.jpeg,.mp4,.mp3,.wav,.dwg'}
        onUploadSuccess={onUploadSuccess}
      />
      </div>
    </div>
  );
}
