-- ============================================================
-- MAKAL Searching (Hub do Conhecimento) - Schema PostgreSQL / Supabase
-- ============================================================

-- 1. Tabela de Usuários (para autenticação via banco, opcionalmente combinada com .env)
CREATE TABLE IF NOT EXISTS usuario (
    id_usuario SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'aluno' CHECK (role IN ('admin', 'aluno', 'professor')),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabela de Conteúdos / Matérias
CREATE TABLE IF NOT EXISTS conteudo (
    id_conteudo SERIAL PRIMARY KEY,
    nome_conteudo VARCHAR(150) NOT NULL UNIQUE
);

-- 3. Tabela de Vestibulares
CREATE TABLE IF NOT EXISTS vestibular (
    id_vest SERIAL PRIMARY KEY,
    nome_vest VARCHAR(120) NOT NULL,
    ano_prova INTEGER NOT NULL CHECK (ano_prova >= 1900 AND ano_prova <= 2100),
    CONSTRAINT uq_vestibular_nome_ano UNIQUE (nome_vest, ano_prova)
);

-- 4. Tabela de Perguntas / Questões
CREATE TABLE IF NOT EXISTS pergunta (
    id_pergunta SERIAL PRIMARY KEY,
    enunciado TEXT NOT NULL CHECK (char_length(trim(enunciado)) > 0),
    dificuldade VARCHAR(30) NOT NULL CHECK (dificuldade IN ('Fácil', 'Média', 'Difícil')),
    id_conteudo INTEGER REFERENCES conteudo(id_conteudo) ON DELETE SET NULL,
    id_vest INTEGER REFERENCES vestibular(id_vest) ON DELETE SET NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabela de Respostas / Comentários do Especialista
CREATE TABLE IF NOT EXISTS resposta (
    id_resposta SERIAL PRIMARY KEY,
    comentario TEXT NOT NULL CHECK (char_length(trim(comentario)) > 0),
    material_apoio TEXT,
    id_pergunta INTEGER NOT NULL REFERENCES pergunta(id_pergunta) ON DELETE CASCADE
);

-- 6. Tabela de Informações Adicionais (BNCC / ENEM)
CREATE TABLE IF NOT EXISTS infoad (
    id_infoad SERIAL PRIMARY KEY,
    bncc VARCHAR(100) NOT NULL,
    rel_enem TEXT,
    id_pergunta INTEGER NOT NULL REFERENCES pergunta(id_pergunta) ON DELETE CASCADE
);

-- ============================================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_pergunta_conteudo ON pergunta(id_conteudo);
CREATE INDEX IF NOT EXISTS idx_pergunta_vest ON pergunta(id_vest);
CREATE INDEX IF NOT EXISTS idx_resposta_pergunta ON resposta(id_pergunta);
CREATE INDEX IF NOT EXISTS idx_infoad_pergunta ON infoad(id_pergunta);
CREATE INDEX IF NOT EXISTS idx_vestibular_ano ON vestibular(ano_prova);