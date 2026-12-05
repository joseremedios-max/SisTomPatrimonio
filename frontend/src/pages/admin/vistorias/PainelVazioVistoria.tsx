import React from 'react';
import {
  IconAdminDocumentos,
  IconAdminVistorias,
  IconEditar,
  IconLixeira,
} from '../../../components/icons/SipmaIcons';

export const PainelVazioVistoria: React.FC = () => {
  return (
    <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center text-gray-500 text-sm h-full min-h-[280px]">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm">
        <IconAdminVistorias size={22} />
      </span>
      <p className="font-semibold text-gray-700">Nenhuma vistoria selecionada no momento</p>
      <p className="text-xs text-gray-500 mt-1.5 max-w-md leading-relaxed">
        Selecione uma vistoria na lista ao lado para{' '}
        <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
          “<IconAdminDocumentos size={13} className="text-emerald-700" />
          <span>Visualizar Laudo</span>”
        </strong>
        ,{' '}
        <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
          “<IconEditar size={13} className="text-amber-700" />
          <span>Preencher / Revisar Laudo</span>”
        </strong>{' '}
        ou{' '}
        <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
          “<IconLixeira size={13} className="text-red-700" />
          <span>Remover</span>”
        </strong>{' '}
        com registro em auditoria.
      </p>
    </div>
  );
};
