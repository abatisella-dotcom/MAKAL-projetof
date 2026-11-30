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

-- ============================================================
-- VIEWS UTILIZADAS PELA API
-- ============================================================
CREATE OR REPLACE VIEW viewcompleta AS
SELECT
    p.id_pergunta,
    p.enunciado,
    p.dificuldade,
    p.id_conteudo,
    c.nome_conteudo,
    p.id_vest,
    v.nome_vest,
    v.ano_prova,
    r.id_resposta,
    r.comentario,
    r.material_apoio,
    i.id_infoad,
    i.bncc,
    i.rel_enem
FROM pergunta p
LEFT JOIN conteudo c ON p.id_conteudo = c.id_conteudo
LEFT JOIN vestibular v ON p.id_vest = v.id_vest
LEFT JOIN resposta r ON p.id_pergunta = r.id_pergunta
LEFT JOIN infoad i ON p.id_pergunta = i.id_pergunta
ORDER BY p.id_pergunta DESC;

CREATE OR REPLACE VIEW perguntaanoview AS
SELECT
    p.id_pergunta,
    p.enunciado,
    p.dificuldade,
    v.nome_vest,
    v.ano_prova
FROM pergunta p
JOIN vestibular v ON p.id_vest = v.id_vest;

CREATE OR REPLACE VIEW buscaporconteudo AS
SELECT
    p.id_pergunta,
    p.enunciado,
    p.dificuldade,
    c.id_conteudo,
    c.nome_conteudo
FROM pergunta p
JOIN conteudo c ON p.id_conteudo = c.id_conteudo;

CREATE OR REPLACE VIEW buscaporvest AS
SELECT
    p.id_pergunta,
    p.enunciado,
    p.dificuldade,
    v.id_vest,
    v.nome_vest,
    v.ano_prova
FROM pergunta p
JOIN vestibular v ON p.id_vest = v.id_vest;

CREATE OR REPLACE VIEW infoadview AS
SELECT
    i.id_infoad,
    i.bncc,
    i.rel_enem,
    p.id_pergunta,
    p.enunciado
FROM infoad i
JOIN pergunta p ON i.id_pergunta = p.id_pergunta;

-- ============================================================
-- SEGURANÇA: ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE conteudo ENABLE ROW LEVEL SECURITY;
ALTER TABLE vestibular ENABLE ROW LEVEL SECURITY;
ALTER TABLE pergunta ENABLE ROW LEVEL SECURITY;
ALTER TABLE resposta ENABLE ROW LEVEL SECURITY;
ALTER TABLE infoad ENABLE ROW LEVEL SECURITY;

-- Políticas de leitura pública para conteúdos educacionais (via API / PostgREST)
DROP POLICY IF EXISTS "Leitura publica conteudo" ON conteudo;
CREATE POLICY "Leitura publica conteudo" ON conteudo FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica vestibular" ON vestibular;
CREATE POLICY "Leitura publica vestibular" ON vestibular FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica pergunta" ON pergunta;
CREATE POLICY "Leitura publica pergunta" ON pergunta FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica resposta" ON resposta;
CREATE POLICY "Leitura publica resposta" ON resposta FOR SELECT USING (true);

DROP POLICY IF EXISTS "Leitura publica infoad" ON infoad;
CREATE POLICY "Leitura publica infoad" ON infoad FOR SELECT USING (true);

-- Escrita controlada: apenas via backend (postgres/service_role ignora RLS) ou usuários autenticados
DROP POLICY IF EXISTS "Escrita autenticada pergunta" ON pergunta;
CREATE POLICY "Escrita autenticada pergunta" ON pergunta FOR ALL USING (auth.role() = 'authenticated');

-- Concessão de permissões de leitura/escrita para a API PostgREST e papéis
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

