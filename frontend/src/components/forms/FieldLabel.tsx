import type { ReactNode } from 'react';

interface FieldLabelProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  publicBadge?: boolean;
  className?: string;
}

/** Rótulo padrão de formulário técnico com sinalização consistente de obrigatoriedade. */
export function FieldLabel({
  label,
  htmlFor,
  required = false,
  optional = false,
  publicBadge = false,
  className = 'mb-1 block text-xs font-semibold text-slate-700',
}: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className={className}>
      <span>{label}</span>
      {required && (
        <span className="ml-0.5 font-bold text-red-600" title="Campo obrigatório">
          *
        </span>
      )}
      {!required && optional && (
        <span className="ml-1.5 font-normal text-slate-500">(opcional)</span>
      )}
      {publicBadge && (
        <span
          className="ml-1.5 inline-block rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-900"
          title="Exibido na Ficha Pública do cidadão"
        >
          Portal Público
        </span>
      )}
    </label>
  );
}

/** Legenda discreta exibida no topo dos formulários técnicos do SIP-MA. */
export function FormRequiredLegend({
  extraHint,
  children,
}: {
  extraHint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
      <p>
        <span className="font-bold text-red-600">*</span>{' '}
        <strong>Campos obrigatórios</strong> · Campos sem asterisco são complementares ou opcionais nesta etapa.
        {extraHint ? ` ${extraHint}` : ''}
      </p>
      {children}
    </div>
  );
}

