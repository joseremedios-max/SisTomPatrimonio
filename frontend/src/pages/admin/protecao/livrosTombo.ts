export const LIVROS_TOMBO_MATERIAIS = [
  'Livro do Tombo Arqueológico, Etnográfico e Paisagístico',
  'Livro do Tombo Histórico',
  'Livro do Tombo das Belas Artes',
  'Livro do Tombo das Artes Aplicadas',
] as const;

export const LIVROS_REGISTRO_IMATERIAIS = [
  'Livro de Registro dos Saberes',
  'Livro de Registro das Celebrações',
  'Livro de Registro das Formas de Expressão',
  'Livro de Registro dos Lugares',
] as const;

export const TODOS_LIVROS_OFICIAIS = [
  ...LIVROS_TOMBO_MATERIAIS,
  ...LIVROS_REGISTRO_IMATERIAIS,
] as const;

export const ESFERAS_PROTECAO_PUBLICA = [
  'Federal (IPHAN)',
  'Estadual (SECMA)',
  'Patrimônio Mundial UNESCO · Federal (IPHAN) · Estadual (SECMA)',
  'Municipal',
] as const;

