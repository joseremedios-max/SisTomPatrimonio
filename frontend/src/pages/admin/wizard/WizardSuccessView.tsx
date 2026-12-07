import { Link } from 'react-router-dom';

interface WizardSuccessViewProps {
  modoEdicao: boolean;
  codigo: string;
  mensagemSucesso: string | null;
  onReiniciar: () => void;
}

export function WizardSuccessView({
  modoEdicao,
  codigo,
  mensagemSucesso,
  onReiniciar,
}: WizardSuccessViewProps) {
  return (
    <div className="space-y-3 rounded border border-green-200 bg-green-50 p-6 text-center">
      <h2 className="text-lg font-bold text-green-800">
        {modoEdicao ? 'Cadastro atualizado com sucesso' : 'Bem cultural cadastrado com sucesso'}
      </h2>
      <p className="text-sm text-green-700">
        {mensagemSucesso || `O registro ${codigo} foi salvo como rascunho.`}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/admin/bens"
          className="rounded bg-[#154348] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Voltar para o Acervo Cultural
        </Link>
        {!modoEdicao && (
          <button
            type="button"
            onClick={onReiniciar}
            className="rounded bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
          >
            Cadastrar novo bem
          </button>
        )}
      </div>
    </div>
  );
}

