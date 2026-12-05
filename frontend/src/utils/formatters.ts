export const formatarData = (value: string) => new Intl.DateTimeFormat('pt-BR').format(new Date(value));
export const formatarMoeda = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const ROTULOS_NATUREZA: Record<string, string> = {
  MATERIAL_EDIFICADO: 'Material Edificado',
  IMATERIAL: 'Patrimônio Imaterial',
  ARQUEOLOGICO: 'Patrimônio Arqueológico',
};

const ROTULOS_STATUS_BEM: Record<string, string> = {
  PUBLICADO: 'Publicado',
  EM_PREENCHIMENTO: 'Em preenchimento',
  RASCUNHO: 'Rascunho',
  EM_REVISAO: 'Em revisão',
  TOMBADO: 'Tombado',
  EXCLUIDO_ADMINISTRATIVAMENTE: 'Excluído',
  INATIVO: 'Inativo',
  ARQUIVADO: 'Arquivado',
};

const ROTULOS_PERFIL: Record<string, string> = {
  ADMIN: 'Administrador Geral',
  TECNICO: 'Técnico (IPHAN/SECMA)',
  JURIDICO: 'Procuradoria / Jurídico',
  CONSULTOR: 'Consultor de Campo',
  LEITOR: 'Consulta Interna',
};

export const formatarNatureza = (natureza?: string): string =>
  (natureza && ROTULOS_NATUREZA[natureza]) || natureza || 'Não informada';

export const formatarStatusBem = (status?: string): string =>
  (status && ROTULOS_STATUS_BEM[status]) || status || 'Rascunho';

export const formatarPerfil = (perfil?: string): string =>
  (perfil && ROTULOS_PERFIL[perfil]) || perfil || 'Visitante';
