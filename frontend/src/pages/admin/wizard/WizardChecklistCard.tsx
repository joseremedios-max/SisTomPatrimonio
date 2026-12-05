import type { DadosCadastro } from './wizardHelpers';

interface WizardChecklistCardProps {
  codigo: string;
  nome: string;
  natureza: string;
  resumoPublico: string;
  descricao: string;
  dados: DadosCadastro;
}

interface ItemChecklist {
  rotulo: string;
  preenchido: boolean;
}

/** Exibe o checklist de campos obrigatórios vs. recomendados para o Portal Público na Etapa 10. */
export function WizardChecklistCard({
  codigo,
  nome,
  natureza,
  resumoPublico,
  descricao,
  dados,
}: WizardChecklistCardProps) {
  const temTexto = (val: unknown) => typeof val === 'string' && val.trim().length > 0;

  const obrigatorios: ItemChecklist[] = [
    { rotulo: 'Código identificador', preenchido: temTexto(codigo) },
    { rotulo: 'Natureza patrimonial', preenchido: temTexto(natureza) },
    { rotulo: 'Nome do bem cultural', preenchido: temTexto(nome) },
  ];

  const temLocalizacao =
    temTexto(dados.municipioId) || (temTexto(dados.latitude) && temTexto(dados.longitude));

  const recomendadosPortal: ItemChecklist[] = [
    { rotulo: 'Município ou Coordenadas GPS', preenchido: temLocalizacao },
    { rotulo: 'Tipologia patrimonial', preenchido: temTexto(dados.tipologia) },
    { rotulo: 'Período histórico', preenchido: temTexto(dados.periodoHistorico) },
    {
      rotulo: 'Esfera e Livro do Tombo / Registro',
      preenchido: temTexto(dados.esferaProtecao) && temTexto(dados.livroTombo),
    },
    { rotulo: 'Resumo público curto', preenchido: temTexto(resumoPublico) },
    { rotulo: 'História e contexto completo', preenchido: temTexto(descricao) },
    { rotulo: 'Significância cultural', preenchido: temTexto(dados.significanciaCultural) },
  ];

  const faltamObrigatorios = obrigatorios.filter((i) => !i.preenchido).length;
  const preenchidosPortal = recomendadosPortal.filter((i) => i.preenchido).length;

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 md:grid-cols-2">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Obrigatórios para salvar ({obrigatorios.length - faltamObrigatorios}/{obrigatorios.length})
        </h3>
        <ul className="mt-2 space-y-1.5 text-xs">
          {obrigatorios.map((item) => (
            <li key={item.rotulo} className="flex items-center gap-2">
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                  item.preenchido
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {item.preenchido ? '✓' : '!'}
              </span>
              <span className={item.preenchido ? 'text-slate-700' : 'font-semibold text-red-700'}>
                {item.rotulo}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-sky-900">
          Recomendados para a Ficha Pública ({preenchidosPortal}/{recomendadosPortal.length})
        </h3>
        <ul className="mt-2 space-y-1.5 text-xs">
          {recomendadosPortal.map((item) => (
            <li key={item.rotulo} className="flex items-center gap-2">
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                  item.preenchido
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.preenchido ? '✓' : '·'}
              </span>
              <span className={item.preenchido ? 'text-slate-700' : 'text-amber-900'}>
                {item.rotulo}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

