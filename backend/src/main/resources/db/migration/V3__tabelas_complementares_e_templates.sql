-- ============================================================
-- V3: Tabelas complementares (configuracao_administrativa, template_relatorio)
--     e alinhamento de schema JPA para validacao estrita do Flyway
-- ============================================================

CREATE TABLE IF NOT EXISTS configuracao_administrativa (
    id UUID PRIMARY KEY,
    chave VARCHAR(100) NOT NULL UNIQUE,
    valor TEXT NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS template_relatorio (
    id VARCHAR(64) PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    tipo_consulta VARCHAR(80) NOT NULL,
    filtros JSONB,
    oficial_admin BOOLEAN NOT NULL DEFAULT TRUE,
    criado_por_email VARCHAR(255),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE movimentacao_judicial
    ADD COLUMN IF NOT EXISTS processo_judicial_id UUID REFERENCES processo_judicial(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS data_movimentacao DATE,
    ADD COLUMN IF NOT EXISTS observacao TEXT;

ALTER TABLE movimentacao_judicial
    ALTER COLUMN processo_id DROP NOT NULL,
    ALTER COLUMN sequencia DROP NOT NULL,
    ALTER COLUMN titulo DROP NOT NULL;

ALTER TABLE municipio
    ALTER COLUMN codigo_ibge TYPE VARCHAR(7),
    ALTER COLUMN uf TYPE VARCHAR(2);
